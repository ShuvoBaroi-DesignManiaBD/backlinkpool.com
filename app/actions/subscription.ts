'use server'

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import Stripe from "stripe";
import { PLAN_LIMITS, PlanType } from "@/lib/limits";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2026-01-28.clover", // Use latest supported or matched version
});

export async function updateSubscription(plan: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Unauthorized" };
  }

  // Validate plan
  const validPlans = ['starter', 'professional', 'enterprise'];
  if (!validPlans.includes(plan)) {
    return { error: "Invalid plan selected" };
  }

  const { error } = await supabase
    .from("profiles")
    .update({ subscription_plan: plan })
    .eq("id", user.id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/client");
  return { success: true };
}

export async function createSubscriptionIntent(plan: string) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { error: "Unauthorized" };
    }

    if (!plan || !PLAN_LIMITS[plan as PlanType]) {
      return { error: "Invalid plan" };
    }

    // @ts-ignore - price exists on PlanLimit but TS might complain if types are loose
    const amount = PLAN_LIMITS[plan as PlanType]?.price || 0;

    if (amount <= 0) {
      return { error: "This plan is free" };
    }

    // Create a PaymentIntent with the plan amount
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100), // Stripe expects amount in cents
      currency: "eur",
      metadata: {
        userId: user.id,
        type: "subscription_upgrade",
        mode: "subscription",
        payment_for: "subscription",
        plan: plan,
      },
      automatic_payment_methods: {
        enabled: true,
      },
    });

    return { clientSecret: paymentIntent.client_secret };
  } catch (error: any) {
    console.error("Internal Error:", error);
    return { error: error.message };
  }
}
