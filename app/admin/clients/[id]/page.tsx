import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { redirect } from "next/navigation";
import AdminClientDetailsClient from "./client-details-client";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default async function AdminClientDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: clientId } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  // Use Admin Client to bypass RLS
  const adminSupabase = createAdminClient();

  // Fetch client profile
  const { data: client, error } = await adminSupabase
    .from("profiles")
    .select("*")
    .eq("id", clientId)
    .single();

  if (error || !client) {
    return (
      <div className="flex flex-col space-y-6">
        <div className="flex flex-col items-center justify-center py-20">
          <h1 className="text-2xl font-bold">Client not found</h1>
            <p className="text-muted-foreground mt-2">The client you're looking for doesn't exist.</p>
            <Button className="mt-4" asChild>
              <Link href="/admin/clients">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Clients
              </Link>
            </Button>
          </div>
      </div>
    );
  }

  // Calculate order stats
  const { data: orders } = await adminSupabase
    .from("orders")
    .select("price")
    .eq("client_id", clientId);

  const ordersPlaced = orders?.length || 0;
  const totalSpent = orders?.reduce((sum, o) => sum + (o.price || 0), 0) || 0;

  const formattedClient = {
    id: client.id,
    name: client.full_name || "Unknown",
    email: client.email || "", 
    company: client.company || "", 
    phone: client.phone || "",
    country: client.country || "",
    balance: client.balance || 0,
    ordersPlaced,
    totalSpent,
    date: new Date(client.created_at).toLocaleDateString(),
    status: client.account_status || "active", 
  };

  return <AdminClientDetailsClient client={formattedClient} />;
}
