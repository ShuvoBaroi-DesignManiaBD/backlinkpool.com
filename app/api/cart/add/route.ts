import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { projectId, landingPageId, domain, productType, price, isPro } = body;

    if (!projectId || !domain || !productType || !price) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Get or create cart
    let { data: cart, error: cartError } = await supabase
      .from('carts')
      .select('id')
      .eq('user_id', user.id)
      .single();

    if (cartError && cartError.code === 'PGRST116') {
      // Cart not found, create one
      const { data: newCart, error: createError } = await supabase
        .from('carts')
        .insert({ user_id: user.id })
        .select('id')
        .single();

      if (createError) throw createError;
      cart = newCart;
    } else if (cartError) {
      throw cartError;
    }

    // Add item to cart
    const { error: itemError } = await supabase.from('cart_items').insert({
      cart_id: cart.id,
      project_id: projectId,
      landing_page_id: landingPageId || null,
      domain,
      product_type: productType,
      price,
      is_pro: isPro || false,
    });

    if (itemError) throw itemError;

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Error adding to cart:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
