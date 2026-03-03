import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import AdminClientsClient from "./clients-client";

export default async function AdminClientsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  // Fetch profiles with role 'client'
  const { data: clientsData, error: clientsError } = await supabase
    .from("profiles")
    .select("*")
    .eq("role", "client");

  if (clientsError) {
    console.error("Error fetching clients:", clientsError);
  }

  // Fetch order counts
  const clientIds = clientsData?.map((c: any) => c.id) || [];
  let ordersCount: Record<string, number> = {};

  if (clientIds.length > 0) {
    // We can use .rpc() if we had a function, or just group by in application code
    // For now, fetching all orders for these clients (only IDs) is okay if not too many
    const { data: ordersData } = await supabase
      .from("orders")
      .select("client_id")
      .in("client_id", clientIds);

    if (ordersData) {
      ordersCount = ordersData.reduce((acc: Record<string, number>, order: any) => {
        acc[order.client_id] = (acc[order.client_id] || 0) + 1;
        return acc;
      }, {});
    }
  }

  const enrichedClients = clientsData?.map((client: any) => ({
    id: client.id,
    full_name: client.full_name,
    email: client.email,
    company: client.company,
    balance: client.balance || 0,
    orderCount: ordersCount[client.id] || 0
  })) || [];

  return <AdminClientsClient clients={enrichedClients} />;
}
