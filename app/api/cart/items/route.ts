import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get cart
    const { data: cart, error: cartError } = await supabase
      .from('carts')
      .select('id')
      .eq('user_id', user.id)
      .single();

    if (cartError && cartError.code === 'PGRST116') {
      return NextResponse.json({ items: [] });
    } else if (cartError) {
      throw cartError;
    }

    // Get items
    const { data: items, error: itemsError } = await supabase
      .from('cart_items')
      .select('*')
      .eq('cart_id', cart.id)
      .order('created_at', { ascending: false });

    if (itemsError) throw itemsError;

    return NextResponse.json({ items });
  } catch (error: any) {
    console.error('Error fetching cart items:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
