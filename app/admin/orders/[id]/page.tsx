import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import AdminOrderDetailsClient from "./order-details-client";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: orderId } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  // Fetch order details with website info
  const { data: orderData, error: orderError } = await supabase
    .from("orders")
    .select(`
      *,
      website:websites(id, name, url)
    `)
    .eq("id", orderId)
    .single();

  if (orderError || !orderData) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <div className="text-center space-y-2">
          <h1 className="text-2xl font-bold">Order not found</h1>
          <p className="text-muted-foreground">The requested order could not be located.</p>
        </div>
        <Button asChild variant="outline">
          <Link href="/admin/orders">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Orders
          </Link>
        </Button>
      </div>
    );
  }

  // Fetch client profile
  const { data: clientData } = await supabase
    .from("profiles")
    .select("full_name")
    .eq("id", orderData.client_id)
    .single();

  // Fetch publisher profile if exists
  let publisherName = "Unknown Publisher";
  if (orderData.publisher_id) {
    // First try to fetch from publishers table
    const { data: publisherEntity } = await supabase
      .from("publishers")
      .select("seller_name, profile_id")
      .eq("id", orderData.publisher_id)
      .maybeSingle();

    if (publisherEntity) {
      publisherName = publisherEntity.seller_name;
    } else {
      // Fallback: try to fetch from profiles
      const { data: publisherData } = await supabase
        .from("profiles")
        .select("full_name")
        .eq("id", orderData.publisher_id)
        .maybeSingle();

      if (publisherData) publisherName = publisherData.full_name || "Unknown Publisher";
    }
  } else {
    publisherName = "Unassigned";
  }

  // Fetch guest post details
  const { data: guestPostData } = await supabase
    .from("guest_posts")
    .select("content, keywords, writer_id")
    .eq("order_id", orderId)
    .maybeSingle();

  // Determine writer info
  let writerName: string | null = null;
  let writerId: string | null = null;

  // Check assignments table
  const { data: assignmentData } = await supabase
    .from("assignments")
    .select("writer_id, status")
    .eq("order_id", orderId)
    .maybeSingle();

  if (assignmentData?.writer_id) {
    writerId = assignmentData.writer_id;
  } else if (guestPostData?.writer_id) {
    writerId = guestPostData.writer_id;
  }

  if (writerId) {
    const { data: writerData } = await supabase
      .from("profiles")
      .select("full_name")
      .eq("id", writerId)
      .single();
    if (writerData) writerName = writerData.full_name;
  }

  // Fetch all publishers for assignment
  const { data: publishers } = await supabase
    .from("publishers")
    .select(`
      id, 
      seller_name,
      profile_url,
      profile_id,
      package_features,
      pricing_tiers,
      star_rating,
      total_reviews
    `);

  const formattedOrder = {
    id: orderData.id,
    clientName: clientData?.full_name || "Unknown Client",
    clientId: orderData.client_id,
    publisherName: publisherName,
    publisherId: orderData.publisher_id,
    status: orderData.status,
    date: new Date(orderData.created_at).toLocaleDateString(),
    price: orderData.price,
    contentStatus: orderData.content_status || "Pending",
    keywords: orderData?.keywords || null,
    targetKeyword: orderData.target_keyword || null,
    anchorText: orderData.anchor_text,
    targetUrl: orderData.target_url || null,
    contentReview: orderData.content_status === "Ready for review",
    content: guestPostData?.content || orderData.content || "No content available yet.",
    assignedWriter: writerName,
    writerId: writerId,
    publishedUrl: orderData.publisher_url || null,
    websiteName: orderData.website?.name || null,
    websiteUrl: orderData.website?.url || null,
    websiteId: orderData.website_id || null,
    contentType: orderData.content_type || null,
    requirements: orderData.requirements || null,
  };

  return <AdminOrderDetailsClient order={formattedOrder} publishers={publishers || []} />;
}
