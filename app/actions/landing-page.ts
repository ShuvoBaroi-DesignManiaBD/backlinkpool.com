'use server'

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { PLAN_LIMITS, PlanType } from "@/lib/limits";

const DATAFORSEO_LOGIN = process.env.NEXT_PUBLIC_API_USER;
const DATAFORSEO_PASSWORD = process.env.NEXT_PUBLIC_API_PASSWORD;
const DATAFORSEO_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

// Validation Schema
const landingPageSchema = z.object({
  projectId: z.string().uuid(),
  url: z.string().url(),
  name: z.string().optional(),
  budget: z.number().nonnegative().optional().default(0),
});

/**
 * Internal helper to perform SEO analysis via DataForSEO
 */
async function performSEOAnalysis(url: string) {
  if (!DATAFORSEO_LOGIN || !DATAFORSEO_PASSWORD) return null;

  try {
    const cred = Buffer.from(`${DATAFORSEO_LOGIN}:${DATAFORSEO_PASSWORD}`).toString("base64");
    // Using OnPage API Instant Pages endpoint
    const res = await fetch(`${DATAFORSEO_BASE_URL || 'https://api.dataforseo.com/v3/'}on_page/instant_pages`, {
      method: "POST",
      headers: {
        Authorization: `Basic ${cred}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify([{ url, enable_javascript: true, load_resources: false, enable_browser_rendering: true }]),
    });

    if (!res.ok) return null;
    const data = await res.json();
    const item = data.tasks?.[0]?.result?.[0]?.items?.[0];

    if (!item) return null;

    const backlinkRes = await fetch(`${DATAFORSEO_BASE_URL || 'https://api.dataforseo.com/v3/'}backlinks/bulk_pages_summary/live`, {
      method: "POST",
      headers: {
        Authorization: `Basic ${cred}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify([
        {
          targets: [
            url
          ],
          rank_scale: "one_hundred"
        }
      ]),
    });

    if (!backlinkRes.ok) return {message: "Backlink analysis failed"};
    const backlinkData = await backlinkRes.json();
    const backlinkItem = backlinkData.tasks?.[0]?.result?.[0]?.items?.[0];
    console.log(backlinkItem);
    
    return {
      title_tag: item.meta?.title,
      meta_description: item.meta?.description,
      h1_tag: item.meta?.htags?.h1?.[0] || null,
      load_time: item.page_timing?.duration_time ? parseFloat((item.page_timing.duration_time / 1000).toFixed(2)) : 0,
      seo_score: item.onpage_score ? Math.round(item.onpage_score) : 0,
      internal_links_count: item.meta?.internal_links_count || 0,
      external_links_count: item.meta?.external_links_count || 0,
      broken_resources: item.broken_resources || false,
      broken_links: item.broken_links || false,
      duplicate_title: item.duplicate_title || false,
      duplicate_description: item.duplicate_description || false,
      duplicate_content: item.duplicate_content || false,
      size: item.size || 0,
      backlink_info: backlinkItem || {},
    };
  } catch (error) {
    console.error("SEO Analysis failed:", error);
    return null;
  }
}

/**
 * Action: Create a new landing page
 */
export async function createLandingPage(projectId: string, url: string, name?: string, budget?: number) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Unauthorized" };

  const validation = landingPageSchema.safeParse({ projectId, url, name, budget });
  if (!validation.success) return { error: validation.error.message };

  // 1. Check Limits
  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  const plan = (profile?.subscription_plan || "starter") as PlanType;
  const limit = PLAN_LIMITS[plan]?.landingPagesPerProject ?? 5; // Default to 5 if unknown

  const { count, error: countError } = await supabase
    .from("project_landing_pages")
    .select("*", { count: "exact", head: true })
    .eq("project_id", projectId);

  if (countError) return { error: "Failed to check limits" };

  if ((count || 0) >= limit) {
    return { error: `Landing page limit (${limit}) reached for ${plan} plan. Please upgrade.` };
  }

  // 2. Fetch project to validate domain ownership
  const { data: project } = await supabase.from("projects").select("domain").eq("id", projectId).single();
  if (!project) return { error: "Project not found" };

  // Validate URL belongs to domain
  try {
    const urlObj = new URL(url);
    const cleanProjectDomain = project.domain.replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/$/, '');
    if (!urlObj.hostname.includes(cleanProjectDomain)) {
      return { error: `URL must belong to the project domain: ${cleanProjectDomain}` };
    }
  } catch (e) {
    return { error: "Invalid URL format" };
  }

  // 3. Analysis and DB Insert
  // const analysis = await performSEOAnalysis(url);

  const insertData = {
    project_id: projectId,
    url,
    name: name || url,
    budget: budget || 0,
    analysis_status: 'pending',
    // ...analysis
  };

  const { data, error } = await supabase.from("project_landing_pages").insert(insertData).select().single();

  if (error) return { error: error.message };

  revalidatePath(`/client/projects/${projectId}`);
  return { success: true, data };
}

/**
 * Action: Analyze a landing page (async)
 */
export async function analyzeLandingPage(landingPageId: string) {
  const supabase = await createClient();

  // Fetch the landing page to get the URL
  const { data: landingPage } = await supabase
    .from("project_landing_pages")
    .select("url, project_id")
    .eq("id", landingPageId)
    .single();

  if (!landingPage) return { error: "Landing page not found" };

  const analysis = await performSEOAnalysis(landingPage.url);

  if (!analysis) {
    return { error: "Analysis failed" };
  }

  const { data, error } = await supabase
    .from("project_landing_pages")
    .update({
      ...analysis,
      analysis_status: 'completed'
    })
    .eq("id", landingPageId)
    .select()
    .single();

  if (error) return { error: error.message };

  revalidatePath(`/client/projects/${landingPage.project_id}`);
  return { success: true, data };
}

/**
 * Action: Get a single landing page
 */
export async function getLandingPage(id: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.from("project_landing_pages").select("*").eq("id", id).single();

  if (error) return { error: error.message };
  return { success: true, data };
}

/**
 * Action: Delete a landing page
 */
export async function deleteLandingPage(id: string, projectId: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("project_landing_pages").delete().eq("id", id);
  if (error) return { error: error.message };

  revalidatePath(`/client/projects/${projectId}`);
  return { success: true };
}
