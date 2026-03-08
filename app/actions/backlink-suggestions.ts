'use server';

import { createClient } from "@/lib/supabase/server";

const DATAFORSEO_API_BASE = 'https://api.dataforseo.com/v3';
const DF_USERNAME = process.env.NEXT_PUBLIC_API_USER || process.env.NEXT_PUBLIC_API_USER;
const DF_PASSWORD = process.env.NEXT_PUBLIC_API_PASSWORD || process.env.NEXT_PUBLIC_API_PASSWORD;
const DEFAULT_PRICE = Number(process.env.DEFAULT_PUBLISHER_PRICE || 60);

interface BacklinkPlanInput {
  projectId: string;
  domain: string;
  landings: string[];
  months: number;
  budgetTotal: number;
  strategy?: { type: 'even' | 'weighted', weights?: Record<string, number> };
  filters?: { minDofollow?: boolean, maxPrice?: number };
}

interface Candidate {
  url_from: string;
  domain_from: string;
  domain_from_rank: number;
  dofollow: boolean;
  anchor: string;
  placement: string;
  price?: number;
  score?: number;
  topical?: number;
  auth?: number;
  scorePerEuro?: number;
}

interface MonthlyAllocation {
  landing_url: string;
  allocated: number;
  budget_spent_estimate: number;
  recommended: Candidate[];
  optional: Candidate[];
}

interface MonthlyPlan {
  month: number;
  monthly_budget: number;
  landing_allocations: MonthlyAllocation[];
}

interface PlanSummary {
  estimated_total_cost: number;
  budget_total: number;
  budget_remaining: number;
}

export interface BacklinkPlanResult {
  project_id: string;
  monthly_plan: MonthlyPlan[];
  summary: PlanSummary;
  error?: string;
}

function basicAuthHeader() {
  if (!DF_USERNAME || !DF_PASSWORD) return '';
  const token = Buffer.from(`${DF_USERNAME}:${DF_PASSWORD}`).toString('base64');
  return `Basic ${token}`;
}

function hostnameOf(urlStr: string) {
  try {
    return new URL(urlStr).hostname.replace(/^www\./, '');
  } catch (e) {
    return null;
  }
}

function extractTokensFromUrl(urlStr: string) {
  try {
    const u = new URL(urlStr);
    const parts = (u.pathname + ' ' + u.hostname).toLowerCase().split(/[\/\-\_\?\=\.\#\&]+/).filter(Boolean);
    // remove common short words
    return parts.filter(p => p.length > 2 && !['www','com','net','org','html','php'].includes(p));
  } catch (e) {
    return [];
  }
}

function topicalRelevance(landingUrl: string, candidateUrl: string) {
  const a = new Set(extractTokensFromUrl(landingUrl));
  const b = new Set(extractTokensFromUrl(candidateUrl));
  if (a.size === 0 || b.size === 0) return 0;
  let inter = 0;
  for (const t of a) if (b.has(t)) inter++;
  return inter / Math.max(a.size, b.size);
}

function scoreCandidate(candidate: Candidate, landingUrl: string, maxPrice: number) {
  // authority normalized (domain_from_rank is often 0..100)
  const auth = Math.min((candidate.domain_from_rank || 0) / 100, 1);
  const topical = topicalRelevance(landingUrl, candidate.url_from || candidate.domain_from || '');
  const price = (candidate.price != null) ? candidate.price : DEFAULT_PRICE;
  const costNorm = Math.min(price / (maxPrice || 200), 1);
  const dofollowBonus = candidate.dofollow ? 0.06 : 0;
  const placementBonus = (candidate.placement === 'in_content') ? 0.1 : 0;

  // weights (tweakable)
  const w_rel = 0.35, w_auth = 0.25, w_place = 0.15, w_dofollow = 0.10, w_cost = 0.1;
  const raw = (w_rel * topical) + (w_auth * auth) + (w_place * placementBonus) + (w_dofollow * dofollowBonus) - (w_cost * costNorm);
  // map to 0..1
  const score = Math.max(0, Math.min(1, raw));
  return { score, price, topical, auth };
}

async function fetchBacklinksForTarget(targetUrl: string, limit = 100): Promise<Candidate[]> {
  if (!basicAuthHeader()) {
    console.warn("Missing DataForSEO credentials. Returning mocks.");
    return [
        { url_from: 'https://example-news.com/article', domain_from: 'example-news.com', domain_from_rank: 55, dofollow: true, anchor: 'link', placement: 'in_content' },
        { url_from: 'https://blog.tech-stuff.com/post/1', domain_from: 'blog.tech-stuff.com', domain_from_rank: 30, dofollow: true, anchor: 'click here', placement: 'in_content' },
        { url_from: 'https://forums.discussion.net/t/123', domain_from: 'forums.discussion.net', domain_from_rank: 20, dofollow: false, anchor: 'source', placement: 'footer' }
    ];
  }

  const endpoint = `${DATAFORSEO_API_BASE}/backlinks/backlinks/live`;
  const body = [
    {
      target: targetUrl,
      limit,
      mode: "one_per_domain",
      filters: []
    }
  ];

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': basicAuthHeader()
      },
      body: JSON.stringify(body)
    });

    if (!res.ok) {
      const text = await res.text();
      console.error(`DataForSEO backlinks API error: ${res.status} ${text}`);
      return [];
    }

    const json = await res.json();
    const rows = (json.tasks && json.tasks[0] && json.tasks[0].result && json.tasks[0].result[0] && json.tasks[0].result[0].items) ? json.tasks[0].result[0].items : [];
    
    return rows.map((r: any) => ({
      url_from: r.url_from,
      domain_from: r.domain_from,
      domain_from_rank: r.domain_from_rank || r.page_from_rank || 0,
      dofollow: r.dofollow,
      anchor: r.anchor,
      placement: r.placement || 'in_content'
    }));
  } catch (e) {
    console.error("Fetch backlinks error", e);
    return [];
  }
}

function selectWithinBudget(scoredCandidates: Candidate[], allocatedAmount: number, opts = { minPerItem: 10 }) {
  // Add price if missing
  const candidates = scoredCandidates.map(c => ({
    ...c,
    price: c.price || DEFAULT_PRICE,
    scorePerEuro: ((c.score || 0) / (c.price || DEFAULT_PRICE))
  })).sort((a, b) => (b.scorePerEuro || 0) - (a.scorePerEuro || 0));

  const recommended: Candidate[] = [];
  const optional: Candidate[] = [];
  let remain = allocatedAmount;

  for (const c of candidates) {
    if ((c.price || DEFAULT_PRICE) <= remain && (c.price || DEFAULT_PRICE) >= opts.minPerItem) {
      recommended.push(c);
      remain -= (c.price || DEFAULT_PRICE);
    } else {
      optional.push(c);
    }
  }

  return { recommended, optional, spent: allocatedAmount - remain, remaining: remain };
}

export async function generateBacklinkPlan(input: BacklinkPlanInput): Promise<BacklinkPlanResult> {
  const {
    projectId,
    domain,
    landings = [],
    months = 1,
    strategy = { type: 'even' },
    budgetTotal = 0,
    filters = {}
  } = input;

  if (!projectId || !domain || landings.length === 0) {
    return { project_id: projectId, monthly_plan: [], summary: { estimated_total_cost: 0, budget_total: 0, budget_remaining: 0 }, error: 'Missing required fields' };
  }

  try {
    const periodMonths = Math.max(1, months);
    const monthlyBudget = budgetTotal > 0 ? budgetTotal / periodMonths : 0;

    // compute per-landing allocations
    let landingWeights: Record<string, number> = {};
    if (strategy.type === 'weighted' && strategy.weights) {
      landingWeights = strategy.weights;
    } else {
      // even weights
      const w = 1 / landings.length;
      for (const l of landings) landingWeights[l] = w;
    }

    // Try to get publisher catalog from DB to match prices
    const supabase = await createClient();
    // Fetch all publishers that have pricing tiers
    // Ideally we would filter by domain match, but we don't have domains easily indexable in publishers table yet.
    // For now, we will fetch a batch and try to match in memory or just use mock prices if no match.
    const { data: dbPublishers } = await supabase.from('publishers').select('profile_url, pricing_tiers').not('profile_url', 'is', null);
    
    // Create a map of domain -> min_price
    const priceMap = new Map<string, number>();
    if (dbPublishers) {
        for (const p of dbPublishers) {
            if (p.profile_url) {
                const h = hostnameOf(p.profile_url);
                if (h && Array.isArray(p.pricing_tiers) && p.pricing_tiers.length > 0) {
                     // assume first tier is cheapest or relevant
                     const price = Number(p.pricing_tiers[0]?.price || p.pricing_tiers[0]?.amount || 0);
                     if (price > 0) priceMap.set(h, price);
                }
            }
        }
    }

    const monthlyPlan: MonthlyPlan[] = [];

    for (let m = 1; m <= periodMonths; m++) {
      const monthObj: MonthlyPlan = { month: m, monthly_budget: monthlyBudget, landing_allocations: [] };

      for (const lp of landings) {
        const allocated = monthlyBudget * (landingWeights[lp] || (1 / landings.length));
        
        // Discover candidate publishers
        const candidatesRaw = await fetchBacklinksForTarget(lp, 100);

        // Map candidates to include price
        const candidatesWithPrice = candidatesRaw.map(c => {
          let price = DEFAULT_PRICE;
          if (c.domain_from && priceMap.has(c.domain_from)) {
              price = priceMap.get(c.domain_from)!;
          }
          
          return {
            ...c,
            price
          };
        });

        // Score each candidate
        const scored = candidatesWithPrice.map(c => {
          const sc = scoreCandidate(c, lp, filters.max_price || 200);
          return { ...c, ...sc };
        });

        // Select within allocated budget
        const selection = selectWithinBudget(scored, allocated, { minPerItem: 10 });

        monthObj.landing_allocations.push({
          landing_url: lp,
          allocated: Math.round(allocated * 100) / 100,
          budget_spent_estimate: Math.round(selection.spent * 100) / 100,
          recommended: selection.recommended,
          optional: selection.optional.slice(0, 10)
        });
      }

      monthlyPlan.push(monthObj);
    }

    // Estimate total
    const estimatedTotal = monthlyPlan.reduce((sum, month) => {
      return sum + month.landing_allocations.reduce((s2, la) => s2 + (la.budget_spent_estimate || 0), 0);
    }, 0);

    return {
      project_id: projectId,
      monthly_plan: monthlyPlan,
      summary: {
        estimated_total_cost: Math.round(estimatedTotal * 100) / 100,
        budget_total: budgetTotal,
        budget_remaining: Math.round((budgetTotal - estimatedTotal) * 100) / 100
      }
    };

  } catch (e: any) {
    console.error('suggest_backlinks error', e);
    return { project_id: projectId, monthly_plan: [], summary: { estimated_total_cost: 0, budget_total: 0, budget_remaining: 0 }, error: e.message || 'Internal error' };
  }
}
