import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import CreateOrderClient from "./create-order-client";

export default async function CreateOrderPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  // Fetch projects server-side
  let projects: any[] = [];
  try {
    const { data, error } = await supabase
      .from("projects")
      .select("id, name, domain")
      .eq("owner_id", user.id);
    
    if (data) {
      projects = data;
    }
  } catch (error) {
    console.error("Error fetching projects:", error);
  }

  return <CreateOrderClient initialProjects={projects} />;
}
