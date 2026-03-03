import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import SubscriptionClient from "./subscription-client";

export default async function SubscriptionPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  // Fetch current plan
  let currentPlan = "starter";
  const { data: profile } = await supabase
    .from("profiles")
    .select("subscription_plan")
    .eq("id", user.id)
    .single();

  if (profile?.subscription_plan) {
    currentPlan = profile.subscription_plan;
  }

  return <SubscriptionClient initialPlan={currentPlan} />;
}
