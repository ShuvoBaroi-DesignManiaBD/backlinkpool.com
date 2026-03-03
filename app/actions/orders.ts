'use server'

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export type OrderData = {
  projectId: string;
  price: number;
  targetUrl: string;
  anchorText: string;
  type: string;
  contentType: string;
  content?: string;
  requirements?: string;
  domain?: string;
  aiTitle?: string;
  aiKeywords?: string;
  aiPrompt?: string;
};

export async function createOrder(data: OrderData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Unauthorized" };
  }

  const {
    projectId,
    price,
    targetUrl,
    anchorText,
    type,
    contentType,
    content,
    requirements,
    domain,
    aiTitle,
    aiKeywords,
    aiPrompt,
  } = data;

  // Check balance
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("balance")
    .eq("id", user.id)
    .single();

  if (profileError || !profile) {
    return { error: "Failed to fetch profile" };
  }

  if (profile.balance < price) {
    return { error: "Insufficient balance" };
  }

  // 1. Look up domain_id from domains table
  let domainId = null;
  if (domain) {
    const cleanDomain = domain.replace(/^(https?:\/\/)?(www\.)?/, '').split('/')[0].toLowerCase();
    const { data: domainData } = await supabase
      .from('domains')
      .select('id')
      .eq('domain', cleanDomain)
      .maybeSingle();
    
    if (domainData) {
      domainId = domainData.id;
    }
  }

  // 2. Create Order
  const orderPayload = {
    client_id: user.id,
    project_id: projectId,
    price: price,
    target_url: targetUrl,
    anchor_text: anchorText,
    status: "Processing",
    type: type,
    content_type: contentType,
    content: contentType === 'ai-generated' ? `<h1>${aiTitle}</h1><p><strong>Keywords:</strong> ${aiKeywords}</p>${content}` : content,
    requirements: requirements,
    domain_id: domainId,
    keywords: aiKeywords || null
  };

  const { data: orderData, error: orderError } = await supabase
    .from("orders")
    .insert(orderPayload)
    .select()
    .single();

  if (orderError) {
    console.error("Order creation failed:", orderError);
    return { error: orderError.message };
  }

  // 3. Create Guest Post Record
  const guestPostPayload = {
    order_id: orderData.id,
    prompt: aiPrompt || null,
    article_title: aiTitle || null,
    keywords: aiKeywords || null,
    content: content || "",
    ai_generated: contentType === 'ai-generated',
    writer_id: (contentType === 'client-provided' && user.id) ? user.id : null,
    price: price
  };

  const { error: guestPostError } = await supabase
    .from("guest_posts")
    .insert(guestPostPayload);

  if (guestPostError) {
    console.error("Error creating guest post:", guestPostError);
    return { error: "Failed to create guest post record" };
  }

  // 4. Deduct Balance
  const { error: balanceError } = await supabase
    .from("profiles")
    .update({ balance: profile.balance - price })
    .eq("id", user.id);

  if (balanceError) {
    console.error("Error updating balance:", balanceError);
    return { error: "Order created but balance update failed. Please contact support." };
  }

  revalidatePath('/client/orders');
  revalidatePath('/client/dashboard');
  
  return { success: true, orderId: orderData.id };
}

export async function approveOrderContent(orderId: string, content?: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return { error: "Unauthorized" };

  try {
    const { error } = await supabase
        .from('orders')
        .update({
            status: "Ready to publish",
            content_status: "Approved by client"
        })
        .eq('id', orderId)
        .eq('client_id', user.id); // Ensure ownership

    if (error) throw error;

    if (content) {
         const { error: guestPostError } = await supabase
            .from('guest_posts')
            .update({ content: content })
            .eq('order_id', orderId);
        
        if (guestPostError) throw guestPostError;
    }

    revalidatePath(`/client/orders/${orderId}`);
    return { success: true };
  } catch (error: any) {
    console.error("Error approving content:", error);
    return { error: error.message };
  }
}

export async function requestOrderImprovement(orderId: string, notes: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return { error: "Unauthorized" };

  try {
    const { error } = await supabase
        .from('orders')
        .update({
            status: "Processing",
            content_status: "Improvement requested",
            requirements: notes // Appending or replacing notes? Logic says replacing for now based on original code
        })
        .eq('id', orderId)
        .eq('client_id', user.id);

    if (error) throw error;

    revalidatePath(`/client/orders/${orderId}`);
    return { success: true };
  } catch (error: any) {
    console.error("Error requesting improvement:", error);
    return { error: error.message };
  }
}

export async function updateOrderContent(orderId: string, content: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return { error: "Unauthorized" };

  // Verify ownership first
  const { data: order } = await supabase
    .from('orders')
    .select('id')
    .eq('id', orderId)
    .eq('client_id', user.id)
    .single();

  if (!order) return { error: "Order not found or unauthorized" };

  try {
    const { error } = await supabase
        .from('guest_posts')
        .update({ content: content })
        .eq('order_id', orderId);

    if (error) throw error;

    revalidatePath(`/client/orders/${orderId}`);
    return { success: true };
  } catch (error: any) {
    console.error("Error saving content:", error);
    return { error: error.message };
  }
}
