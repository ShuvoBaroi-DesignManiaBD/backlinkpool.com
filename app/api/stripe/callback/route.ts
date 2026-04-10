import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2026-01-28.clover" as any,
});

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const error = searchParams.get("error");
  const error_description = searchParams.get("error_description");

  const baseUrl = new URL("/publisher/payout", request.url);

  if (error) {
    baseUrl.searchParams.set("error", error_description || error);
    return NextResponse.redirect(baseUrl);
  }

  if (!code) {
    baseUrl.searchParams.set("error", "No authorization code provided");
    return NextResponse.redirect(baseUrl);
  }

  try {
    const response = await stripe.oauth.token({
      grant_type: "authorization_code",
      code,
    });

    const connectedAccountId = response.stripe_user_id;

    if (!connectedAccountId) {
      throw new Error("Failed to get Stripe Account ID");
    }

    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (user) {
      await supabase
        .from("profiles")
        .update({ stripe_account_id: connectedAccountId })
        .eq("id", user.id);
    }

    baseUrl.searchParams.set("success", "true");
    return NextResponse.redirect(baseUrl);
  } catch (err: any) {
    console.error("Stripe OAuth Error:", err);
    baseUrl.searchParams.set("error", err.message || "OAuth failed");
    return NextResponse.redirect(baseUrl);
  }
}
