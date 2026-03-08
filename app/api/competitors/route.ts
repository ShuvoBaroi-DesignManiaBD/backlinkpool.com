// app/api/competitors/route.ts
import { NextResponse } from 'next/server';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || 'https://api.dataforseo.com/v3/';

function basicAuthHeader(user: string | undefined, pass: string | undefined) {
  if (!user || !pass) throw new Error('Missing DataForSEO credentials (DATAFORSEO_USER / DATAFORSEO_PASS).');
  const token = Buffer.from(`${user}:${pass}`).toString('base64');
  return `Basic ${token}`;
}

async function callDataForSeo(path: string, postArray: any) {
  const user = process.env.NEXT_PUBLIC_API_USER;
  const pass = process.env.NEXT_PUBLIC_API_PASSWORD;
  const url = `${API_BASE}${path}`;

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: basicAuthHeader(user, pass),
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(postArray),
    // increase timeout if needed via `signal` or server config
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`DataForSEO API error ${res.status}: ${text}`);
  }

  return res.json();
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    // body should be like: { type: 'domain'|'serp'|'backlinks'|'all', payload: {...} }
    const { type = 'all', payload = {} } = body;

    const tasks: Record<string, Promise<any>> = {};

    if (type === 'domain' || type === 'all') {
      // payload for domain: { target, location_name, language_name, limit, include_clickstream_data, intersecting_domains, filters }
      const post = [payload];
      tasks.domain = callDataForSeo('/dataforseo_labs/google/competitors_domain/live', post);
    }

    if (type === 'serp' || type === 'all') {
      // payload for serp: { keywords: string[], location_name, language_name, item_types, limit, filters }
      const post = [payload];
      tasks.serp = callDataForSeo('/dataforseo_labs/google/serp_competitors/live', post);
    }

    if (type === 'backlinks' || type === 'all') {
      // payload for backlinks: { target, limit, filters, order_by, exclude_large_domains }
      const post = [payload];
      tasks.backlinks = callDataForSeo('/backlinks/competitors/live', post);
    }

    // Wait for all requested calls
    const result = await Promise.allSettled(Object.values(tasks));

    // Map settled results back to keys
    const keys = Object.keys(tasks);
    const combined: Record<string, any> = {};
    result.forEach((r, idx) => {
      const key = keys[idx];
      if (r.status === 'fulfilled') combined[key] = r.value;
      else combined[key] = { error: String(r.reason) };
    });

    return NextResponse.json({ ok: true, data: combined });
  } catch (err: any) {
    return NextResponse.json({ ok: false, error: err.message || String(err) }, { status: 500 });
  }
}
