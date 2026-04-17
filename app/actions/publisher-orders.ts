"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function getPublisherOrders() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { data: null, error: "Unauthorized" };
  }

  // Fetch the user's websites to get their IDs
  const { data: publisher, error: publisherFetchError } = await supabase
    .from("publishers")
    .select("id")
    .eq("profile_id", user.id);

  if (publisherFetchError) {
    console.error("Error fetching publisher:", publisherFetchError);
    return { data: null, error: publisherFetchError.message };
  }

  const publisherId = publisher[0]?.id || "";

  let query = supabase
    .from("orders")
    .select(
      `*,
    publisher:publisher_id (*),
    client:client_id (*),
    website:website_id (*),
    project:project_id (*)`,
    )
    .eq("publisher_id", publisherId);

  const { data, error: orderFetchError } = await query;

  if (orderFetchError) {
    console.error("Error fetching publisher orders:", orderFetchError);
    return { data: null, error: orderFetchError.message };
  }

  console.log("Publisher orders:", data);

  return { data, error: null };
}

export async function getPublisherOrderDetails(orderId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { data: null, error: "Unauthorized" };
  }

  let query = supabase
    .from("orders")
    .select(
      `*,
    publisher:publisher_id (*),
    client:client_id (*),
    website:website_id (*),
    project:project_id (*)`,
    )
    .eq("id", orderId);

  const { data, error } = await query.single();

  if (error) {
    console.error("Error fetching order details:", error);
    return { data: null, error: error.message };
  }

  return { data, error: null };
}

export async function updateOrderPublisherStatus(
  orderId: string,
  status: string,
  publishUrl?: string,
  postsContent?: any[]
) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Unauthorized" };
  }

  const updateData: any = { status };
  if (publishUrl) {
    updateData.publisher_url = publishUrl;
  }
  if (postsContent) {
    updateData.posts_content = postsContent;
  }
  if (status === "Rejected") {
    updateData.content_status = "Rejected by publisher";
  } else if (status === "Published") {
    updateData.content_status = "Published";
  }

  // Verify ownership before update
  const { data: publisher } = await supabase
    .from("publishers")
    .select("id")
    .eq("profile_id", user.id);

  const publisherId = publisher?.[0]?.id || "";

  const { data: websites } = await supabase
    .from("websites")
    .select("id")
    .eq("owner_id", user.id);

  const websiteIds = websites?.map((w) => w.id) || [];

  const orConditions = [];
  if (publisherId) {
    orConditions.push(`publisher_id.eq.${publisherId}`);
  }
  if (websiteIds.length > 0) {
    orConditions.push(`website_id.in.(${websiteIds.join(",")})`);
  }

  // If no conditions can be met, unauthorized
  if (orConditions.length === 0) {
    return { error: "Order not found or unauthorized" };
  }

  const { data: orderToCheck, error: checkError } = await supabase
    .from("orders")
    .select("id")
    .eq("id", orderId)
    .or(orConditions.join(","))
    .single();

  if (checkError || !orderToCheck) {
    return { error: "Order not found or unauthorized" };
  }

  const { error } = await supabase
    .from("orders")
    .update(updateData)
    .eq("id", orderId);

  if (error) {
    console.error("Error updating order status:", error);
    return { error: error.message };
  }

  revalidatePath("/publisher/orders");
  revalidatePath(`/publisher/orders/${orderId}`);
  return { success: true };
}
