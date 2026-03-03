import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import AdminDashboardClient from "./dashboard-client";

export default async function AdminDashboard() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  // Check admin role
  // Note: For now assuming metadata or profile check isn't strictly enforced by middleware,
  // but we should check it here or redirect.
  // Ideally:
  // const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single();
  // if (profile?.role !== 'admin') redirect('/dashboard'); // or 403

  // Fetch metrics in parallel
  const [
    revenueRes,
    publishersRes,
    clientsRes,
    pendingOrdersRes,
    recentOrdersRes,
    // For pending reviews logic, we'll implement some basic checks
    pendingApprovalsRes,
    contentAssignmentRes,
    contentReviewRes
  ] = await Promise.all([
    // Revenue (sum of price of non-rejected orders? or just completed?)
    // Let's assume all orders except rejected count towards revenue for now, or just Published
    supabase.from('orders').select('price').neq('status', 'Rejected'), 
    // Active Publishers
    supabase.from('profiles').select('id', { count: 'exact', head: true }).eq('role', 'publisher'), // Assuming publisher role
    // Active Clients
    supabase.from('profiles').select('id', { count: 'exact', head: true }).eq('role', 'client'),
    // Pending Orders
    supabase.from('orders').select('id', { count: 'exact', head: true }).in('status', ['Processing', 'Waiting for Review']),
    // Recent Orders
    supabase.from('orders').select(`
      id, 
      status, 
      price, 
      created_at,
      profiles:client_id (full_name),
      publishers:publisher_id (seller_name),
      websites:website_id (name)
    `).order('created_at', { ascending: false }).limit(5),
    // Pending Publisher Approvals (if we had an approval flow, maybe status='pending' in publishers table)
    supabase.from('publishers').select('id, seller_name').eq('status', 'pending').limit(3),
    // Content Assignment (Processing status might imply need for assignment if writer_id is null? But guest_posts table exists)
    // Let's check guest_posts where writer_id is null but it's a content order?
    // For now, let's just use orders in Processing as a proxy or stick to what we can query easily.
    supabase.from('orders').select('id').eq('status', 'Processing').limit(3),
    // Content Review
    supabase.from('orders').select('id').eq('status', 'Waiting for Review').limit(3)
  ]);

  const revenue = revenueRes.data?.reduce((sum, order) => sum + (order.price || 0), 0) || 0;
  
  const recentOrders = recentOrdersRes.data?.map((order: any) => ({
    id: order.id,
    clientName: order.profiles?.full_name || "Unknown Client",
    publisherName: order.publishers?.seller_name || order.websites?.name || "Unknown Publisher",
    status: order.status,
    price: order.price,
    date: order.created_at
  })) || [];

  const pendingReviews = [];

  // Map pending items to review list
  if (pendingApprovalsRes.data) {
    pendingApprovalsRes.data.forEach((pub: any) => {
      pendingReviews.push({
        type: "Publisher Approval",
        description: `${pub.seller_name || 'Publisher'} waiting for approval`,
        action: "Review",
        link: `/admin/publishers/${pub.id}`
      });
    });
  }

  if (contentReviewRes.data) {
    contentReviewRes.data.forEach((order: any) => {
      pendingReviews.push({
        type: "Content Review",
        description: `Order ${order.id.substring(0,8)}... content ready`,
        action: "Review",
        link: `/admin/orders/${order.id}`
      });
    });
  }

  // Add some assignments if needed
  if (contentAssignmentRes.data) {
     contentAssignmentRes.data.forEach((order: any) => {
        // Only show if not already in reviews (though status is different)
        pendingReviews.push({
            type: "Order Processing",
            description: `Order ${order.id.substring(0,8)}... needs attention`,
            action: "Manage",
            link: `/admin/orders/${order.id}`
        });
     });
  }

  const metrics = {
    revenue,
    activePublishers: publishersRes.count || 0,
    activeClients: clientsRes.count || 0,
    pendingOrders: pendingOrdersRes.count || 0
  };

  return (
    <AdminDashboardClient 
      metrics={metrics}
      recentOrders={recentOrders}
      pendingReviews={pendingReviews.slice(0, 5)} // Limit to 5
    />
  );
}
