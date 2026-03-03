'use server'

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function refreshCompetitors(projectId: string) {
  const supabase = await createClient();
  
  // Mock functionality to add competitors for demonstration
  // In a real app, this would call an API route to fetch live data
  const mockCompetitors = [
    {
      project_id: projectId,
      domain: `competitor1-${Math.floor(Math.random() * 100)}.com`,
      domain_authority: Math.floor(Math.random() * 50) + 20,
      backlinks_count: Math.floor(Math.random() * 5000),
      spam_score: Math.floor(Math.random() * 10),
      avg_traffic: Math.floor(Math.random() * 10000),
    },
    {
      project_id: projectId,
      domain: `competitor2-${Math.floor(Math.random() * 100)}.com`,
      domain_authority: Math.floor(Math.random() * 50) + 20,
      backlinks_count: Math.floor(Math.random() * 5000),
      spam_score: Math.floor(Math.random() * 10),
      avg_traffic: Math.floor(Math.random() * 10000),
    }
  ];

  const { data, error } = await supabase
    .from("project_competitors")
    .insert(mockCompetitors)
    .select();

  if (error) {
    return { error: error.message };
  }

  revalidatePath(`/client/projects/${projectId}`);
  return { success: true, data };
}
