// app/api/top-domains/route.ts
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

type ReqBody = {
  category_code?: number | number[];
  location_code?: number;
  language_code?: string;
  first_date?: string;
  second_date?: string;
  topN?: number;
};

type DomainItem = {
  domain: string;
  organic_etv: number | null;
  spam_score: number | null;
  rank: number | null;
};

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as ReqBody;

    const {
      category_code = [13418],
      location_code = 2840,
      language_code = "en",
      first_date,
      second_date,
      topN = 100
    } = body || {};

    if (!category_code) {
      return NextResponse.json({ error: "Missing required parameter: category_code" }, { status: 400 });
    }
    // Dates are not required for domain_metrics_by_categories/live
    // if (!first_date || !second_date) {
    //   return NextResponse.json({ error: "Missing required parameters: first_date and second_date" }, { status: 400 });
    // }

    // Use server-side env vars (do NOT expose credentials as NEXT_PUBLIC_*)
    const login = process.env.NEXT_PUBLIC_API_USER;
    const password = process.env.NEXT_PUBLIC_API_PASSWORD;
    const API_BASE = ((process.env.NEXT_PUBLIC_API_BASE_URL || "https://api.dataforseo.com/v3/").replace(/\/+$/, "") + "/");

    if (!login || !password) {
      console.warn("Missing DataForSEO credentials in env; returning mock data for development.");
      const mockDomains: DomainItem[] = [
        { domain: "wikipedia.org", organic_etv: 1000000, spam_score: 0, rank: 1 },
        { domain: "youtube.com", organic_etv: 900000, spam_score: 1, rank: 2 },
        { domain: "facebook.com", organic_etv: 800000, spam_score: 2, rank: 3 },
        { domain: "amazon.com", organic_etv: 700000, spam_score: 0, rank: 4 },
        { domain: "twitter.com", organic_etv: 600000, spam_score: 5, rank: 5 }
      ];
      return NextResponse.json({ domains: mockDomains });
    }

    const authHeader = "Basic " + Buffer.from(`${login}:${password}`).toString("base64");

    // normalize category codes
    const categoryCodes = Array.isArray(category_code) ? category_code : [category_code];

    // --- Supabase Cache Check ---
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    // Prefer service role key for security, fallback to anon key if service key is missing
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    
    // Only attempt cache if we have credentials and a single category (simplifies caching logic)
    if (supabaseUrl && supabaseKey && categoryCodes.length === 1) {
      try {
        const supabase = createClient(supabaseUrl, supabaseKey);
        const targetCategory = categoryCodes[0];
        
        console.log(`Checking cache for category ${targetCategory}...`);
        const { data: cachedData, error: cacheError } = await supabase
          .from('domains')
          .select('domain, organic_etv, spam_score, rank, post_price')
          .eq('category_code', targetCategory)
          .order('organic_etv', { ascending: false })
          .limit(topN);

        if (!cacheError && cachedData && cachedData.length > 0) {
          console.log(`Returning ${cachedData.length} domains from cache.`);
          return NextResponse.json({ domains: cachedData });
        }
      } catch (cacheErr) {
        console.error("Cache check failed:", cacheErr);
      }
    }
    // ---------------------------

    // Build Domain Metrics payload
    const domainMetricsPayload = [
      {
        location_code,
        language_code,
        category_codes: categoryCodes,
        limit: Math.min(topN, 1000),
        first_date,
        second_date,
        // IMPORTANT: order_by entries must be strings "field,direction"
        order_by: ["organic_etv,desc"],
        include_subdomains: false,
        rank_scale: "one_hundred"
      }
    ];

    // 1) Domain Metrics By Categories
    console.log("Fetching domain metrics...");
    const dmRes = await fetch(`${API_BASE}dataforseo_labs/google/domain_metrics_by_categories/live`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: authHeader
      },
      body: JSON.stringify(domainMetricsPayload)
    });
    
    if (!dmRes.ok) {
      const txt = await dmRes.text();
      console.error("Domain metrics request failed (http):", dmRes.status, txt);
      // fallback to mock data
      const mockDomains: DomainItem[] = [
        { domain: "wikipedia.org", organic_etv: 1000000, spam_score: 0, rank: 1 },
        { domain: "youtube.com", organic_etv: 900000, spam_score: 1, rank: 2 },
        { domain: "facebook.com", organic_etv: 800000, spam_score: 2, rank: 3 }
      ];
      return NextResponse.json({ domains: mockDomains });
    }

    const dmJson = await dmRes.json();
    const dmTasks = dmJson.tasks || [];
    if (!Array.isArray(dmTasks) || dmTasks.length === 0) {
      console.log("No tasks in domain metrics response");
      return NextResponse.json({ domains: [] });
    }

    const dmTask = dmTasks[0];
    // handle task-level error
    if (dmTask.status_code && dmTask.status_code !== 20000) {
      console.error("Domain metrics task error:", dmTask.status_code, dmTask.status_message || "");
      return NextResponse.json({ error: dmTask.status_message || "Domain metrics task error", domains: [] }, { status: 400 });
    }

    // domain metrics items are typically in result[0].items
    const dmResultItems = dmTask.result?.[0]?.items || dmTask.data?.result?.[0]?.items || [];
    if (!Array.isArray(dmResultItems) || dmResultItems.length === 0) {
      console.log("No items in domain metrics result");
      return NextResponse.json({ domains: [] });
    }

    const domainsInfo = dmResultItems
      .map((item: any) => {
        const domainRaw = (item.main_domain || item.domain || item.target || "") as string;
        const domain = domainRaw.replace(/^www\./i, "");
        // organic_etv exists as item.organic_etv or item.organic?.etv
        const organic_etv = (item.organic_etv ?? item.organic?.etv ?? null) as number | null;
        return domain ? { domain, organic_etv } : null;
      })
      .filter(Boolean) as { domain: string; organic_etv: number | null }[];

    if (domainsInfo.length === 0) {
      console.log("No valid domains found after filtering");
      return NextResponse.json({ domains: [] });
    }

    // Helper to batch arrays
    const batch = <T,>(arr: T[], size = 1000): T[][] => {
      const out: T[][] = [];
      for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
      return out;
    };

    const domainTargets = domainsInfo.map((d) => d.domain);
    console.log(`Processing ${domainTargets.length} ${domainTargets.join(", ")} domains for spam/rank metrics...`);
    const batches = batch(domainTargets, 1000);

    // 2 & 3) Fetch Bulk Spam Score and Bulk Ranks in parallel
    const spamResultsMap: Record<string, number | null> = {};
    const rankResultsMap: Record<string, number | null> = {};

    await Promise.all(
      batches.map(async (b) => {
        const payload = [{ targets: b, rank_scale: "one_hundred" }];
        console.log(`Fetching spam/rank for batch of ${b.length} domains...`);
        // console.log("payload size:", payload.length);
        

        // Parallel fetch for this batch
        const [spamRes, rankRes] = await Promise.all([
          fetch(`${API_BASE}backlinks/bulk_spam_score/live`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: authHeader
            },
            body: JSON.stringify(payload)
          }),
          fetch(`${API_BASE}backlinks/bulk_ranks/live`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: authHeader
            },
            body: JSON.stringify(payload)
          })
        ]);

        // Process Spam Score
        if (spamRes.ok) {
          const json = await spamRes.json();
          console.log('Bulk spam score response:', json);
          
          const items = json.tasks?.[0]?.result?.[0]?.items || [];
          console.log(`Spam score items found: ${items.length}`);
          for (const it of items) {
            // Note: dataforseo response might use 'target' which matches input
            const t = (it.target || "").replace(/^www\./i, "");
            // Some endpoints return 'spam_score' directly, others nested
            const score = it.spam_score ?? null;
            if (t) spamResultsMap[t] = score;
          }
        } else {
          const txt = await spamRes.text();
          console.error("Bulk spam score failed:", spamRes.status, txt);
        }

        // Process Bulk Ranks
        if (rankRes.ok) {
          const json = await rankRes.json();
          const items = json.tasks?.[0]?.result?.[0]?.items || [];
          console.log(`Rank items found: ${items.length}`);
          for (const it of items) {
            const t = (it.target || "").replace(/^www\./i, "");
            // rank field check
            const rank = it.rank ?? null;
            if (t) rankResultsMap[t] = rank;
          }
        } else {
           const txt = await rankRes.text();
           console.error("Bulk ranks failed:", rankRes.status, txt);
        }
      })
    );

    // 4) Merge results
    const merged: DomainItem[] = domainsInfo.slice(0, topN).map((d) => {
        // debug specific domain if needed
        // console.log(`Merging ${d.domain}: spam=${spamResultsMap[d.domain]}, rank=${rankResultsMap[d.domain]}`);
        return {
            domain: d.domain,
            organic_etv: d.organic_etv ?? null,
            spam_score: spamResultsMap[d.domain] ?? null,
            rank: rankResultsMap[d.domain] ?? null
        };
    });

    console.log("Returning merged results:", merged.length);

    // --- Save to Supabase Cache ---
    if (supabaseUrl && supabaseKey && merged.length > 0 && categoryCodes.length === 1) {
      const targetCategory = categoryCodes[0];
      const supabase = createClient(supabaseUrl, supabaseKey);
      
      const rowsToUpsert = merged.map(d => ({
        domain: d.domain,
        category_code: targetCategory,
        organic_etv: d.organic_etv,
        spam_score: d.spam_score,
        rank: d.rank,
        updated_at: new Date().toISOString()
      }));

      // Fire and forget caching to avoid slowing down response significantly
      // Or await if we want to ensure it saves. Awaiting is safer for now.
      console.log(`Caching ${rowsToUpsert.length} domains...`);
      supabase
        .from('domains')
        .upsert(rowsToUpsert, { onConflict: 'domain,category_code' })
        .then(({ error }) => {
          if (error) console.error("Cache upsert failed:", error);
          else console.log("Cache update successful.");
        });
    }
    // ------------------------------

    return NextResponse.json({ domains: merged });
  } catch (err: any) {
    console.error("top-domains error:", err);
    return NextResponse.json({ error: String(err?.message ?? err) }, { status: 500 });
  }
}
