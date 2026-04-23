"use server";

import { createClient } from "@/lib/supabase/server";
import { generateBacklinkPlan } from "./backlink-suggestions";
import { expectNoPendingImmediates } from "next/dist/server/node-environment-extensions/fast-set-immediate.external";

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;


export async function generateAndAddToCart(projectId: string, monthData: any) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) throw new Error("Unauthorized");

    // 1. Get project details and landing pages
    const { data: project } = await supabase
      .from("projects")
      .select("domain")
      .eq("id", projectId)
      .single();

    if (!project) throw new Error("Project not found");

    const { data: landingPages } = await supabase
      .from("project_landing_pages")
      .select("url")
      .eq("project_id", projectId);

    if (!landingPages || landingPages.length === 0) {
      throw new Error(
        "No landing pages found. Please add landing pages first.",
      );
    }

    // 2. Generate detailed plan for this month
    // monthData has { cost: number, links_count: number }
    const result = await generateBacklinkPlan({
      projectId: projectId,
      domain: project.domain,
      landings: landingPages.map((lp) => lp.url),
      months: 1,
      budgetTotal: monthData.cost,
      strategy: { type: "even" },
    });

    if (result.error) throw new Error(result.error);
    if (!result.monthly_plan || result.monthly_plan.length === 0)
      throw new Error("No suggestions generated");

    // 3. Extract recommended items
    const candidates = result.monthly_plan[0].landing_allocations.flatMap(
      (la) => la.recommended,
    );

    // 4. Select top items based on links_count
    // The generateBacklinkPlan already tries to fit budget, but let's limit by count if needed
    const selectedCandidates = candidates.slice(0, monthData.links_count);

    if (selectedCandidates.length === 0) {
      throw new Error("No suitable backlinks found within budget");
    }

    // 5. Add to cart
    // Get or create cart
    let { data: cart } = await supabase
      .from("carts")
      .select("id")
      .eq("user_id", user.id)
      .single();

    if (!cart) {
      const { data: newCart, error: createError } = await supabase
        .from("carts")
        .insert({ user_id: user.id })
        .select("id")
        .single();
      if (createError) throw new Error("Failed to create cart");
      cart = newCart;
    }

    // Prepare items
    const cartItems = selectedCandidates.map((c) => ({
      cart_id: cart.id,
      project_id: projectId,
      domain: c.domain_from,
      product_type: "link-insertion", // Assuming link insertion for now
      price: c.price || 0,
      is_pro: false,
    }));

    const { error: insertError } = await supabase
      .from("cart_items")
      .insert(cartItems);

    if (insertError)
      throw new Error("Failed to add items to cart: " + insertError.message);

    return { success: true, count: cartItems.length };
  } catch (error: any) {
    console.error("generateAndAddToCart error:", error);
    return { error: error.message };
  }
}

export async function generateLinkPlan(formOrObj: FormData | any) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      throw new Error("Unauthorized");
    }

    // Accept either FormData (from a <form action={generateLinkPlan}>) or an object
    const data =
      formOrObj instanceof FormData
        ? Object.fromEntries(formOrObj.entries())
        : formOrObj || {};
    console.log(data);

    const projectId = data.project_id;
    const domain = data.domain;
    const clientPrompt = data.client_prompt || "";

    if (!domain) throw new Error("domain is required");

    const budget = Number(data.budget || 0);
    const months = Number(data.months || 1);
    const costPerPost = Number(data.post_price || 6); // Use passed post_price or fallback to 6 EUR

    const da = data.DA || 0;
    const backlinksCount = data.backlinks || 0;
    const referringDomains = data.referring_domains || 0;
    const avgCompetitorBacklinks = data.competitors_average_backlinks || 0;
    const avgCompetitorDA = data.competitors_average_DA || 0;
    const avgCompetitorReferringDomains =
      data.competitors_average_referring_domains || 0;

    let selectedPublisher: any = null;
    let selectedPublishers: any[] = [];
    if (data.publishers) {
      console.log("data.publishers==>",data.publishers);
      try {
        const parsed =
          typeof data.publishers === "string"
            ? JSON.parse(data.publishers)
            : data.publishers;
        selectedPublishers = Array.isArray(parsed) ? parsed : [parsed];
        if (selectedPublishers.length === 1) {
          selectedPublisher = selectedPublishers[0]; // For fallback single publisher logic
        }
      } catch (e) {
        console.warn("Failed to parse publishers JSON", e);
      }
    } else if (data.publisher) {
      try {
        selectedPublisher =
          typeof data.publisher === "string"
            ? JSON.parse(data.publisher)
            : data.publisher;
        selectedPublishers = [selectedPublisher];
      } catch (e) {
        console.warn("Failed to parse publisher JSON", e);
      }
    }
    console.log("selectedPublishers:", selectedPublishers);

    const landingPagesRaw = data?.landing_pages;
    let landingPages: any[] = [];
    if (landingPagesRaw) {
      try {
        landingPages = JSON.parse(landingPagesRaw as string);
      } catch (e) {
        console.warn("Failed to parse landing_pages JSON", e);
      }
    }

    // Fallback for single landing page (backward compatibility or if only one passed)
    if (landingPages.length === 0 && data.landing_page_url) {
      landingPages.push({
        name: String(data.landing_page_name || "")
          .trim()
          .replace(/`/g, ""),
        url: String(data.landing_page_url).trim().replace(/`/g, ""),
        backlinks: Number(data.landing_page_backlinks || 0),
        spam_score: Number(data.landing_page_spam_score || 0),
        referring_domains: Number(data.landing_page_referring_domains || 0),
      });
    }

    if (!OPENROUTER_API_KEY) {
      console.warn(
        "OpenRouter API Key is missing. Please set OPENROUTER_API_KEY in your .env file.",
      );
      // You might want to throw an error or handle this gracefully in production
      throw new Error("OpenRouter API Key is missing");
    }

    const targetPageBlock =
      landingPages.length > 0
        ? `
      
      **Target Landing Pages (Selected):**
      ${landingPages
        .map(
          (lp, i) => `
      ${i + 1}. URL: ${lp.url}
         - Current Backlinks: ${lp.backlinks}
         - Backlinks Spam Score: ${lp.spam_score}
         - Referring Domains: ${lp.referring_domains}`,
        )
        .join("\n")}
      
      **Targeting Guidance:**
      - Distribute backlinks across these selected landing pages based on their needs (e.g., lower authority pages might need more boost).
      - Ensure a natural link profile by varying anchor text relevant to each page's content.
      `
        : "";

    const publishersBlock =
      selectedPublishers.length > 0
        ? `
      
      **Selected Publishers & Packages:**
      ${selectedPublishers
        .map(
          (pub, i) => `
      ${i + 1}. Publisher: ${pub.publisher_name || pub.name || pub.seller_name || "Unknown"}
         - Package: ${pub.selected_package?.tier_name || pub.selected_package?.name || "None (Standard Guest Post)"}
         - Included Guest Posts in Package: ${pub.selected_package?.guest_posts || (pub.selected_package ? 1 : 1)}
         - Post Price: ${pub.selected_package?.price || pub.post_price || costPerPost} EUR
         - Details: ${pub.selected_package?.features?.join(", ") || "N/A"}`,
        )
        .join("\n")}
      
      **Publisher Guidance:**
      - Incorporate the specific selected publishers into the strategy.
      - Calculate the budget utilization using the specific post prices of these publishers instead of a single average cost.
      - If no package is selected for a publisher, count it as 1 possible guest post.
      - If a package is selected, the number of guest posts provided by that publisher is determined by the package's included guest posts.
      `
        : "";

    // Optimized Prompt for AI
    const prompt = `
      You are an expert SEO Strategist. Create a detailed, actionable backlink building plan for the domain "${domain}".
      
      **Client Profile:**
      - Domain Authority (DA): ${da}
      - Existing Backlinks: ${backlinksCount}
      - Referring Domains: ${referringDomains}
      ${targetPageBlock}
      
      **Competitor Landscape (Average):**
      - DA: ${avgCompetitorDA}
      - Backlinks: ${avgCompetitorBacklinks}
      - Referring Domains: ${avgCompetitorReferringDomains}
      
      **Campaign Constraints:**
      - Total Budget: ${budget} EUR
      - Campaign Duration: ${months} months
      - Base Cost per guest post (fallback): ${publishersBlock}
      
      **Objectives:**
      1. Bridge the gap in Referring Domains and DA between the client and competitors.
      2. Maximize the number of high-quality links within the budget.
      3. Distribute the budget effectively over ${months} months.
      
      **Instructions:**
      - Calculate the maximum number of guest posts possible based on the budget and the prices/packages of selected publishers (or fallback cost). If specific publishers are selected, the total guest posts should align with the sum of guest posts from their selected packages (or 1 per publisher if no package).
      - Distribute these guest posts across the ${months} months.
      - Calculate the number of guest posts needed to achieve the "Domain Gap" across the ${months} months.
      - Calculate the number of guest posts you should add for each landing page in each month to achieve the "Domain Gap" based on each landing page backlinks, referring_domains, and spam_score from ${landingPagesRaw}.
      - Provide a strategy for each month (e.g., focus on guest posts, niche edits, diversity).
      - Analyze the "Domain Gap" and estimate how much this plan will close it.
      - Analyze what should be the DA of the target domains to achieve the "Domain Gap".
      - Analyze client prompt to understand the client's specific needs and goals: ${clientPrompt}
      
      **Output Format:**
      You MUST return ONLY a valid JSON object. Do not include markdown code blocks or any other text.
      The JSON structure must be exactly as follows:
      {
        "overview": {
          "total_links_possible": number,
          "total_cost": number,
          "domain_gap": number,
          "strategy_summary": "string (max 2 sentences)",
          "landing_pages": landingPages.map(lp => ({
            url: lp.url,
            name: lp.name || "",
          }))
        },
        "monthly_plan": [
          {
            "month": number,
            "links_count": number,
            "guest_posts_count": number,
            "post_per_landing_page": number,
            "links_per_landing_page": number,
            "cost": number,
            "focus_strategy": "string",
            "expected_outcome": "string"
          }
        ],
        "key_recommendations": ["string", "string", "string"]
      }
    `;

    const response = await fetch(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${OPENROUTER_API_KEY}`,
          "Content-Type": "application/json",
          "HTTP-Referer": "https://backlinkpool.com", // Optional, for OpenRouter rankings
          "X-Title": "BacklinkPool", // Optional
        },
        body: JSON.stringify({
          model: "google/gemini-2.0-flash-001",
          messages: [
            {
              role: "system",
              content:
                "You are a specialized SEO assistant that generates strict JSON responses.",
            },
            { role: "user", content: prompt },
          ],
          response_format: { type: "json_object" },
        }),
      },
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error("OpenRouter API Error:", errorText);
      throw new Error(`OpenRouter API error: ${response.statusText}`);
    }

    const jsonResponse = await response.json();
    let aiContent = jsonResponse.choices[0].message.content;
    console.log("Raw AI Response:", aiContent);

    // Clean up if the AI wrapped it in markdown code blocks despite instructions
    if (aiContent.startsWith("```json")) {
      aiContent = aiContent.replace(/^```json\s*/, "").replace(/\s*```$/, "");
    } else if (aiContent.startsWith("```")) {
      aiContent = aiContent.replace(/^```\s*/, "").replace(/\s*```$/, "");
    }

    let planData: any;
    try {
      planData = JSON.parse(aiContent);
      if (selectedPublishers && selectedPublishers.length > 0) {
        planData.publishers = selectedPublishers;
      }
    } catch (parseError) {
      console.error("JSON Parse Error:", parseError, "Content:", aiContent);
      throw new Error("Failed to parse AI response");
    }

    // If project_id is present, save to Supabase
    let savedPlanId = null;
    if (projectId) {
      const uuidRe =
        /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
      const landingPageIds: string[] = (() => {
        if (!landingPagesRaw) return [];
        if (Array.isArray(landingPagesRaw)) {
          return (landingPagesRaw as unknown[])
            .map((v) => (typeof v === "string" ? v : (v as any)?.id))
            .filter((v): v is string => typeof v === "string")
            .map((v) => v.trim())
            .filter((v) => uuidRe.test(v));
        }
        if (typeof landingPagesRaw !== "string") return [];
        try {
          const parsed = JSON.parse(landingPagesRaw);
          if (!Array.isArray(parsed)) return [];
          return (parsed as unknown[])
            .map((v) => (typeof v === "string" ? v : (v as any)?.id))
            .filter((v): v is string => typeof v === "string")
            .map((v) => v.trim())
            .filter((v) => uuidRe.test(v));
        } catch {
          return [];
        }
      })();

      const { data: existingPlans, error: existingError } = await supabase
        .from("backlink_plans")
        .select("id, landing_pages")
        .eq("project_id", projectId)
        .eq("user_id", user.id)
        .limit(1);

      const existingPlan = existingPlans?.[0] ?? null;
      const planId = existingPlan?.id || null;

      if (existingError) {
        console.error(
          existingError?.message ||
            "Unknown error while fetching existing plan:",
          existingError,
        );
        throw new Error(
          existingError?.message || "Failed to fetch existing plan",
        );
      }

      const existingLandingPages = Array.isArray(existingPlan?.landing_pages)
        ? (existingPlan?.landing_pages as unknown[])
            .filter((v): v is string => typeof v === "string")
            .map((v) => v.trim())
            .filter((v) => uuidRe.test(v))
        : [];
      const mergedLandingPages = Array.from(new Set([...landingPageIds]));

      console.log("Landing page IDs", landingPageIds, selectedPublisher);

      console.log(
        "existing plan & Merged Landing Pages:",
        existingPlan,
        existingPlan?.id,
        mergedLandingPages,
      );

      const { data: insertedPlan, error: dbError } = planId
        ? await supabase
            .from("backlink_plans")
            .update({
              budget: budget,
              months: months,
              cost_per_post: costPerPost,
              plan_data: planData,
              landing_pages: landingPageIds,
              user_prompt: clientPrompt,
              publisher:
                selectedPublisher?.publisher_id ||
                selectedPublisher?.id ||
                null,
              publishers:
                selectedPublishers.length > 1
                  ? selectedPublishers
                  : selectedPublishers.length === 1
                    ? selectedPublishers[0]
                    : null,
            })
            .eq("id", planId)
            .select("id")
        : await supabase
            .from("backlink_plans")
            .insert({
              project_id: projectId,
              user_id: user.id,
              domain: domain,
              budget: budget,
              months: months,
              cost_per_post: costPerPost,
              plan_data: planData,
              landing_pages: landingPageIds,
              user_prompt: clientPrompt,
              publisher:
                selectedPublisher?.publisher_id ||
                selectedPublisher?.id ||
                null,
              publishers:
                selectedPublishers.length > 1
                  ? selectedPublishers
                  : selectedPublishers.length === 1
                    ? selectedPublishers[0]
                    : null,
            })
            .select("id");
      console.log("Inserted Plan:", insertedPlan);

      if (dbError) {
        console.error("Database Save Error:", dbError?.message || dbError);
        // We don't throw here to at least return the plan to the user,
        // but we log it. Or strictly throw if saving is mandatory.
        // Let's throw to alert the user.
        throw new Error(
          "Failed to save plan to database: " +
            (dbError?.message || String(dbError)),
        );
      } else if (Array.isArray(insertedPlan) && (insertedPlan as any)[0]?.id) {
        savedPlanId = insertedPlan[0].id;
      } else if (existingPlan?.id) {
        savedPlanId = existingPlan.id;
      }
    } else {
      console.warn("No project_id provided, plan not saved to DB.");
    }

    return {
      success: true,
      plan: planData,
      planId: savedPlanId,
    };
  } catch (e: any) {
    console.error("generateLinkPlan top-level error:", e);
    return { error: e.message || "Unknown error occurred" };
  }
}

export async function getBacklinkPlanPages({
  projectId,
  user,
  landingPageIds,
}: {
  projectId: string;
  user: any;
  landingPageIds?: string[];
}) {
  try {
    const supabase = await createClient();
    const { data: landingPages, error: lpError } = await supabase
      .from("backlink_plans")
      .select("*")
      .eq("project_id", projectId)
      .eq("user_id", user.id);

    return landingPages || [];
    // .in('id', landingPageIds);
  } catch (lpErr) {
    console.error(
      "Landing Page fetch error:",
      (lpErr as any)?.message || lpErr,
    );
    throw new Error(
      "Failed to fetch landing pages: " + (lpErr as any)?.message ||
        String(lpErr),
    );
  }
}

export async function getBacklinkPlan({
  planId,
}: {
  planId: string;
}) {
  try {
    const supabase = await createClient();
    const { data: plan, error: planError } = await supabase
      .from("backlink_plans")
      .select("*")
      .eq("id", planId)
      .single();

    return plan || {};
  } catch (planErr) {
    console.error(
      "Plan fetch error:",
      (planErr as any)?.message || planErr,
    );
    throw new Error(
      "Failed to fetch plan: " + (planErr as any)?.message ||
        String(planErr),
    );
  }
}
