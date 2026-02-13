import { NextResponse } from "next/server";

type RequestBody = {
  domain: string; // e.g., "example.com"
  landingPageUrl: string; // full URL to the landing page, e.g., "https://example.com/landing"
  budget?: number; // optional numeric budget
  serp_task_id?: string; // optional: existing SERP task id (UUID) to use with ai_summary
  extra_prompt?: string; // optional extra instructions for AI
};

const DATAFORSEO_LOGIN =
  process.env.NEXT_PUBLIC_API_USER || process.env.DATAFORSEO_LOGIN;
const DATAFORSEO_PASSWORD =
  process.env.NEXT_PUBLIC_API_PASSWORD || process.env.DATAFORSEO_PASSWORD;

if (!DATAFORSEO_LOGIN || !DATAFORSEO_PASSWORD) {
  console.warn("DATAFORSEO_LOGIN or DATAFORSEO_PASSWORD is missing");
}

function basicAuthHeader() {
  const cred = Buffer.from(
    `${DATAFORSEO_LOGIN}:${DATAFORSEO_PASSWORD}`,
  ).toString("base64");
  return `Basic ${cred}`;
}

// Helper to call DataForSEO POST endpoints (array payload)
async function dfseoPost(endpoint: string, bodyArray: any[]) {
  const res = await fetch(`https://api.dataforseo.com${endpoint}`, {
    method: "POST",
    headers: {
      Authorization: basicAuthHeader(),
      "Content-Type": "application/json",
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    },
    body: JSON.stringify(bodyArray),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(`DataForSEO error ${res.status}: ${JSON.stringify(data)}`);
  }
  return data;
}

export async function POST(req: Request) {
  try {
    const json: RequestBody = await req.json();

    if (!json.domain || !json.landingPageUrl) {
      return NextResponse.json(
        { error: "domain and landingPageUrl are required" },
        { status: 400 },
      );
    }

    // 1) Submit Instant Pages Task
    // See docs: https://docs.dataforseo.com/v3/on_page/instant_pages
    const instantPagesPayload = [
      {
        url: json.landingPageUrl,
        enable_javascript: true,
        // custom_js: "meta = {}; meta.url = document.URL; meta;" // Optional custom JS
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

    // instant_pages returns results immediately in the response
    const pageItem =
      task.result &&
      task.result[0] &&
      task.result[0].items &&
      task.result[0].items[0];

    // Construct result object matching frontend expectations
    const result: any = {
      onpage: task, // Keep task info for reference
      // Map instant_pages response to what frontend expects
      seo_data: pageItem
        ? {
            title: pageItem.meta?.title,
            description: pageItem.meta?.description,
            h1: pageItem.meta?.htags?.h1 ? pageItem.meta.htags.h1[0] : null,
            // page_timing.duration_time is usually in ms. Convert to seconds if needed or keep as is.
            // Frontend expects seconds likely, based on previous code `total_dom_duration / 1000`.
            // Let's assume duration_time is ms.
            load_time: pageItem.page_timing?.duration_time
              ? (pageItem.page_timing.duration_time / 1000).toFixed(2)
              : 0,
            score: pageItem.onpage_score,
            checks: pageItem.checks,
            // Enhanced metrics
            internal_links_count: pageItem.meta?.internal_links_count || 0,
            external_links_count: pageItem.meta?.external_links_count || 0,
            broken_resources: pageItem.broken_resources || false,
            broken_links: pageItem.broken_links || false,
            duplicate_title: pageItem.duplicate_title || false,
            duplicate_description: pageItem.duplicate_description || false,
            duplicate_content: pageItem.duplicate_content || false,
            size: pageItem.size || 0,
            cache_control: pageItem.cache_control || {},
          }
        : null,
    };

    // 2) If caller provided an existing SERP task_id, call ai_summary (Optional)
    if (json.serp_task_id) {
      const promptParts = [
        `Analyze the landing page: ${json.landingPageUrl}`,
        json.budget !== undefined
          ? `Budget for this page: ${json.budget}`
          : undefined,
        "Provide: 1) an estimated number of backlinks recommended to reach top organic visibility (brief justification), 2) other on-page and technical optimizations prioritized, and 3) quick action items.",
        json.extra_prompt,
      ].filter(Boolean);

      const aiPayload = [
        {
          task_id: json.serp_task_id,
          prompt: promptParts.join("\n\n"),
          include_links: true,
          fetch_content: true,
          support_extra: true,
        },
      ];

      const aiResponse = await dfseoPost("/v3/serp/ai_summary", aiPayload);
      result.ai_summary =
        aiResponse.tasks && aiResponse.tasks[0]
          ? aiResponse.tasks[0].result
          : aiResponse;
    }

    return NextResponse.json(result);
  } catch (err: any) {
    console.error("API Error:", err);
    return NextResponse.json(
      { error: err.message || String(err) },
      { status: 500 },
    );
  }
}
