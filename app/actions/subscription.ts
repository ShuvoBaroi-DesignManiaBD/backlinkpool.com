'use server'

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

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
