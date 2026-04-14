import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { format } from "date-fns";
import ClientOrdersList from "./client-orders-list";

export const dynamic = "force-dynamic";

export default async function ClientOrdersPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // Check role
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  const role = profile?.role || user.user_metadata?.role || "client";

  if (role !== "client") {
    return (
      <div className="flex h-screen items-center justify-center">
        <p>You don't have access to this page. Please login as a client.</p>
      </div>
    );
  }

  const { data, error } = await supabase
    .from('orders')
    .select(`
      id,
      status,
      created_at,
      price,
      content_status,
      target_url,
      website: website_id(*),
      publisher: publisher_id(*),
      domains (
        domain
      )
    `)
    .eq('client_id', user.id)
    .order('created_at', { ascending: false });

    console.log("order==>",data);
    

  if (error) {
    console.error("Error fetching orders:", error);
  }

  const formattedOrders = (data || []).map((order: any) => ({
    id: order.id,
    publisherName: order.domains?.domain || order.publisher?.seller_name || "Unknown Publisher",
    status: order.status,
    date: format(new Date(order.created_at), "dd-MM-yyyy"),
    rawDate: new Date(order.created_at).getTime(),
    price: order.price,
    contentStatus: order.content_status || "Pending",
    targetUrl: order.target_url || order.website?.url || "N/A",
  }));

  return <ClientOrdersList orders={formattedOrders} />;
}
