import { redirect } from "next/navigation";
import { PageLayout } from "@/components/page-layout";
import PublisherOrdersClient, { PublisherOrder, PublisherWebsite } from "./publisher-orders-client";
import { getPublisherOrders } from "@/app/actions/publisher-orders";
import { createClient } from "@/lib/supabase/server";
import { format, addDays } from "date-fns";

export default async function PublisherOrdersPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  // Double check publisher role if we store role in user_metadata
  // if (user.user_metadata?.role !== 'publisher') {
  //   redirect("/dashboard");
  // }

  const { data: ordersData, error } = await getPublisherOrders();

  let orders: PublisherOrder[] = [];
  let websites: PublisherWebsite[] = [];
  const websiteMap = new Map<string, string>();

  if (ordersData) {
    orders = ordersData.map((order: any) => {
      const createdDate = new Date(order.created_at || Date.now());
      
      // If we have a domain or website
      const websiteId = order.website_id || order.domain_id || null;
      const websiteName = order.website?.name || order.domain?.domain || "Unknown Website";
      
      if (websiteId && !websiteMap.has(websiteId)) {
        websiteMap.set(websiteId, websiteName);
        websites.push({ id: websiteId, name: websiteName });
      }

      return {
        id: order.id,
        clientId: order.client_id,
        clientName: order.client?.full_name || order.client?.username || "Unknown Client",
        websiteId,
        websiteName,
        status: order.status || "Processing",
        date: format(createdDate, "dd MMM, yyyy"),
        rawDate: order.created_at,
        deadline: format(addDays(createdDate, 10), "dd MMM, yyyy"), // Default deadline 10 days
        price: order.price,
        contentStatus: order.content_status,
      };
    });
  }

  return (
    <PageLayout isHeader={false} className="-mt-4">
      <PublisherOrdersClient orders={orders} websites={websites} />
    </PageLayout>
  );
}
