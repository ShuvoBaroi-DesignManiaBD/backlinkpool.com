import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import SettingsClient from "./settings-client";

export default async function SettingsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  // Fetch full profile
  let profileData = {
    name: user.user_metadata?.full_name || "",
    email: user.email || "",
    company: user.user_metadata?.company || "",
    website: user.user_metadata?.website || "",
  };

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  if (profile) {
    profileData = {
      name: profile.full_name || profileData.name,
      email: user.email || "",
      company: profile.company || profileData.company,
      website: profile.website || profileData.website,
    };
  }

  return <SettingsClient initialProfile={profileData} />;
}
