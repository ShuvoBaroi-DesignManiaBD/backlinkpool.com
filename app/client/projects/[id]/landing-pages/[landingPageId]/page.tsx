import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import LandingPageDetailsClient from "./landing-page-details-client";
import { getPublishers } from "@/app/actions/publishers";

export default async function LandingPageDetails({
  params,
}: {
  params: Promise<{ id: string; landingPageId: string }>;
}) {
  const { id: projectId, landingPageId } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  // Fetch page details
  const { data: page, error } = await supabase
    .from("project_landing_pages")
    .select("*")
    .eq("id", landingPageId)
    .single();

  if (error || !page) {
    return <div>Page not found</div>;
  }

  // Fetch initial suggestions (Default category 13418)
  const now = new Date();
  const oneMonthAgo = new Date();
  oneMonthAgo.setMonth(now.getMonth() - 1);
  const formatDate = (date: Date) => date.toISOString().split('T')[0];

  const suggestions = await getPublishers({
    category_code: 13418,
    first_date: formatDate(oneMonthAgo),
    second_date: formatDate(now),
    topN: 20
  });

  return (
    <LandingPageDetailsClient 
      page={page} 
      initialSuggestions={suggestions} 
      projectId={projectId}
      landingPageId={landingPageId}
    />
  );
}
