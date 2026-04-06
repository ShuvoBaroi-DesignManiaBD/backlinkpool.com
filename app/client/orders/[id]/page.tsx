import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import OrderDetailsClient from "./order-details-client";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default async function ClientOrderDetailPage({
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

  try {
    const { data, error } = await supabase
      .from('orders')
      .select(`
        *,
        domains (
          domain
        ),
        guest_posts (
          prompt,
          article_title,
          keywords,
          content,
          ai_generated,
          price
        )
      `)
      .eq('id', orderId)
      .eq('client_id', user.id) // Ensure ownership
      .single();

    if (error || !data) {
       // Handle not found
       return (
        <div className="flex min-h-screen flex-col">
          <div className="container py-10">
            <div className="flex flex-col items-center justify-center py-20">
              <h1 className="text-2xl font-bold">Order not found</h1>
              <p className="text-muted-foreground mt-2">
                The order you're looking for doesn't exist or you don't have access to it.
              </p>
              <Button className="mt-4" asChild>
                <Link href="/client/orders">
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back to Orders
                </Link>
              </Button>
            </div>
          </div>
        </div>
      );
    }

    const guestPost = data.guest_posts?.[0] || {};

    const orderDetails = {
      id: data.id,
      publisherName: data.domains?.domain || "Unknown Publisher",
      status: data.status,
      date: format(new Date(data.created_at), "dd-MM-yyyy"),
      price: data.price,
      contentStatus: data.content_status || "Pending",
      contentType: data.content_type || "client-provided",
      targetKeyword: guestPost.keywords || data.keywords || "N/A",
      targetUrl: data.target_url,
      anchorText: data.anchor_text,
      contentReview: data.status === "Waiting for Review",
      writerType: guestPost.ai_generated ? "ai" : "human",
      writerCost: guestPost.price || 0,
      content: guestPost.content || data.content || "",
      publishedUrl: data.publisher_url
    };

    return (
      <div className="flex min-h-screen flex-col">
        <OrderDetailsClient initialOrderDetails={orderDetails} />
      </div>
    );

  } catch (error) {
    console.error("Error fetching order details:", error);
    return <div>Error loading order.</div>;
  }
}
