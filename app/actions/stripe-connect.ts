"use server";

import { createClient } from "@/lib/supabase/server";
import Stripe from "stripe";
import { headers } from "next/headers";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2026-01-28.clover" as any,
});

const getAppUrl = async () => {
  const headersList = await headers();
  const host =
    headersList.get("x-forwarded-host") ||
    headersList.get("host") ||
    "localhost:3000";
  const protocol =
    headersList.get("x-forwarded-proto") ||
    (host.includes("localhost") ? "http" : "https");
  return `${protocol}://${host}`;
};

export async function removeStripeAccount() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { error: "Unauthorized" };
    }

    const { error: updateError } = await supabase
      .from("profiles")
      .update({ stripe_account_id: null })
      .eq("id", user.id);

    if (updateError) {
      return { error: "Failed to remove Stripe account connection" };
    }

    return { success: true };
  } catch (error: any) {
    console.error("Remove Stripe Account Error:", error);
    return { error: error.message || "An unexpected error occurred" };
  }
}
export async function getStripeOAuthUrl() {
  try {
    const clientId = process.env.NEXT_PUBLIC_STRIPE_CLIENT_ID;

    if (!clientId) {
      return {
        error:
          "Stripe Client ID is missing. To use automatic login, please enable Stripe Connect in your dashboard and add NEXT_PUBLIC_STRIPE_CLIENT_ID to your environment variables.",
      };
    }

    const appUrl = await getAppUrl();
    const redirectUri = `${appUrl}/api/stripe/callback`;

    // Standard Connect OAuth URL
    const url = `https://connect.stripe.com/oauth/authorize?response_type=code&client_id=${clientId}&scope=read_write&redirect_uri=${encodeURIComponent(redirectUri)}`;

    return { url };
  } catch (error: any) {
    console.error("Stripe OAuth URL Error:", error);
    return {
      error: error.message || "Failed to generate Stripe connection link",
    };
  }
}

export async function saveManualStripeAccountId(accountId: string) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return { error: "Unauthorized" };

    if (!accountId || !accountId.startsWith("acct_")) {
      return {
        error: "Invalid Stripe Account ID. It should start with 'acct_'",
      };
    }

    // Verify the account exists on Stripe
    try {
      await stripe.accounts.retrieve(accountId);
    } catch (e: any) {
      return {
        error:
          "Could not verify this Stripe account ID. Please check and try again.",
      };
    }

    const { error: updateError } = await supabase
      .from("profiles")
      .update({ stripe_account_id: accountId })
      .eq("id", user.id);

    if (updateError) return { error: "Failed to save account ID to profile" };

    return { success: true };
  } catch (error: any) {
    console.error("Manual Account Save Error:", error);
    return { error: error.message || "An unexpected error occurred" };
  }
}

export async function createStripeConnectAccount() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { error: "Unauthorized" };
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("stripe_account_id, email, full_name")
      .eq("id", user.id)
      .single();

    let accountId = profile?.stripe_account_id;

    if (!accountId) {
      // Create new Stripe Express account
      const account = await stripe.accounts.create({
        type: "express",
        email: profile?.email || user.email,
        capabilities: {
          transfers: { requested: true },
        },
        business_type: "individual",
      });

      accountId = account.id;

      // Save to profile
      const { error: updateError } = await supabase
        .from("profiles")
        .update({ stripe_account_id: accountId })
        .eq("id", user.id);

      if (updateError) {
        return { error: "Failed to save Stripe account to profile" };
      }
    }

    // Create account link for onboarding
    const appUrl = await getAppUrl();
    const accountLink = await stripe.accountLinks.create({
      account: accountId,
      refresh_url: `${appUrl}/publisher/payout`,
      return_url: `${appUrl}/publisher/payout`,
      type: "account_onboarding",
    });

    return { url: accountLink.url };
  } catch (error: any) {
    console.error("Stripe Connect Error:", error);
    return {
      error: error.message || "Failed to create Stripe Connect account",
    };
  }
}

export async function createStripeLoginLink() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { error: "Unauthorized" };
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("stripe_account_id")
      .eq("id", user.id)
      .single();

    if (!profile?.stripe_account_id) {
      return { error: "No Stripe account connected" };
    }

    const loginLink = await stripe.accounts.createLoginLink(
      profile.stripe_account_id,
    );

    return { url: loginLink.url };
  } catch (error: any) {
    console.error("Stripe Login Link Error:", error);
    return { error: error.message || "Failed to create Stripe login link" };
  }
}

export async function checkStripeAccountStatus() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { error: "Unauthorized" };
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("stripe_account_id")
      .eq("id", user.id)
      .single();

    if (!profile?.stripe_account_id) {
      return { isConnected: false };
    }

    const account = await stripe.accounts.retrieve(profile.stripe_account_id);

    // Extract name and branding information from the Stripe account
    const accountName =
      account.business_profile?.name ||
      account.settings?.dashboard?.display_name ||
      account.email ||
      "Stripe Account";
    const accountIcon = account.settings?.branding?.icon;
    let iconUrl = null;

    if (accountIcon) {
      try {
        const file = await stripe.files.retrieve(accountIcon);
        iconUrl = file.url;
      } catch (e) {
        console.error("Failed to retrieve Stripe icon URL", e);
      }
    }

    return {
      isConnected: true,
      detailsSubmitted: account.details_submitted,
      chargesEnabled: account.charges_enabled,
      payoutsEnabled: account.payouts_enabled,
      accountId: account.id,
      accountName,
      iconUrl,
    };
  } catch (error: any) {
    console.error("Stripe Account Status Error:", error);
    return { error: error.message || "Failed to check Stripe account status" };
  }
}
