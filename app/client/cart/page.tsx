import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import CartClient from "./cart-client";

export default async function CartPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  // Fetch cart items server-side
  // We replicate the logic from /api/cart/items here or call a shared function
  // Ideally, shared logic in lib or services, but for now inline is fine as we migrate.
  
  let items: any[] = [];

  try {
    const { data: cart } = await supabase
      .from('carts')
      .select('id')
      .eq('user_id', user.id)
      .single();

    if (cart) {
      const { data: cartItems, error } = await supabase
        .from('cart_items')
        .select('*')
        .eq('cart_id', cart.id)
        .order('created_at', { ascending: false });
      
      if (!error && cartItems) {
        items = cartItems;
      }
    }
  } catch (error) {
    console.error("Error fetching cart items:", error);
    // Return empty items or error UI
  }

  return (
    <CartClient initialItems={items} />
  );
}
