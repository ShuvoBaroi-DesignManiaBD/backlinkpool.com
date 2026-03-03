'use server'

import { createClient } from "@supabase/supabase-js";
import { createClient as createServerClient } from "@/lib/supabase/server";

type PublisherFilter = {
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

export async function getPublishers(filters: PublisherFilter) {
  try {
    const {
      category_code = [13418],
      location_code = 2840,
      language_code = "en",
      first_date,
      second_date,
      topN = 100
    } = filters;

    // Use server-side env vars
    const login = process.env.NEXT_PUBLIC_API_USER;
    const password = process.env.NEXT_PUBLIC_API_PASSWORD;
    const API_BASE = ((process.env.NEXT_PUBLIC_API_BASE_URL || "https://api.dataforseo.com/v3/").replace(/\/+$/, "") + "/");

    if (!login || !password) {
      console.warn("Missing DataForSEO credentials in env; returning mock data for development.");
      return [
        { domain: "wikipedia.org", organic_etv: 1000000, spam_score: 0, rank: 1 },
        { domain: "youtube.com", organic_etv: 900000, spam_score: 1, rank: 2 },
        { domain: "facebook.com", organic_etv: 800000, spam_score: 2, rank: 3 },
        { domain: "amazon.com", organic_etv: 700000, spam_score: 0, rank: 4 },
        { domain: "twitter.com", organic_etv: 600000, spam_score: 5, rank: 5 }
      ];
    }

    const authHeader = "Basic " + Buffer.from(`${login}:${password}`).toString("base64");
    const categoryCodes = Array.isArray(category_code) ? category_code : [category_code];

    // --- Supabase Cache Check ---
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    
    if (supabaseUrl && supabaseKey && categoryCodes.length === 1) {
      try {
        const supabase = createClient(supabaseUrl, supabaseKey);
        const targetCategory = categoryCodes[0];
        
        const { data: cachedData, error: cacheError } = await supabase
          .from('domains')
          .select('domain, organic_etv, spam_score, rank')
          .eq('category_code', targetCategory)
          .order('organic_etv', { ascending: false })
          .limit(topN);

        if (!cacheError && cachedData && cachedData.length > 0) {
          return cachedData;
        }
      } catch (cacheErr) {
        console.error("Cache check failed:", cacheErr);
      }
    }

    // Build Domain Metrics payload
    const domainMetricsPayload = [
      {
        location_code,
        language_code,
        category_codes: categoryCodes,
        first_date,
        second_date,
        limit: Math.min(topN, 1000),
        order_by: ["organic_etv,desc"],
        include_subdomains: false
      }
    ];

    // 1) Domain Metrics By Categories
    const dmRes = await fetch(`${API_BASE}dataforseo_labs/google/domain_metrics_by_categories/live`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: authHeader
      },
      body: JSON.stringify(domainMetricsPayload)
    });

    if (!dmRes.ok) {
      console.error("Domain metrics request failed:", dmRes.status);
      return [];
    }

    const dmJson = await dmRes.json();
    const dmTasks = dmJson.tasks || [];
    if (!Array.isArray(dmTasks) || dmTasks.length === 0) return [];

    const dmTask = dmTasks[0];
    if (dmTask.status_code && dmTask.status_code !== 20000) return [];

    const dmResultItems = dmTask.result?.[0]?.items || dmTask.data?.result?.[0]?.items || [];
    if (!Array.isArray(dmResultItems) || dmResultItems.length === 0) return [];

    const domainsInfo = dmResultItems
      .map((item: any) => {
        const domainRaw = (item.main_domain || item.domain || item.target || "") as string;
        const domain = domainRaw.replace(/^www\./i, "");
        const organic_etv = (item.organic_etv ?? item.organic?.etv ?? null) as number | null;
        return domain ? { domain, organic_etv } : null;
      })
      .filter(Boolean) as { domain: string; organic_etv: number | null }[];

    if (domainsInfo.length === 0) return [];

    // Helper to batch arrays
    const batch = <T,>(arr: T[], size = 1000): T[][] => {
      const out: T[][] = [];
      for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
      return out;
    };

    const domainTargets = domainsInfo.map((d) => d.domain);
    const batches = batch(domainTargets, 1000);

    const spamResultsMap: Record<string, number | null> = {};
    const rankResultsMap: Record<string, number | null> = {};

    await Promise.all(
      batches.map(async (b) => {
        const payload = [{ targets: b }];
        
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

        if (spamRes.ok) {
          const json = await spamRes.json();
          const items = json.tasks?.[0]?.result?.[0]?.items || [];
          for (const it of items) {
            const t = (it.target || "").replace(/^www\./i, "");
            const score = it.spam_score ?? null;
            if (t) spamResultsMap[t] = score;
          }
        }

        if (rankRes.ok) {
          const json = await rankRes.json();
          const items = json.tasks?.[0]?.result?.[0]?.items || [];
          for (const it of items) {
            const t = (it.target || "").replace(/^www\./i, "");
            const rank = it.rank ?? null;
            if (t) rankResultsMap[t] = rank;
          }
        }
      })
    );

    const merged: DomainItem[] = domainsInfo.slice(0, topN).map((d) => ({
      domain: d.domain,
      organic_etv: d.organic_etv ?? null,
      spam_score: spamResultsMap[d.domain] ?? null,
      rank: rankResultsMap[d.domain] ?? null
    }));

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

      // Fire and forget
      supabase
        .from('domains')
        .upsert(rowsToUpsert, { onConflict: 'domain,category_code' })
        .then(({ error }) => {
          if (error) console.error("Cache upsert failed:", error);
        });
    }

    return merged;
  } catch (err: any) {
    console.error("getPublishers error:", err);
    return [];
  }
}
