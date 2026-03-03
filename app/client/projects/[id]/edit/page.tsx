import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import EditProjectClient from "./edit-project-client";

export default async function EditProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: projectId } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  const { data: project, error } = await supabase
    .from("projects")
    .select("*")
    .eq("id", projectId)
    .eq("owner_id", user.id)
    .single();

  if (error || !project) {
    redirect("/client/projects");
  }

  const initialData = {
    id: project.id,
    name: project.name,
    domain: project.domain,
    description: project.description || "",
    initialDomainAuthority: (project.domain_authority || 0).toString(),
  };

  return <EditProjectClient initialData={initialData} />;
}
