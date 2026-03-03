import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { redirect } from "next/navigation";
import AdminOrdersClient from "./orders-client";

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  // Verify admin role
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== 'admin') {
    // Optional: Redirect if not admin
    // redirect("/client/dashboard");
  }

  const resolvedParams = await searchParams;
  const status = resolvedParams.status as string;
  const search = resolvedParams.search as string;
  const page = parseInt((resolvedParams.page as string) || "1");
  const limit = 10;
  const offset = (page - 1) * limit;

  // Use Admin Client to bypass RLS
  const adminSupabase = createAdminClient();

  // Fetch orders with related publisher/website data
  // Note: client_id references auth.users, so we can't join profiles directly.
  // We'll fetch profiles separately.
  let query = adminSupabase
    .from("orders")
    .select(`
      *,
      publishers (seller_name),
      websites (name)
    `, { count: "exact" });

  if (status && status !== "all") {
    query = query.eq("status", status);
  }

  if (search) {
    query = query.or(`id.ilike.%${search}%`); 
  }

  query = query.order("created_at", { ascending: false })
               .range(offset, offset + limit - 1);

  const { data: ordersData, error, count } = await query;

  if (error) {
    console.error("Error fetching orders:", error);
  }

  // Fetch client profiles manually
  let clientProfiles: Record<string, { full_name: string }> = {};
  if (ordersData && ordersData.length > 0) {
    const clientIds = Array.from(new Set(ordersData.map((o: any) => o.client_id).filter(Boolean)));
    
    if (clientIds.length > 0) {
      const { data: profiles } = await adminSupabase
        .from("profiles")
        .select("id, full_name")
        .in("id", clientIds);
      
      if (profiles) {
        clientProfiles = profiles.reduce((acc: any, profile: any) => {
          acc[profile.id] = profile;
          return acc;
        }, {});
      }
    }
  }

  const enrichedOrders = ordersData?.map((order: any) => ({
    id: order.id,
    created_at: order.created_at,
    status: order.status,
    price: order.price,
    content_status: order.content_status,
    clientName: clientProfiles[order.client_id]?.full_name || "Unknown",
    publisherName: order.publishers?.seller_name || order.websites?.name || "Unassigned"
  })) || [];

  return (
    <AdminOrdersClient 
      initialOrders={enrichedOrders} 
      totalOrders={count || 0}
      currentPage={page}
      itemsPerPage={limit}
    />
  );
}
