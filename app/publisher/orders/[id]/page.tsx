import { redirect } from "next/navigation";
import { PageLayout } from "@/components/page-layout";
import PublisherOrderDetailClient from "./publisher-order-detail-client";
import { getPublisherOrderDetails } from "@/app/actions/publisher-orders";
import { createClient } from "@/lib/supabase/server";
import { format, addDays } from "date-fns";

export default async function PublisherOrderDetailPage(props: {
  params: Promise<{ id: string }>;
}) {
  const params = await props.params;
  const orderId = params.id;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  const { data: orderData, error } = await getPublisherOrderDetails(orderId);

  console.log("orderData from server:", orderData);

  if (error || !orderData) {
    redirect("/not-found");
  }

  const createdDate = new Date(orderData?.created_at || Date.now());
  const websiteId = orderData?.website_id || orderData?.domain_id || null;
  const websiteName =
    orderData?.website?.name || orderData?.domain?.domain || "Unknown Website";

  // Combine content from order and guest posts
  let content = orderData?.content || "";
  if (!content && orderData?.guest_posts && orderData?.guest_posts.length > 0) {
    content = orderData?.guest_posts
      .map((gp: any) => gp.content)
      .join("\n\n---\n\n");
  }

  const orderDetails = {
    id: orderData.id,
    clientId: orderData?.client_id,
    clientName:
      orderData?.client?.full_name ||
      orderData?.client?.username ||
      "Unknown Client",
    websiteId,
    websiteName,
    status: orderData?.status || "Processing",
    date: format(createdDate, "dd MMM, yyyy"),
    deadline: format(addDays(createdDate, 10), "dd MMM, yyyy"), // Default deadline
    price: orderData?.price || 0,
    contentStatus: orderData?.content_status,
    targetKeyword:
      orderData?.keywords || orderData?.anchor_text || "Not specified",
    contentReview: false, // Could be derived from order settings
    content,
    posts_content: orderData?.posts_content || [],
    publishedUrl: orderData?.publisher_url || "",
  };

  return (
    <PageLayout isHeader={false} className="-mt-4">
      <PublisherOrderDetailClient orderDetails={orderDetails} />
    </PageLayout>
  );
}
