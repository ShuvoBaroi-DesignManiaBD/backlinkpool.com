import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import PayoutClient from "./payout-client";
import { checkStripeAccountStatus } from "@/app/actions/stripe-connect";

export const metadata = {
  title: "Payouts | Publisher Dashboard",
  description: "Manage your earnings and payouts",
};

export default async function PayoutPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // Fetch user profile for balance and stripe account id
  const { data: profile } = await supabase
    .from("profiles")
    .select("balance, stripe_account_id")
    .eq("id", user.id)
    .single();

  // Fetch payout history
  const { data: payouts } = await supabase
    .from("payouts")
    .select("*")
    .eq("profile_id", user.id)
    .order("created_at", { ascending: false });

  // Check stripe connect status
  const stripeStatus = await checkStripeAccountStatus();

  return (
    <PayoutClient 
      profile={profile} 
      payouts={payouts || []} 
      stripeStatus={stripeStatus}
    />
  );
}
