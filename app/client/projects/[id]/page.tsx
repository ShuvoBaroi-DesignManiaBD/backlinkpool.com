import { createClient } from "@/lib/supabase/server";
import { redirect, notFound } from "next/navigation";
import ProjectDetailsClient from "./project-details-client";
import { refreshCompetitors } from "@/app/actions/competitors";
import {
  getBacklinksForProject,
  getAverageDA,
  getDoFollowPercentage,
} from "@/lib/mock-backlinks";

export const dynamic = "force-dynamic";

export default async function ProjectDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const supabase = await createClient();
  const { id: projectId } = await params;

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

  // Fetch project details
  const { data: projectData, error: projectError } = await supabase
    .from("projects")
    .select("*")
    .eq("id", projectId)
    .single();

  if (projectError || !projectData) {
    if (projectError) console.error("Error fetching project:", projectError);
    return notFound();
  }

  const mappedProject = {
    ...projectData,
    domainAuthority: projectData.domain_authority || 0,
    initialDomainAuthority: projectData.domain_authority || 0, // Fallback if initial not tracked separately
    spamScore: projectData.spam_score || 0,
    backlinksCount: projectData.backlinks_count || 0,
    budget: projectData.budget || 0,
    domainAuthorityHistory: [
      {
        date: new Date(projectData.created_at).toLocaleDateString(),
        value: projectData.domain_authority || 0,
      },
    ],
  };

  // Calculate Total Expense from Orders
  const { data: ordersData, error: ordersError } = await supabase
    .from("orders")
    .select("price")
    .eq("project_id", projectId);

  let totalExpense = 0;
  if (!ordersError && ordersData) {
    totalExpense = ordersData.reduce(
      (sum, order) => sum + (Number(order.price) || 0),
      0,
    );
  }

  // Fetch landing pages
  const { data: lpData, error: lpError } = await supabase
    .from("project_landing_pages")
    .select("*")
    .eq("project_id", projectId)
    .order("created_at", { ascending: false });

  const landingPages = lpError ? [] : lpData;

  // Fetch competitors
  let { data: compData, error: compError } = await supabase
    .from("project_competitors")
    .select("*")
    .eq("project_id", projectId)
    .order("domain_authority", { ascending: false })
    .limit(30);

  let competitors = compError ? [] : compData || [];

  // If no competitors found, fetch them (Server-side replacement for client-side useEffect)
  if (competitors.length === 0 && projectData.domain) {
    console.log("No competitors found in DB, fetching...");
    // We call the server action directly to populate the DB and get the data
    // Pass skipRevalidate = true since we are currently rendering a server component
    const result = await refreshCompetitors(projectId, true);
    if (result && result.success && result.data) {
      competitors = result.data.sort(
        (a: any, b: any) => b.domain_authority - a.domain_authority,
      );
    }
  }

  console.log("project id ===>", projectId);

  // Fetch latest backlink plan
  const { data: latestPlan } = await supabase
    .from("backlink_plans")
    .select("id, plan_data, landing_pages, publishers")
    .eq("project_id", projectId)
    .order("created_at", { ascending: false })
    .limit(1)
    .single();

  const initialPlan = latestPlan
    ? {
        ...latestPlan.plan_data,
        id: latestPlan.id,
        landing_pages: latestPlan.landing_pages,
        publishers: latestPlan.publishers,
      }
    : null;

  // Get Mock Backlinks Data
  const backlinks = getBacklinksForProject(projectId);
  const avgDA = getAverageDA(projectId);
  const doFollowPercentage = getDoFollowPercentage(projectId);

  return (
    <ProjectDetailsClient
      project={mappedProject}
      landingPages={landingPages}
      competitors={competitors}
      totalExpense={totalExpense}
      backlinks={backlinks}
      avgDA={avgDA}
      doFollowPercentage={doFollowPercentage}
      initialPlan={initialPlan}
    />
  );
}
