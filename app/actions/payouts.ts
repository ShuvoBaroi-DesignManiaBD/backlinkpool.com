"use server";

import { createClient } from "@/lib/supabase/server";
import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2026-01-28.clover" as any, // Using the version already configured in stripe.ts
});

export async function requestPayout(amount: number) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return { error: "Unauthorized" };
    }

    if (!amount || amount <= 0) {
      return { error: "Invalid amount" };
    }

    // 1. Get current profile to check balance
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("balance, stripe_account_id")
      .eq("id", user.id)
      .maybeSingle();

    if (profileError || !profile) {
      return { error: "Failed to fetch profile" };
    }

    if (!profile.stripe_account_id) {
      return { error: "Stripe account ID is required. Please connect your Stripe account first." };
    }
    
    const stripeAccountId = profile.stripe_account_id;

    const currentBalance = Number(profile.balance) || 0;

    if (currentBalance < amount) {
      return { error: "Insufficient balance" };
    }

    // 2. We already know the stripeAccountId from profile, no need to update
    
    // 3. Deduct balance first (optimistic lock)
    const newBalance = currentBalance - amount;
    const { error: updateError } = await supabase
      .from("profiles")
      .update({ balance: newBalance })
      .eq("id", user.id);

    if (updateError) {
      return { error: "Failed to deduct balance" };
    }

    // 4. Create pending payout record
    const { data: payoutRecord, error: payoutError } = await supabase
      .from("payouts")
      .insert({
        profile_id: user.id,
        amount: amount,
        status: "pending",
      })
      .select()
      .single();

    if (payoutError || !payoutRecord) {
      // Refund balance
      await supabase.from("profiles").update({ balance: currentBalance }).eq("id", user.id);
      return { error: "Failed to create payout record" };
    }

    // 5. Attempt Stripe Transfer
    try {
      // Fetch platform balance to determine the correct settlement currency
      // (If your Stripe account is US-based, your balance is in USD even if you charge in EUR)
      const platformBalance = await stripe.balance.retrieve();
      const platformCurrency = platformBalance.available[0]?.currency || "eur";

      const transfer = await stripe.transfers.create({
        amount: Math.round(amount * 100), // Convert to cents
        currency: platformCurrency,
        destination: stripeAccountId,
        metadata: {
          payout_id: payoutRecord.id,
          user_id: user.id,
        },
      });

      // 6. Mark as completed
      await supabase
        .from("payouts")
        .update({
          status: "completed",
          stripe_transfer_id: transfer.id,
        })
        .eq("id", payoutRecord.id);

      return { success: true, transferId: transfer.id };
    } catch (stripeError: any) {
      console.error("Stripe Transfer Error:", stripeError);
      
      // Mark as failed and refund
      await supabase
        .from("payouts")
        .update({ status: "failed" })
        .eq("id", payoutRecord.id);
        
      await supabase
        .from("profiles")
        .update({ balance: currentBalance })
        .eq("id", user.id);

      return { error: stripeError.message || "Failed to process Stripe transfer" };
    }

  } catch (error: any) {
    console.error("Payout Error:", error);
    return { error: error.message || "An unexpected error occurred" };
  }
}
