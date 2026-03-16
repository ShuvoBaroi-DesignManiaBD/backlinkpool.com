'use server'

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

const DATAFORSEO_LOGIN = process.env.NEXT_PUBLIC_API_USER || process.env.DATAFORSEO_LOGIN;
const DATAFORSEO_PASSWORD = process.env.NEXT_PUBLIC_API_PASSWORD || process.env.DATAFORSEO_PASSWORD;
const DATAFORSEO_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || process.env.DATAFORSEO_BASE_URL;

function basicAuthHeader() {
  const cred = Buffer.from(
    `${DATAFORSEO_LOGIN}:${DATAFORSEO_PASSWORD}`,
  ).toString("base64");
  return `Basic ${cred}`;
}

async function dfseoPost(endpoint: string, bodyArray: any[]) {
  const res = await fetch(`https://api.dataforseo.com${endpoint}`, {
    method: "POST",
    headers: {
      Authorization: basicAuthHeader(),
      "Content-Type": "application/json",
    },
    body: JSON.stringify(bodyArray),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(`DataForSEO error ${res.status}: ${JSON.stringify(data)}`);
  }
  return data;
}

export async function refreshPageAnalysis(landingPageId: string, url: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return { error: "Unauthorized" };

  if (!DATAFORSEO_LOGIN || !DATAFORSEO_PASSWORD) {
    return { error: "Missing API credentials" };
  }

  try {
    const instantPagesPayload = [
      {
        url: url,
        enable_javascript: true,
      },
    ];

    const instantPagesResponse = await dfseoPost(
      "/v3/on_page/instant_pages",
      instantPagesPayload,
    );
    const task = instantPagesResponse.tasks && instantPagesResponse.tasks[0];

    if (!task) {
      throw new Error("Failed to create Instant Pages task");
    }

    const backlinkRes = await fetch(`${DATAFORSEO_BASE_URL || 'https://api.dataforseo.com/v3/'}backlinks/bulk_pages_summary/live`, {
      method: "POST",
      headers: {
        Authorization: basicAuthHeader(),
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
    
    const pageItem =
      task.result &&
      task.result[0] &&
      task.result[0].items &&
      task.result[0].items[0];

    if (pageItem) {
      const { error } = await supabase
        .from("project_landing_pages")
        .update({
          title_tag: pageItem.meta?.title,
          meta_description: pageItem.meta?.description,
          h1_tag: pageItem.meta?.htags?.h1 ? pageItem.meta.htags.h1[0] : null,
          load_time: pageItem.page_timing?.duration_time
            ? parseFloat((pageItem.page_timing.duration_time / 1000).toFixed(2))
            : 0,
          seo_score: pageItem.onpage_score
            ? Math.round(pageItem.onpage_score)
            : 0,
          internal_links_count: pageItem.meta?.internal_links_count || 0,
          external_links_count: pageItem.meta?.external_links_count || 0,
          broken_resources: pageItem.broken_resources || false,
          broken_links: pageItem.broken_links || false,
          duplicate_title: pageItem.duplicate_title || false,
          duplicate_description: pageItem.duplicate_description || false,
          duplicate_content: pageItem.duplicate_content || false,
          size: pageItem.size || 0,
          analysis_status: "completed",
          updated_at: new Date().toISOString(),
          backlink_info: backlinkItem || {},
        })
        .eq("id", landingPageId);

      if (error) throw error;
    }

    revalidatePath(`/client/projects/[id]/landing-pages/${landingPageId}`, 'page'); // Can't use wildcards easily, need specific path
    // revalidatePath matches based on route string
    // Since we don't know the project ID easily here without passing it, we rely on client refresh or specific path revalidation if passed
    // But revalidatePath works best with exact paths.
    
    return { success: true };
  } catch (error: any) {
    console.error("Analysis Error:", error);
    return { error: error.message || "Failed to analyze page" };
  }
}
