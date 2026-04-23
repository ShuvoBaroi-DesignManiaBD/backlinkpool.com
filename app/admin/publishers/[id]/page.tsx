import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import AdminPublisherDetailsClient from "./publisher-details-client";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default async function AdminPublisherDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: publisherId } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  const { data: publisher, error } = await supabase
    .from("publishers")
    .select(`*,profile:profile_id(*)`)
    .eq("id", publisherId)
    .single();

  if (error || !publisher) {
    return (
      <div className="flex flex-col space-y-6">
        <div className="flex flex-col items-center justify-center py-20">
          <h1 className="text-2xl font-bold">Publisher not found</h1>
          <p className="text-muted-foreground mt-2">
            The publisher you're looking for doesn't exist.
          </p>
          <Button className="mt-4" asChild>
            <Link href="/admin/publishers">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Publishers
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  const { data: websitesData } = await supabase
    .from("websites")
    .select("*")
    .eq("owner_id", publisher.profile_id)
    .order("created_at", { ascending: false });

  const { data: ordersData } = await supabase
    .from("orders")
    .select(`*, client:client_id(full_name), website:website_id(name)`)
    .eq("publisher_id", publisher?.id)
    .order("created_at", { ascending: false });

  const orders = (ordersData || []).map((order: any) => ({
    id: order.id,
    created_at: order.created_at,
    status: order.status,
    price: order.price,
    content_status: order.content_status,
    clientName: order.client?.full_name || "Unknown Client",
    websiteName: order.website?.name || "Unknown Website",
    targetUrl: order.target_url || "",
  }));

  console.log("websiteData==>", websitesData, "orders==>", orders, "publisher==>", publisher);
  

  return (
    <AdminPublisherDetailsClient
      publisher={publisher}
      websites={websitesData || []}
      orders={orders}
    />
  );
}
