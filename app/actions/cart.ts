'use server'

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function getCartItems() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return [];

  const { data: cart } = await supabase
    .from('carts')
    .select('id')
    .eq('user_id', user.id)
    .single();

  if (!cart) return [];

  const { data: items, error } = await supabase
    .from('cart_items')
    .select('*')
    .eq('cart_id', cart.id)
    .order('created_at', { ascending: false });

  if (error) {
    console.error("Error fetching cart items:", error);
    return [];
  }

  return items || [];
}

export async function removeFromCart(itemId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Unauthorized" };
  }

  const { error } = await supabase
    .from('cart_items')
    .delete()
    .eq('id', itemId);

  if (error) {
    return { error: error.message };
  }

  revalidatePath('/client/cart');
  return { success: true };
}

export async function addToCart(data: {
  projectId: string;
  landingPageId?: string | null;
  domain: string;
  productType: string;
  price: number;
  isPro?: boolean;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return { error: "Unauthorized" };

  // Get or create cart
  let { data: cart, error: cartError } = await supabase
    .from('carts')
    .select('id')
    .eq('user_id', user.id)
    .single();

  if (cartError && cartError.code === 'PGRST116') {
    const { data: newCart, error: createError } = await supabase
      .from('carts')
      .insert({ user_id: user.id })
      .select('id')
      .single();

    if (createError) return { error: "Failed to create cart" };
    cart = newCart;
  } else if (cartError) {
    return { error: "Failed to fetch cart" };
  }

  const { error: itemError } = await supabase.from('cart_items').insert({
    cart_id: cart.id,
    project_id: data.projectId,
    landing_page_id: data.landingPageId || null,
    domain: data.domain,
    product_type: data.productType,
    price: data.price,
    is_pro: data.isPro || false,
  });

  if (itemError) return { error: itemError.message };

  revalidatePath('/client/cart');
  return { success: true };
}
