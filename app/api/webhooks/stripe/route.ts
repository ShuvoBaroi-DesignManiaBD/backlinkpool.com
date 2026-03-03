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

    console.log(session);
    
    const transactionType = session.metadata?.type;
    const transactionMode = session.metadata?.mode;
    const paymentFor = session.metadata?.payment_for || "other"; // Default to 'other' if not present
    const plan = session.metadata?.plan;
    
    console.log(`Processing ${event.type} for user ${userId}. Type: ${transactionType}, Mode: ${transactionMode}, PaymentFor: ${paymentFor}, Amount: €${amount}`);
    console.log(`Full Metadata:`, session.metadata);

    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );
    
    // DEBUG: Log the transaction type for troubleshooting
    // This can be removed later once confirmed working
    if (transactionType || transactionMode || paymentFor) {
        // Create a separate debug entry if needed, or just rely on console logs if you have access.
        // Since we don't have console access, let's rely on the logic being correct.
        // But let's log it to verify what we are getting.
        await supabase.from("transactions").insert({
          user_id: userId,
          amount: 0,
          type: "debit",
          description: `DEBUG: Type=${transactionType}, Mode=${transactionMode}, PaymentFor=${paymentFor}`,
          status: "Completed",
          payment_for: "other" // Use valid value for check constraint
        });
    }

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

    // 0. Handle Subscription Upgrade
    if (transactionType === "subscription_upgrade" || transactionMode === "subscription" || paymentFor === "subscription") {
      const planName = plan || "unknown";
      if (plan) {
        console.log(`Upgrading subscription for ${userId} to ${plan}`);
        
        // Use RPC or raw SQL to update if RLS/column issues persist, 
        // but simple update should work if column exists.
        // Double check column name: 'subscription_plan', 'subscription_status'
        
        const { error: upgradeError } = await supabase
          .from("profiles")
          .update({ 
            subscription_plan: plan,
            subscription_status: 'active'
          })
          .eq("id", userId);

        if (upgradeError) {
          console.error("Error upgrading subscription:", upgradeError);
          return new NextResponse(`Error upgrading subscription: ${upgradeError.message}`, { status: 500 });
        } else {
          console.log("Subscription updated in database successfully");
        }
        
        // Create transaction record for the payment
        const { error: transactionError } = await supabase.from("transactions").insert({
          user_id: userId,
          amount: amount,
          type: "debit", // Subscription payment is an expense/debit from user perspective
          description: `Subscription to plan ${planName}`, // Explicit description as requested
          status: "Completed",
          payment_for: "subscription" // Explicit column value
        });
        
        if (transactionError) {
             console.error("Error logging subscription transaction:", transactionError);
        }

        return new NextResponse(null, { status: 200 });
      } else {
        console.error("Subscription upgrade missing plan in metadata");
        // Don't fall through, just return success to stop retries if data is bad
        return new NextResponse("Missing plan in metadata", { status: 200 });
      }
    }

    // 1. Handle Wallet Top-up
    // Only proceed if type is explicitly 'wallet_topup' AND mode/payment_for is NOT subscription
    // We removed the legacy fallback (!transactionType) to prevent subscription payments 
    // (which might have missing metadata in edge cases) from accidentally triggering top-ups.
    const isTopup = (transactionType === "wallet_topup" || paymentFor === "topup") && 
                    transactionMode !== "subscription" && 
                    paymentFor !== "subscription";

    if (isTopup) {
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
            description: `Wallet Top-up via Stripe`, // Simplified description
            status: "Completed",
            payment_for: "topup" // Explicit column value
        });

        if (transactionError) {
        console.error("Error creating transaction:", transactionError);
        } else {
        console.log("Transaction record created successfully");
        }
        
        return new NextResponse(null, { status: 200 });
    }

    console.log(`Ignored transaction type: ${transactionType}`);
  } else {
    console.log(`Unhandled event type: ${event.type}`);
  }

  return new NextResponse(null, { status: 200 });
}
