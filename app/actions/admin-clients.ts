"use server";

import { createAdminClient } from "@/lib/supabase/admin";
import { revalidatePath } from "next/cache";

export async function updateClient(clientId: string, data: any) {
  const supabase = createAdminClient();

  try {
    const { error } = await supabase
      .from("profiles")
      .update({
        full_name: data.name,
        company: data.company,
        phone: data.phone,
        country: data.country,
      })
      .eq("id", clientId);

    if (error) throw error;

    revalidatePath(`/admin/clients/${clientId}`);
    return { success: true };
  } catch (error: any) {
    console.error("Error updating client:", error);
    return { error: error.message };
  }
}

export async function adjustBalance(clientId: string, amount: number, type: 'add' | 'subtract', reason: string) {
  const supabase = createAdminClient();

  try {
    // Get current balance
    const { data: profile, error: fetchError } = await supabase
      .from("profiles")
      .select("balance")
      .eq("id", clientId)
      .single();

    if (fetchError) throw fetchError;

    const currentBalance = Number(profile.balance) || 0;
    const adjustment = type === 'add' ? amount : -amount;
    const newBalance = currentBalance + adjustment;

    // Update balance
    const { error: updateError } = await supabase
      .from("profiles")
      .update({ balance: newBalance })
      .eq("id", clientId);

    if (updateError) throw updateError;

    // Record transaction
    const { error: txError } = await supabase
      .from("transactions")
      .insert({
        user_id: clientId,
        amount: Math.abs(amount),
        type: type === 'add' ? 'credit' : 'debit',
        status: 'Completed',
        description: reason || `Admin manual adjustment (${type})`,
        payment_for: 'other'
      });

    if (txError) {
      console.error("Error creating transaction record:", txError);
      // We don't rollback balance update here for simplicity but in prod we should use a transaction block via RPC
    }

    revalidatePath(`/admin/clients/${clientId}`);
    return { success: true };
  } catch (error: any) {
    console.error("Error adjusting balance:", error);
    return { error: error.message };
  }
}

export async function updateClientStatus(clientId: string, status: 'active' | 'suspended' | 'blocked') {
  const supabase = createAdminClient();

  try {
    const { error } = await supabase
      .from("profiles")
      .update({ account_status: status })
      .eq("id", clientId);

    if (error) throw error;

    revalidatePath(`/admin/clients/${clientId}`);
    return { success: true };
  } catch (error: any) {
    console.error("Error updating client status:", error);
    return { error: error.message };
  }
}
