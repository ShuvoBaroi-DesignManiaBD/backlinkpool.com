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

  const session = event.data.object as Stripe.PaymentIntent;

  if (event.type === "payment_intent.succeeded") {
    const userId = session.metadata.userId;
    const amount = session.amount / 100; // Convert from cents to EUR

    console.log(`Processing payment for user ${userId}: €${amount}`);

    if (userId) {
      const supabase = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SERVICE_ROLE_KEY!
      );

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
          description: "Wallet Top-up via Stripe",
          status: "Completed",
        });

      if (transactionError) {
        console.error("Error creating transaction:", transactionError);
        // Log but don't fail the webhook since balance is updated
      } else {
        console.log("Transaction record created successfully");
      }
    } else {
      console.error("Webhook Error: No userId in metadata");
    }
  }

  return new NextResponse(null, { status: 200 });
}
