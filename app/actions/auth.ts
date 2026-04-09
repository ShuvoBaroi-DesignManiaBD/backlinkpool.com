"use server";

import { createClient } from "@/lib/supabase/server";
import { headers } from "next/headers";

export type RegisterData = {
  name: string;
  email: string;
  password: string;
  role: string;
  publisherType?: string;
  website?: string;
  niche?: string;
  country?: string;
  language?: string;
  company?: string;
  specialties?: string;
  experience?: string;
};

export async function loginAction(email: string, password: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return { success: false, error: error.message };
  }

  // Fetch role for redirect
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", data.user.id)
    .single();

  const role = profile?.role || data.user.user_metadata?.role || "client";
  return { success: true, role };
}

export async function registerAction(data: RegisterData) {
  const supabase = await createClient();
  const { name, email, password, role, ...otherData } = data;

  const headersList = await headers();
  const origin =
    headersList.get("origin") ||
    process.env.NEXT_PUBLIC_BASE_URL?.replace(/\/$/, "") ||
    "http://localhost:3000";

  const { data: authData, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${origin}/auth/callback`,
      data: {
        full_name: name,
        username: name.toLowerCase().replace(/\s+/g, "_"),
        role,
        ...otherData,
      },
    },
  });

  if (error) {
    return { success: false, error: error.message };
  }

  if (authData.session) {
    return { success: true, requireVerification: false, role };
  } else {
    return { success: true, requireVerification: true };
  }
}

export async function logoutAction() {
  const supabase = await createClient();
  const { error } = await supabase.auth.signOut();
  if (error) {
    return { success: false, error: error.message };
  }
  return { success: true };
}

export async function resetPasswordForEmailAction(email: string) {
  const supabase = await createClient();
  const headersList = await headers();
  const origin =
    headersList.get("origin") ||
    process.env.NEXT_PUBLIC_BASE_URL?.replace(/\/$/, "") ||
    "http://localhost:3000";

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${origin}/auth/callback?next=/reset-password`,
  });

  if (error) {
    return { success: false, error: error.message };
  }

  return { success: true };
}

export async function resetPasswordAction(newPassword: string) {
  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({
    password: newPassword,
  });

  if (error) {
    return { success: false, error: error.message };
  }

  return { success: true };
}
