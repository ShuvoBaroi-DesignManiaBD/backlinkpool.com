I’ll provide a Next.js API route (prototype) that accepts a project + landing pages and returns a monthly backlink suggestion plan. This is a working starter you can extend to call your publisher catalog, improve topical relevance (embeddings), and integrate the DataForSEO MCP server for richer AI logic.

Notes about sources and guidance
- This example uses DataForSEO Backlinks API calls as the main data source (see: https://dataforseo.com/blog/backlinks-api-now-in-dataforseo).
- For production AI-assisted ranking / contextual analysis, use DataForSEO MCP server (Model Context Protocol) to let your LLM get and reason over DataForSEO endpoints: https://dataforseo.com/blog/dataforseo-mcp-server-bridging-the-gap-between-ai-models-and-seo-data.
- You can combine the prompts from the DataForSEO prompt guide to enrich ranking explanations: https://dataforseo.com/help-center/prompts-for-dataforseo-apis-in-ai-agents.

Environment variables required
- DATAFORSEO_USERNAME — DataForSEO API username
- DATAFORSEO_PASSWORD — DataForSEO API password
- DEFAULT_PUBLISHER_PRICE — default price per publisher if you don’t have a catalog (e.g., 60)

File: pages/api/suggest_backlinks.js

```javascript
// language: javascript
/**
 * Next.js API route (pages/api/suggest_backlinks.js)
 *
 * POST body example:
 * {
 *   "project_id":"proj_123",
 *   "domain":"example.com",
 *   "landings":[
 *     "https://example.com/landing1",
 *     "https://example.com/landing2"
 *   ],
 *   "months":5,
 *   "strategy": { "type":"weighted", "weights": {"https://example.com/landing1":0.6, "https://example.com/landing2":0.4} },
 *   "budget_total": 1000,
 *   "filters": { "min_dofollow": true, "max_price": 200 }
 * }
 *
 * Notes:
 * - This is a prototype. Replace the simple relevance heuristics with embeddings or an LLM using the DataForSEO MCP server for better topical relevance.
 * - Replace mock publisher price logic with your publisher catalog that contains real prices.
 */

import fetch from 'node-fetch';
import { URL } from 'url';

const DATAFORSEO_API_BASE = 'https://api.dataforseo.com/v3/backlinks';
const DF_USERNAME = process.env.DATAFORSEO_USERNAME;
const DF_PASSWORD = process.env.DATAFORSEO_PASSWORD;
const DEFAULT_PRICE = Number(process.env.DEFAULT_PUBLISHER_PRICE || 60);

function basicAuthHeader() {
  const token = Buffer.from(`${DF_USERNAME}:${DF_PASSWORD}`).toString('base64');
  return `Basic ${token}`;
}

function hostnameOf(urlStr) {
  try {
    return new URL(urlStr).hostname.replace(/^www\./, '');
  } catch (e) {
    return null;
  }
}

function extractTokensFromUrl(urlStr) {
  try {
    const u = new URL(urlStr);
    const parts = (u.pathname + ' ' + u.hostname).toLowerCase().split(/[\/\-\_\?\=\.\#\&]+/).filter(Boolean);
    // remove common short words
    return parts.filter(p => p.length > 2 && !['www','com','net','org','html','php'].includes(p));
  } catch (e) {
    return [];
  }
}

/**
 * Simple relevance heuristic: overlap between tokens in landing URL and candidate URL
 * Returns 0..1
 */
function topicalRelevance(landingUrl, candidateUrl) {
  const a = new Set(extractTokensFromUrl(landingUrl));
  const b = new Set(extractTokensFromUrl(candidateUrl));
  if (a.size === 0 || b.size === 0) return 0;
  let inter = 0;
  for (const t of a) if (b.has(t)) inter++;
  return inter / Math.max(a.size, b.size}

/**
 * Score candidate based on simple formula
 */
function scoreCandidate(candidate, landingUrl, maxPrice) {
  // authority normalized (domain_from_rank is often 0..100)
  const auth = Math.min((candidate.domain_from_rank || 0) / 100, 1);
  const topical = topicalRelevance(landingUrl, candidate.url_from || candidate.domain_from || '');
  const price = (candidate.price != null) ? candidate.price : DEFAULT_PRICE;
  const costNorm = Math.min(price / (maxPrice || 200 1);
  const dofollowBonus = candidate.dofollow ? 0.06 : 0;
  const placementBonus = (candidate.placement === 'in_content') ? 0.1 : 0;

  // weights (tweakable)
  const w_rel = 0.35, w_auth = 0.25, w_place = 0.15, w_dofollow = 0.10, w_cost = 0.1;
  const raw = (w_rel*topical) + (w_auth*auth) + (w_place*placementBonus) + (w_dofollow*dofollowBonus) - (w_cost * costNorm);
  // map to 0..1
  const score = Math.max(0, Math.min(1, raw));
  return { score, price, topical, auth };
}

/**
 * Call DataForSEO Backlinks API 'backlinks' endpoint to discover inbound links for a target URL.
 * This returns existing backlinks to the landing page (useful source of candidate publishers).
 */
async function fetchBacklinksForTarget(targetUrl, limit = 100) {
  const endpoint = `${DATAFORSEO_API_BASE}/backlinks/live`;
  const body = [
    {
      target: targetUrl,
      limit,
      mode: "one_per_domain",
      filters: []
    }
  ];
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
    throw new Error(`DataForSEO backlinks API error: ${res.status} ${text}`);
  }
  const json = await res.json();
  // DataForSEO returns task rows. For simplicity, map expected structure; adapt to actual response format.
  const rows = (json[0] && json[0].tasks && json[0].tasks[0] && json[0].tasks[0].result) ? json[0].tasks[0].result.data : [];
  return rows.map(r => ({
    url_from: r.url_from,
    domain_from: r.domain_from,
    domain_from_rank: r.domain_from_rank || r.page_from_rank || 0,
    dofollow: r.dofollow,
    anchor: r.anchor,
    placement: r.placement || 'in_content'
  }));
}

/**
 * Greedy selection: pick highest score-per-euro while keeping under allocated budget.
 */
function selectWithinBudget(scoredCandidates, allocatedAmount, opts = { minPerItem: 10 }) {
  // Add price if missing
  const candidates = scoredCandidates.map(c => ({
    ...c,
    price: c.price || DEFAULT_PRICE,
    scorePerEuro: (c.score || 0) / (c.price || DEFAULT_PRICE)
  })).sort((a,b) => b.scorePerEuro - a.scorePerEuro);

  const recommended = [];
  const optional = [];
  let remain = allocatedAmount;

  for (const c of candidates) {
    if (c.price <= remain && c.price >= opts.minPerItem) {
      recommended.push(c);
      remain -= c.price;
    } else {
      optional.push(c);
    }
  }

  return { recommended, optional, spent: allocatedAmount - remain, remaining: remain };
}

/**
 * Main handler
 */
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const {
    project_id,
    domain,
    landings = [],
    months = 1,
    strategy = { type: 'even' },
    budget_total = 0,
    filters = {}
  } = req.body;

  if (!project_id || !domain || !Array.isArray(landings) || landings.length === 0) {
    return res.status(400).json({ error: 'Missing required fields: project_id, domain, landings[]' });
  }

  try {
    // Basic allocation logic
    const periodMonths = Math.max(1, months);
    const monthlyBudget = budget_total > 0 ? budget_total / periodMonths : 0;

    // compute per-landing allocations
    let landingWeights = {};
    if (strategy.type === 'weighted' && strategy.weights) {
      landingWeights = strategy.weights;
    } else {
      // even weights
      const w = 1 / landings.length;
      for (const l of landings) landingWeights[l] = w;
    }

    // Build plan per month
    const monthlyPlan = [];

    for (let m = 1; m <= periodMonths; m++) {
      const monthObj = { month: m, monthly_budget: monthlyBudget, landing_allocations: [] };

      for (const lp of landings) {
        const allocated = monthlyBudget * (landingWeights[lp] || (1 / landings.length));
        // Discover candidate publishers by fetching existing backlinks to the landing URL (prototype)
        const candidatesRaw = await fetchBacklinksForTarget(lp, 100);

        // Map candidates to include mock price (should be read from your publisher catalog)
        const candidatesWithPrice = candidatesRaw.map(c => {
          // If you have your own publisher price catalog, replace this logic with a lookup by domain_from
          const mockPrice = DEFAULT_PRICE; // or compute based on domain rank
          return {
            ...c,
            price: mockPrice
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
          optional: selection.optional.slice(0, 10) // keep response size reasonable
        });
      }

      monthlyPlan.push(monthObj);
    }

    // Estimate total
    const estimatedTotal = monthlyPlan.reduce((sum, month) => {
      return sum + month.landing_allocations.reduce((s2, la) => s2 + (la.budget_spent_estimate || 0), 0);
    }, 0);

    const response = {
      project_id,
      monthly_plan: monthlyPlan,
      summary: {
        estimated_total_cost: Math.round(estimatedTotal * 100) / 100,
        budget_total,
        budget_remaining: Math.round((budget_total - estimatedTotal) * 100) / 100
      }
    };

    res.status(200).json(response);

  } catch (e) {
    console.error('suggest_backlinks error', e);
    res.status(500).json({ error: e.message || 'Internal error' });
  }
}
```

How to use and extend this prototype
- Replace the mock pricing with your publisher catalog (DB/API lookup for publisher price/placement).
- Improve candidate discovery:
  - Use DataForSEO SERP API to get top ranking pages for keywords related to each landing page and fetch backlinks to those pages (these are good target publishers).
  - Use DataForSEO Backlinks domain_intersection / referring_domains endpoints to find domains linking to competitors.
- Improve topical relevance:
  - Generate embeddings for landing pages and candidate pages (e.g., OpenAI embeddings or other) and compute cosine similarity (higher quality than URL-token overlap).
  - Or use the DataForSEO MCP server + LLM to evaluate relevance and produce scoring explanations.
- Make the selection algorithm more advanced:
  - Add constraints: max 1 link per domain per month, min/ max price per month, prefer DA ranges, etc.
  - Add diversity: ensure links across TLDs, editorial vs sidebar, languages.
- Budget handling:
  - Decide whether purchase will reserve budget at order time or deduct at confirmation. Add 'reserved_amount' and transaction records in DB.

Next steps I can produce for you
- A version that uses DataForSEO SERP endpoints to discover competitor pages and then extracts candidate publishers.
- Integration example using DataForSEO MCP server + an LLM prompt to rate candidates (higher quality recommendations and human-readable reasoning).
- A database schema + sample migrations to store publisher catalog, suggestions, monthly_allocations and orders.
- Convert route into Next.js App Router version (app/api) if you use the new router.

Which of those would you like next? Also let me know:
- Do you have a publisher price catalog? If yes, what API/DB format is available so I can wire it into the prototype?
- Which LLM (if any) do you plan to use for AI scoring (Claude, OpenAI, another)? I can then prepare MCP prompt templates.