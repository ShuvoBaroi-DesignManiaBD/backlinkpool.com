'use server'

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export type GuestPostDetail = {
  id?: number;
  contentType: string;
  content: string;
  aiTitle?: string;
  aiKeywords?: string;
  aiPrompt?: string;
};

export type OrderData = {
  projectId: string;
  price: number;
  targetUrl: string;
  anchorText: string;
  type: string;
  contentType: string; // Keep for backward compatibility or primary type
  content?: string; // Keep for backward compatibility
  posts_content?: GuestPostDetail[]; // Keep for backward compatibility
  requirements?: string;
  domain?: string;
  aiTitle?: string; // Keep for backward compatibility
  aiKeywords?: string; // Keep for backward compatibility
  aiPrompt?: string; // Keep for backward compatibility
  backlinksCount?: number;
  guestPostsCount?: number;
  deliveryTime?: number;
  publisher_id?: string;
  owner_id?: string;
  guestPostDetails?: GuestPostDetail[];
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
    backlinksCount,
    guestPostsCount,
    deliveryTime,
    publisher_id,
    owner_id,
    guestPostDetails
  } = data;

  console.log("data==>",data,owner_id);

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
    console.log("cleanDomain",cleanDomain);
    
    const { data: domainData } = await supabase
      .from('websites')
      .select('id')
      .eq('url', cleanDomain)
      .maybeSingle();
    
    if (domainData) {
      domainId = domainData.id;
    }
  }

  // 2. fetch publisher id using his/her profile id (publisher_id)
  let publisherId = null;
  if (publisher_id) {
    console.log("publisher_id",publisher_id);
    
    const { data: publisherData } = await supabase
      .from('publishers')
      .select('id')
      .eq('profile_id', publisher_id)
      .maybeSingle();
    
    if (publisherData) {
      publisherId = publisherData.id;
    }
  }

  console.log("publisherId",publisherId);

   console.log("client_id",user.id,"project_id",projectId, "domain_id", domainId);
  
  // 2. Create Order
  const orderPayload = {
    publisher_id: publisherId || owner_id || null,
    client_id: user.id,
    project_id: projectId || null,
    price: price,
    target_url: targetUrl,
    anchor_text: anchorText,
    status: "Processing",
    type: type,
    content_type: contentType,
    content: contentType === 'ai-generated' ? `<h1>${aiTitle}</h1><p><strong>Keywords:</strong> ${aiKeywords}</p>${content}` : content,
    posts_content: guestPostDetails || null,
    requirements: requirements,
    website_id: domainId,
    keywords: aiKeywords || null,
    backlinks: backlinksCount || 0,
    guest_posts: guestPostsCount || 0
  };

  console.log("orderPayload==>",orderPayload);

  const { data: orderData, error: orderError } = await supabase
    .from("orders")
    .insert(orderPayload)
    .select()
    .single();

  if (orderError) {
    console.error("Order creation failed:", orderError);
    return { error: orderError.message };
  }

  // 3. Create Guest Post Records
  const guestPostsToInsert = [];

  if (guestPostDetails && guestPostDetails.length > 0) {
      // If we have detailed guest posts array
      guestPostDetails.forEach(detail => {
          guestPostsToInsert.push({
            order_id: orderData.id,
            prompt: detail.aiPrompt || null,
            article_title: detail.aiTitle || null,
            keywords: detail.aiKeywords || null,
            content: detail.content || "",
            ai_generated: detail.contentType === 'ai-generated',
            writer_id: (detail.contentType === 'client-provided' && user.id) ? user.id : null,
            price: price / (guestPostDetails.length || 1) // Distribute price? Or is price total? Price is total for order. Guest post individual price not tracked? Let's just store 0 or null if not needed.
          });
      });
  } else {
      // Backward compatibility / Single guest post
      guestPostsToInsert.push({
        order_id: orderData.id,
        prompt: aiPrompt || null,
        article_title: aiTitle || null,
        keywords: aiKeywords || null,
        content: content || "",
        ai_generated: contentType === 'ai-generated',
        writer_id: (contentType === 'client-provided' && user.id) ? user.id : null,
        price: price
      });
  }

  const { error: guestPostError } = await supabase
    .from("guest_posts")
    .insert(guestPostsToInsert);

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

export async function saveOrderContentDetails(orderId: string, details: any) {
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
    // Update order
    await supabase
        .from('orders')
        .update({ content_type: details.contentType })
        .eq('id', orderId);

    // Update guest post
    const { error } = await supabase
        .from('guest_posts')
        .update({ 
            content: details.content,
            ai_generated: details.contentType === 'ai-generated',
            prompt: details.aiPrompt,
            article_title: details.aiTitle,
            keywords: details.aiKeywords
        })
        .eq('order_id', orderId);

    if (error) throw error;

    revalidatePath(`/client/orders/${orderId}`);
    return { success: true };
  } catch (error: any) {
    console.error("Error saving content details:", error);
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
