import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import ClientProjectsList from "./client-projects-list";

export const dynamic = "force-dynamic";

export default async function ClientProjectsPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // Check role
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  const role = profile?.role || user.user_metadata?.role || "client";

  if (role !== "client") {
    return (
      <div className="flex h-screen items-center justify-center">
        <p>You don't have access to this page. Please login as a client.</p>
      </div>
    );
  }

  // Fetch projects
  const { data: projectsData, error } = await supabase
    .from("projects")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching projects:", error);
  }

  const mappedProjects = (projectsData || []).map((p) => ({
    ...p,
    domainAuthority: p.domain_authority || 0,
    initialDomainAuthority: p.domain_authority || 0,
    spamScore: p.spam_score || 0,
    backlinksCount: p.backlinks_count || 0,
  }));

  return <ClientProjectsList projects={mappedProjects} />;
}
