'use server'

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function assignPublisher(orderId: string, publisherId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Unauthorized" };
  }

  // Verify admin
  // const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single();
  // if (profile?.role !== 'admin') return { error: "Forbidden" };

  const { error } = await supabase
    .from("orders")
    .update({
      publisher_id: publisherId,
      website_id: null // Clear legacy website_id if we are using publisher_id
    })
    .eq("id", orderId);

  if (error) {
    console.error("Error assigning publisher:", error);
    return { error: error.message };
  }

  revalidatePath(`/admin/orders/${orderId}`);
  return { success: true };
}

export async function adminApproveContent(orderId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return { error: "Unauthorized" };

  // Logic: Mark as "Sent to Publisher" or keep as "Ready to Publish" but notify?
  // Let's assume we update a flag or status.
  // If the previous status was "Ready to Publish", maybe we change it to "Processing" (Publisher is working) 
  // or just log it. 
  // For now, let's assume we keep it as is or update content_status.
  // Based on "sent to publisher", maybe we set content_status to "Sent to Publisher".
  
  const { error } = await supabase
    .from("orders")
    .update({
      content_status: "Sent to Publisher"
    })
    .eq("id", orderId);

  if (error) {
    return { error: error.message };
  }

  revalidatePath(`/admin/orders/${orderId}`);
  return { success: true };
}

export async function markAsPublished(orderId: string, publishedUrl: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return { error: "Unauthorized" };

  const { error } = await supabase
    .from("orders")
    .update({
      status: "Published",
      publisher_url: publishedUrl
    })
    .eq("id", orderId);

  if (error) {
    return { error: error.message };
  }

  revalidatePath(`/admin/orders/${orderId}`);
  return { success: true };
}
