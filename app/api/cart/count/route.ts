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
      return NextResponse.json({ count: 0 });
    } else if (cartError) {
      throw cartError;
    }

    // Get count of items
    const { count, error: countError } = await supabase
      .from('cart_items')
      .select('*', { count: 'exact', head: true })
      .eq('cart_id', cart.id);

    if (countError) throw countError;

    return NextResponse.json({ count: count || 0 });
  } catch (error: any) {
    console.error('Error fetching cart count:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
