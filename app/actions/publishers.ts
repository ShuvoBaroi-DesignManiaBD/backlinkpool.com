"use server";

import { createClient } from "@supabase/supabase-js";
import { createClient as createServerClient } from "@/lib/supabase/server";
import { headers } from "next/headers";

type PublisherFilter = {
  category_code?: number | number[];
  location_code?: number;
  language_code?: string;
  first_date?: string;
  second_date?: string;
  topN?: number;
  fetchAllFromDB?: boolean;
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
      // first_date,
      // second_date,
      topN = 100,
      fetchAllFromDB = false,
    } = filters;

    // Use server-side env vars
    const login = process.env.NEXT_PUBLIC_API_USER;
    const password = process.env.NEXT_PUBLIC_API_PASSWORD;
    const API_BASE =
      (
        process.env.NEXT_PUBLIC_API_BASE_URL || "https://api.dataforseo.com/v3/"
      ).replace(/\/+$/, "") + "/";

    if (!login || !password) {
      console.warn(
        "Missing DataForSEO credentials in env; returning mock data for development.",
      );
      return [
        {
          domain: "wikipedia.org",
          organic_etv: 1000000,
          spam_score: 0,
          rank: 1,
        },
        { domain: "youtube.com", organic_etv: 900000, spam_score: 1, rank: 2 },
        { domain: "facebook.com", organic_etv: 800000, spam_score: 2, rank: 3 },
        { domain: "amazon.com", organic_etv: 700000, spam_score: 0, rank: 4 },
        { domain: "twitter.com", organic_etv: 600000, spam_score: 5, rank: 5 },
      ];
    }

    const authHeader =
      "Basic " + Buffer.from(`${login}:${password}`).toString("base64");
    let categoryCodes = Array.isArray(category_code)
      ? category_code
      : [category_code];

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey =
      process.env.SUPABASE_SERVICE_ROLE_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    // --- Fetch All From DB Mode ---
    if (fetchAllFromDB && supabaseUrl && supabaseKey) {
      try {
        const supabase = createClient(supabaseUrl, supabaseKey);

        const { data: websitesData, error: websitesError } = await supabase
          .from("websites")
          .select(
            "*",
          );

        if (!websitesError && websitesData && websitesData.length > 0) {
          const ownerIds = Array.from(
            new Set(websitesData.map((w: any) => w.owner_id).filter(Boolean)),
          );

          let publishersMap: Record<string, any> = {};

          if (ownerIds.length > 0) {
            const { data: publishersData, error: pubError } = await supabase
              .from("publishers")
              .select("profile_id, seller_name, pricing_tiers")
              .in("profile_id", ownerIds);

            if (!pubError && publishersData) {
              publishersData.forEach((pub: any) => {
                publishersMap[pub.profile_id] = pub;
              });
            }
          }

          console.log("websitesData==>",websitesData);

          const mappedWebsites = websitesData?.map((w: any) => {
            const pub = w.owner_id ? publishersMap[w.owner_id] : null;
            let pricingTiers = null;
            console.log("packages", pub.packages, pub);
            if (pub && w.packages) {
              let parsedTiers = w.packages;
              if (typeof parsedTiers === "string") {
                try {
                  parsedTiers = JSON.parse(parsedTiers);
                } catch (e) {
                  console.warn("Failed to parse pricing tiers", e);
                }
              }
              if (Array.isArray(parsedTiers) && parsedTiers.length > 0) {
                pricingTiers = parsedTiers;
              }
            }

            return {
              id: w.id,
              domain: w.url
                ? w.url.replace(/^https?:\/\//, "").replace(/\/$/, "")
                : "Unknown",
              niche: w.niche || "Various",
              owner_id: w.owner_id || "Unknown",
              organic_etv: w.monthly_visitors || 0,
              spam_score: w.spam_score || 0,
              rank: w.domain_authority || 0,
              post_price: w.price_per_link,
              seller_name: pub?.seller_name || "Unknown",
              pricing_tiers: pricingTiers,
            };
          });

          console.log(mappedWebsites?.pricing_tiers);

          return mappedWebsites;
        } else {
          console.log(
            "DB fetch returned empty, falling back to popular categories API fetch.",
          );
          // Fallback to popular categories if DB is empty
          categoryCodes = [13418, 13420, 13422, 13423];
        }
      } catch (dbErr) {
        console.error("DB fetch all failed:", dbErr);
        // Fallback to popular categories on error
        categoryCodes = [13418, 13420, 13422, 13423];
      }
      // If we are here, we fell through from DB fetch (empty or error).
      // Proceed to API fetch with updated categoryCodes.
    }

    // Call internal API for data fetching (which handles cache and DataForSEO)
    /*
    try {
      const headerList = await headers();
      const host = headerList.get("host") || "localhost:3000";
      // Determine protocol - simplistic check, assume http for localhost
      const protocol = host.includes("localhost") ? "http" : "https";
      const baseUrl = `${protocol}://${host}`;

      const apiUrl = `${baseUrl}/api/top-websites`;

      console.log(
        `Calling internal API: ${apiUrl} for categories: ${categoryCodes}`,
      );

      const apiRes = await fetch(apiUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          // Forward cookie if needed?
        },
        body: JSON.stringify({
          category_code: categoryCodes,
          location_code,
          language_code,
          first_date: "2025-10-01",
          second_date: "2026-2-25",
          // Dates removed as they are not supported by domain_metrics_by_categories/live
          topN,
        }),
      });

      if (!apiRes.ok) {
        console.error("Internal API call failed:", apiRes.status);
        const errText = await apiRes.text();
        console.error("Error details:", errText);
        return [];
      }

      const apiData = await apiRes.json();
      return apiData.domains || [];
    } catch (apiErr) {
      console.error("Failed to call internal API:", apiErr);
      return [];
    }
    */

    return [];
  } catch (err: any) {
    console.error("getPublishers error:", err);
    return [];
  }
}

export async function getFreelancePublishers() {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey =
      process.env.SUPABASE_SERVICE_ROLE_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!supabaseUrl || !supabaseKey) return [];

    const supabase = createClient(supabaseUrl, supabaseKey);
    const { data, error } = await supabase
      .from("publishers")
      .select(
        "id, seller_name, profile_url, star_rating, total_reviews, pricing_tiers, publisher_type",
      )
      .in("publisher_type", ["freelancer"]);

    if (error) {
      console.error("Error fetching freelance publishers:", error);
      return [];
    }
    console.log(data);

    return data.map((pub) => {
      // Find starting price from pricing_tiers
      let startingPrice = null;
      let parsedTiers = pub.pricing_tiers;

      if (typeof parsedTiers === "string") {
        try {
          parsedTiers = JSON.parse(parsedTiers);
        } catch (e) {
          console.warn("Failed to parse pricing tiers", e);
        }
      }

      if (parsedTiers && Array.isArray(parsedTiers) && parsedTiers.length > 0) {
        // Try to parse pricing tiers and find the lowest price
        const prices = parsedTiers
          .map((t: any) => {
            if (typeof t.price === "number") return t.price;
            if (typeof t.price === "string") {
              const num = parseFloat(t.price.replace(/[^0-9.]/g, ""));
              return isNaN(num) ? Infinity : num;
            }
            return Infinity;
          })
          .filter((p: number) => p !== Infinity);

        if (prices.length > 0) {
          startingPrice = Math.min(...prices);
        }
      }

      return {
        id: pub.id,
        seller_name: pub.seller_name || "Unknown",
        profile_url: pub.profile_url,
        star_rating: pub.star_rating || 0,
        total_reviews: pub.total_reviews || 0,
        starting_price: startingPrice,
        pricing_tiers: parsedTiers, // Include parsed tiers
        domain: pub.profile_url || "Unknown", // Keep domain for compatibility if needed elsewhere
        post_price: startingPrice, // For generate plan
      };
    });
  } catch (err) {
    console.error("getFreelancePublishers error:", err);
    return [];
  }
}
