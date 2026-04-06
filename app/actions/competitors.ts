'use server'

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { getCompetitors } from "@/app/actions/analyze-domain";

export async function refreshCompetitors(projectId: string, skipRevalidate: boolean = false) {
  const supabase = await createClient();

  // 1. Get project domain
  const { data: project, error: projError } = await supabase
    .from('projects')
    .select('domain, id, location_code, language_code')
    .eq('id', projectId)
    .single();

  if (projError || !project) return { error: 'Project not found' };

  try {
    // 2. Fetch competitors using the shared getCompetitors function
    // This ensures we get the same data structure as the initial analysis
    const competitorsList = await getCompetitors(project.domain, {
      location_code: project.location_code,
      language_code: project.language_code,
      topCompetitorsLimit: 30
    });

    console.log("Competitors fetched:", competitorsList);
    
    if (!competitorsList || competitorsList.length === 0) {
      // If no competitors found, just return empty list (and maybe clear DB?)
      await supabase.from('project_competitors').delete().eq('project_id', projectId);
      if (!skipRevalidate) {
        revalidatePath(`/client/projects/${projectId}`);
      }
      return { success: true, data: [] };
    }

    // 3. Map to DB schema
    const competitorsToInsert = competitorsList.map((c: any) => {
      return {
        project_id: projectId,
        domain: c.domain,
        // rank_scale is "one_hundred" so rank is 0-100. Ensure integer.
        domain_authority: Math.round(c.metrics?.rank || 0), 
        backlinks_count: Math.round(c.metrics?.backlinks || 0),
        spam_score: Math.round(c.metrics?.backlinks_spam_score || 0),
        avg_traffic: Math.round(c.metrics?.avg_traffic || c.metrics?.organic?.etv || 0),
        
        // Extended metrics
        intersections: Math.round(c.intersections || 0),
        avg_position: typeof c.avg_position === 'number' ? c.avg_position : parseFloat(c.avg_position || "0"),
        sum_position: Math.round(c.sum_position || 0),
        metrics: c.metrics || {},
        competitor_metrics: c.competitor_metrics || {},
        full_domain_metrics: c.full_domain_metrics || {},
        seo_metrics: c.seo_metrics || {}
      };
    });

    // 4. Delete old competitors and insert new ones
    // We use a transaction-like approach by deleting then inserting
    // Note: In a high concurrency environment, we might want to use upsert or a real transaction
    const { error: deleteError } = await supabase
        .from('project_competitors')
        .delete()
        .eq('project_id', projectId);
    
    if (deleteError) throw deleteError;

    const { data: inserted, error: insertError } = await supabase
      .from('project_competitors')
      .insert(competitorsToInsert)
      .select();

    if (insertError) throw insertError;

    if (!skipRevalidate) {
      revalidatePath(`/client/projects/${projectId}`);
    }
    return { success: true, data: inserted };

  } catch (e: any) {
    console.error('refreshCompetitors error', e);
    return { error: e.message };
  }
}
