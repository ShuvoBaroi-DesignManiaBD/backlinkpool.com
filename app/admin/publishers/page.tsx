import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import AdminPublishersClient from "./publishers-client";

export default async function AdminPublishersPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  const { data, error } = await supabase
    .from("publishers")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching publishers:", error);
  }

  return <AdminPublishersClient publishers={data || []} />;
}
