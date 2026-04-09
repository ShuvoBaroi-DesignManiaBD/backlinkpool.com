"use server";

import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  process.env.SUPABASE_SERVICE_ROLE_KEY;

// --- Fetch All From DB Mode ---

export const resetPassword = async (newPassword: string) => {
  if (supabaseUrl && supabaseKey) {
    try {
      const supabase = await createClient(supabaseUrl, supabaseKey);
      console.log(
        "data",
        await supabase.auth.updateUser({
          password: newPassword,
        }),
      );
      const { data, error } = await supabase.auth.updateUser({
        password: newPassword,
      });

      console.log(
        "data",
        data,
        await supabase.auth.updateUser({
          password: newPassword,
        }),
      );

      // If there's an error, stop and show it
      if (error) {
        console.error("Update failed:", error.message);
        return { success: false, error: error.message };
      }

      // Since Supabase sometimes returns null data even on success:
      // We assume success if no error was thrown/returned.
      console.log("Password updated successfully");
      return { success: true };
    } catch (err) {
      console.error("Error creating Supabase client:", err);
      return { success: false, error: "An unexpected error occurred" };
    }
  }
};
