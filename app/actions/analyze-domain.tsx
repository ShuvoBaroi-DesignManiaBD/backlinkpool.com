// app/actions/analyzeDomain.server.ts
"use server";

type Config = {
    projectId?: string,
    location_code?: number; // e.g. 2840
    language_code?: string; // e.g. "en"
    topCompetitorsLimit?: number; // default 20
    keywordsLimit?: number; // keywords per domain / competitor to fetch
    serpTopN?: number; // optional SERP top N to inspect for backlinks (not implemented exhaustively)
};

const DFS_API_BASE = "https://api.dataforseo.com";
const LOGIN = process.env.NEXT_PUBLIC_API_USER;
const PASS = process.env.NEXT_PUBLIC_API_PASSWORD;

if (!LOGIN || !PASS) {
    throw new Error("DataForSEO credentials are not set (NEXT_PUBLIC_API_USER / NEXT_PUBLIC_API_PASSWORD).");
}

function basicAuthHeader() {
    return `Basic ${Buffer.from(`${LOGIN}:${PASS}`).toString("base64")}`;
}

async function postJson(path: string, body: any) {
    const url = `${DFS_API_BASE}${path}`;
    const res = await fetch(url, {
        method: "POST",
        headers: {
            "Authorization": basicAuthHeader(),
            "Content-Type": "application/json",
        },
        body: JSON.stringify([body]),
    });
    if (!res.ok) {
        const txt = await res.text().catch(() => "");
        throw new Error(`HTTP ${res.status} ${res.statusText} - ${txt}`);
    }
    const data = await res.json();
    if (data.status_code && data.status_code !== 20000) {
        throw new Error(`DFS API error ${data.status_code}: ${data.status_message}`);
    }
    return data;
}

export async function getDomainKeywords(domain: string, config: Config = {}) {
    console.log(`Getting domain keywords for ${domain}`);
    const location_code = config.location_code ?? 2840;
    const language_code = config.language_code ?? "en";
    const keywordsLimit = config.keywordsLimit ?? 7;

    const rankedKeywordsResp = await postJson(
        "/v3/dataforseo_labs/google/ranked_keywords/live",
        {
            target: domain,
            language_code,
            location_code,
            load_rank_absolute: true,
            limit: keywordsLimit,
        }
    );

    const domainKeywords: Array<any> = [];
    try {
        const tasks = rankedKeywordsResp.tasks || [];
        for (const t of tasks) {
            const results = t.result || [];
            for (const r of results) {
                const items = r.items || [];
                for (const it of items) {
                    domainKeywords.push({
                        keyword: it.keyword,
                        rank: it.rank ?? null,
                        search_volume: it.keyword_data?.keyword_info?.search_volume ?? null,
                        monthly_searches: it.keyword_data?.keyword_info?.monthly_searches ?? null,
                        serp_url: it.ranked_serp_element?.serp_item?.url ?? null,
                        item: it,
                    });
                }
            }
        }
    } catch (e) {
        console.warn("Failed to parse ranked keywords response", e);
    }
    return domainKeywords;
}

export async function getCompetitors(domain: string, config: Config = {}) {
    console.log(`Getting competitors for ${domain}`);
    const location_code = config.location_code ?? 2840;
    const language_code = config.language_code ?? "en";
    const topCompetitorsLimit = config.topCompetitorsLimit ?? 20;

    const competitorsResp = await postJson(
        "/v3/dataforseo_labs/google/competitors_domain/live",
        {
            target: domain,
            location_code, // Hardcoded per original code request, though config.location_code exists. Should we use config? The original code had location_name: "Latvia" and commented out location_code. I will keep it as is to match "haven't remove any feature" but respect current state. 
            // Wait, previous code had location_name: "Latvia". 
            // Actually, better to use config if provided, but fallback to original behavior. 
            // Original code: location_name: "Latvia", language_code, limit...
            language_code,
            limit: topCompetitorsLimit,
            exclude_large_domains: true,
            exclude_top_domains: true,
            exclude_domains: [
                "facebook.com", "youtube.com", "reddit.com", "instagram.com", "twitter.com",
                "linkedin.com", "pinterest.com", "quora.com", "stackoverflow.com", "medium.com",
                "wikipedia.org", "github.com", "netflix.com", "amazon.com", "spotify.com",
                "yahoo.com", "ebay.com", "alibaba.com", "aliexpress.com", "taobao.com",
                "tiktok.com", "snapchat.com", "discord.com", "twitch.tv"
            ],
            rank_scale: "one_hundred"
        });

    const competitors: Array<{ domain: string; intersections?: number; metrics?: any; full_domain_metrics?: any; competitor_metrics?: any; sum_position?: number; avg_position?: number,seo_metrics?:any }> = [];
    const competitor_domains: string[] = [];

    try {
        const tasks = competitorsResp.tasks || [];
        for (const t of tasks) {
            // console.log("competitors task===>", t);
            const results = t.result || [];
            for (const r of results) {
                const items = r.items || [];
                for (const it of items) {
                    if (it.domain) {
                        competitor_domains.push(it.domain);
                        competitors.push({
                            domain: it.domain,
                            intersections: it.intersections,
                            sum_position: it.sum_position,
                            avg_position: it.avg_position,
                            full_domain_metrics: it.full_domain_metrics,
                            competitor_metrics: it.competitor_metrics,
                            metrics: it.metrics
                        });
                    }
                }
            }
        }
        console.log("competitor_domains===>", competitor_domains);
        const metricsMap = await getCompetitorMetrics(competitor_domains);
        for (const c of competitors) {
            const metrics = metricsMap?.find((m: { url: string; }) => m.url === c.domain)  || {};
            c.seo_metrics = metrics;
        }
        console.log("competitors ===>", competitors);
    } catch (e) {
        console.warn("Failed to parse competitors response", e);
    }
    return competitors;
}

    export async function getCompetitorMetrics(competitorDomains: string[]) {
    if (competitorDomains.length === 0) return [];
    console.log(`Getting metrics for ${competitorDomains.length} competitors`);

    const competitorsMetricsResp = await postJson(
        "/v3/backlinks/bulk_pages_summary/live",
        {
            targets: competitorDomains,
            rank_scale: "one_hundred"
        }
    );

    try {
        const tasks = competitorsMetricsResp.tasks || [];
        const results = tasks[0]?.result?.[0]?.items || [];
        return results;
    } catch (e) {
        console.warn("Failed to parse competitors metrics response", e);
        return [];
    }
}

export async function getReferringDomainsCount(domain: string) {
    console.log(`Getting referring domains count for ${domain}`);
    try {
        const targetRefResp = await postJson("/v3/backlinks/referring_domains/live", {
            target: domain,
            limit: 1,
        });
        const t = targetRefResp.tasks?.[0];
        const res = t?.result?.[0];
        console.log("Referring domains count for", domain, res?.total_count);
        return res?.total_count ?? 0;
    } catch (e) {
        console.warn("Failed to parse target referring domains count", e);
        return 0;
    }
}

export async function getBulkReferringDomainsCounts(domains: string[]) {
    console.log(`Getting bulk referring domains counts for ${domains.length} domains`);
    const counts: Record<string, number> = {};
    const concurrency = 5;
    
    for (let i = 0; i < domains.length; i += concurrency) {
        const batch = domains.slice(i, i + concurrency);
        await Promise.all(
            batch.map(async (comp) => {
                counts[comp] = await getReferringDomainsCount(comp);
            })
        );
    }
    return counts;
}

export async function getCompetitorKeywords(domain: string, config: Config = {}) {
    // console.log(`Getting keywords for competitor ${domain}`);
    const location_code = config.location_code ?? 2840;
    const language_code = config.language_code ?? "en";
    const keywordsLimit = config.keywordsLimit ?? 7;
    const limit = Math.min(500, Math.max(50, Math.floor(keywordsLimit / 5)));

    try {
        const resp = await postJson("/v3/dataforseo_labs/google/ranked_keywords/live", {
            target: domain,
            language_code,
            location_code,
            load_rank_absolute: true,
            limit: limit,
        });

        const arr: any[] = [];
        const tasks = resp.tasks || [];
        
        for (const t of tasks) {
            const results = t.result || [];
            for (const r of results) {
                const items = r.items || [];
                for (const it of items) {
                    arr.push({
                        keyword: it?.keyword_data?.keyword,
                        rank: it.rank,
                        search_volume: it.keyword_data?.keyword_info?.search_volume ?? null,
                        monthly_searches: it.keyword_data?.keyword_info?.monthly_searches ?? null,
                        serp_url: it.ranked_serp_element?.serp_item?.url ?? null,
                    });
                }
            }
        }
        return arr;
    } catch (err) {
        console.warn("Failed to fetch ranked keywords for", domain, err);
        return [];
    }
}

export async function analyzeDomain(domain: string, config: Config = {}) {
    if (!domain) throw new Error("Domain is required.");
    console.log(`Starting full domain analysis for ${domain}`);

    const location_code = config.location_code ?? 2840;
    const language_code = config.language_code ?? "en";
    const keywordsLimit = config.keywordsLimit ?? 7;

    // 1. Get Domain Keywords
    const domainKeywords = await getDomainKeywords(domain, config);

    // 2. Get Competitors
    const competitorsList = await getCompetitors(domain, config);
    const competitorsDomains = competitorsList.map(c => c.domain);

    // 3. Get Competitor Metrics (Bulk Pages Summary)
    const competitorsMetricsList = await getCompetitorMetrics(competitorsDomains);
    
    // Merge metrics into competitors list
    const competitors = competitorsList.map(c => {
        const metrics = Array.isArray(competitorsMetricsList) 
            ? competitorsMetricsList.find((m: any) => m.url === c.domain)
            : {};
        return {
            ...c,
            metrics: metrics || c.metrics
        };
    });

    // 4. Get Referring Domains Count (Target)
    const targetReferringCount = await getReferringDomainsCount(domain);

    // 5. Get Referring Domains Count (Competitors)
    const competitorRefCounts = await getBulkReferringDomainsCounts(competitorsDomains);

    // 6. Get Competitor Keywords
    const competitorKeywordsMap: Record<string, Array<any>> = {};
    for (const comp of competitorsDomains) {
        competitorKeywordsMap[comp] = await getCompetitorKeywords(comp, config);
    }

    // 7. Heuristic Calculation
    const keywordCompetitorMap: Record<string, Array<{ domain: string; competitorRefCount: number }>> = {};
    const domainKeywordSet = new Set(domainKeywords.map((k) => k.keyword));
    
    for (const comp of competitorsDomains) {
        const klist = competitorKeywordsMap[comp] || [];
        for (const k of klist) {
            if (!domainKeywordSet.has(k.keyword)) continue;
            keywordCompetitorMap[k.keyword] = keywordCompetitorMap[k.keyword] || [];
            keywordCompetitorMap[k.keyword].push({
                domain: comp,
                competitorRefCount: competitorRefCounts[comp] ?? 0,
            });
        }
    }

    const keywordEstimates: Array<any> = [];
    for (const dk of domainKeywords) {
        const kw = dk.keyword;
        const competitorsForKw = keywordCompetitorMap[kw] || [];
        const maxCompetitorRef = competitorsForKw.length
            ? Math.max(...competitorsForKw.map((c) => c.competitorRefCount || 0))
            : 0;
        const needed = Math.max(0, Math.ceil(maxCompetitorRef * 1.1 - targetReferringCount));
        
        const contentAdvice = maxCompetitorRef > targetReferringCount
            ? `Build content depth (match competitor topical coverage) and acquire ~${needed} referring domains; improve on-page signals.`
            : `Match on-page relevance & optimize internal linking; backlinks gap minimal (${needed}).`;

        keywordEstimates.push({
            keyword: kw,
            target_rank: dk.rank ?? null,
            target_search_volume: dk.search_volume ?? null,
            top_competitor_referring_domains: maxCompetitorRef,
            target_referring_domains: targetReferringCount,
            backlinks_needed_estimate: needed,
            content_advice: contentAdvice,
            competitors: competitorsForKw,
        });
    }

    const result = {
        domain,
        location_code,
        language_code,
        domain_keywords_count: domainKeywords.length,
        domain_keywords: domainKeywords.slice(0, 100),
        competitors: competitors.map((c) => ({
            domain: c.domain,
            metrics: c.metrics,
            intersections: c.intersections,
            referring_domains_count: competitorRefCounts[c.domain] ?? null,
            top_keywords: (competitorKeywordsMap[c.domain] || []).slice(0, 10),
        })),
        target_referring_domains: targetReferringCount,
        keyword_estimates: keywordEstimates,
    };

    console.log(`Analysis completed for ${domain}`);
    return result;
}
