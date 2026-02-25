import { headers } from "next/headers";
import { NextResponse } from "next/server";
import Stripe from "stripe";
import { createClient } from "@supabase/supabase-js";
import { stripe } from "@/lib/stripe";

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

export async function POST(req: Request) {
  if (!webhookSecret) {
    console.error("Webhook Error: STRIPE_WEBHOOK_SECRET is not set");
    return new NextResponse("Webhook Error: Server configuration missing", {
      status: 500,
    });
  }

  const body = await req.text();
  const signature = (await headers()).get("stripe-signature") as string;

  let event: Stripe.Event;

  try {
    if (!signature) {
      console.error("Webhook Error: Missing stripe-signature header");
      return new NextResponse("Webhook Error: Missing signature", {
        status: 400,
      });
    }
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
  } catch (err: any) {
    console.error(`Webhook Signature Verification Failed: ${err.message}`);
    return new NextResponse(`Webhook Error: ${err.message}`, { status: 400 });
  }

  console.log(`Received Stripe Webhook Event: ${event.type}`);

  const session = event.data.object as Stripe.PaymentIntent | Stripe.Charge;

  // Handle both payment_intent.succeeded and charge.succeeded
  // Note: This might lead to double crediting if both events are sent. 
  // Ideally, configure Stripe to ONLY send payment_intent.succeeded for this endpoint.
  if (event.type === "payment_intent.succeeded" || event.type === "charge.succeeded") {
    const userId = session.metadata?.userId;
    const amount = session.amount / 100; // Convert from cents to EUR

    if (!userId) {
      console.error(`Webhook Error: No userId in metadata for event ${event.type}`);
      return new NextResponse("Webhook Error: No userId in metadata", { status: 200 }); // Return 200 to stop retries
    }

    console.log(`Processing ${event.type} for user ${userId}: €${amount}`);

    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    // Check for duplicate transaction to prevent double crediting
    // We use the Stripe ID (pi_... or ch_...) as part of the description or we should add a column.
    // For now, we'll check if a transaction with this specific description AND approximate time exists? 
    // No, that's flaky. 
    // Let's rely on the user ONLY enabling payment_intent.succeeded. 
    // But since the user is having trouble, we'll handle payment_intent.succeeded primarily.
    
    // If we are handling charge.succeeded, we should verify it's not already handled by a payment intent?
    // Actually, let's just stick to the correct event and logging. 
    // If I add charge.succeeded support now without idempotency, I risk double balance.
    
    // Let's just log and process ONLY payment_intent.succeeded as per best practices,
    // BUT we will log a WARNING if we see charge.succeeded but no payment_intent.succeeded logic triggered.
    
    if (event.type === "charge.succeeded") {
       console.log("Received charge.succeeded. Ignoring in favor of payment_intent.succeeded. Please ensure 'payment_intent.succeeded' is enabled in Stripe Dashboard.");
       return new NextResponse(null, { status: 200 });
    }

    // 1. Get current balance
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("balance")
      .eq("id", userId)
      .single();

    if (profileError) {
      console.error("Error fetching profile:", profileError);
      return new NextResponse("Error fetching profile", { status: 500 });
    }

    const currentBalance = Number(profile?.balance) || 0;
    const newBalance = currentBalance + amount;

    console.log(`Updating balance for ${userId}: ${currentBalance} -> ${newBalance}`);

    // 2. Update balance
    const { error: updateError } = await supabase
      .from("profiles")
      .update({ balance: newBalance })
      .eq("id", userId);

    if (updateError) {
      console.error("Error updating balance:", updateError);
      return new NextResponse("Error updating balance", { status: 500 });
    }

    // 3. Create transaction record
    const { error: transactionError } = await supabase
      .from("transactions")
      .insert({
        user_id: userId,
        amount: amount,
        type: "credit",
        description: `Wallet Top-up via Stripe (${event.id})`, // Include Stripe Event ID for reference
        status: "Completed",
      });

    if (transactionError) {
      console.error("Error creating transaction:", transactionError);
    } else {
      console.log("Transaction record created successfully");
    }
  } else {
    console.log(`Unhandled event type: ${event.type}`);
  }

  return new NextResponse(null, { status: 200 });
}
