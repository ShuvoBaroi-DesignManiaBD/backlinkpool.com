import { redirect } from "next/navigation";
import { PageLayout, PageContent } from "@/components/page-layout";
import { createClient } from "@/lib/supabase/server";
import { format } from "date-fns";
import PublisherPaymentsClient, { PublisherPayment } from "./publisher-payments-client";

export default async function PublisherPaymentsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  // Double check publisher role if needed, or simply assume they are authorized based on the router
  // if (user.user_metadata?.role !== 'publisher') {
  //   redirect("/dashboard");
  // }

  // Fetch the user's publisher profile to get the publisher ID
  const { data: publisher, error: publisherFetchError } = await supabase
    .from("publishers")
    .select("id")
    .eq("profile_id", user.id);

  if (publisherFetchError) {
    console.error("Error fetching publisher:", publisherFetchError);
  }

  const publisherId = publisher?.[0]?.id || "";

  let payments: PublisherPayment[] = [];

  if (publisherId) {
    // Fetch only Completed orders from the orders table
    const { data: ordersData, error: ordersError } = await supabase
      .from("orders")
      .select(
        `*,
        website:website_id (*),
        domain:domain_id (*)`
      )
      .eq("publisher_id", publisherId)
      .eq("status", "Completed")
      .order("created_at", { ascending: false });

    if (ordersError) {
      console.error("Error fetching completed orders:", ordersError);
    }

    if (ordersData) {
      payments = ordersData.map((order: any) => {
        const createdDate = new Date(order.created_at || Date.now());
        const websiteName =
          order.website?.name || order.domain?.domain || "Unknown Website";
          
        // Since there is no dedicated payment table yet, we represent the completed order as a payment record.
        // We set status to Completed as there is no specific payment_status.
        return {
          id: `PAY-${order.id.substring(0, 8).toUpperCase()}`,
          amount: order.price || 0,
          date: format(createdDate, "dd MMM, yyyy"),
          rawDate: order.created_at,
          status: "Completed",
          orderId: order.id,
          websiteName,
          invoiceNumber: `INV-${order.id.substring(0, 8).toUpperCase()}`,
        };
      });
    }
  }

  return (
    <PageLayout isHeader={false} className="-mt-4">
      <PageContent>
        <PublisherPaymentsClient payments={payments} />
      </PageContent>
    </PageLayout>
  );
}
