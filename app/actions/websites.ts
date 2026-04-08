"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function createWebsite(data: {
  url: string;
  name: string;
  niche: string;
  country: string;
  language: string;
  pricePerLink: number;
  description: string;
  domainAuthority: number;
  monthlyVisitors?: number;
  backlinks?: number;
  ordersCompleted?: number;
  spamScore: number;
  pricingTiers?: any[];
}) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { error: "Unauthorized" };
    }

    const { error } = await supabase.from("websites").insert({
      owner_id: user.id,
      url: data.url,
      name: data.name,
      niche: data.niche,
      country: data.country,
      language: data.language,
      price_per_link: data.pricePerLink,
      description: data.description,
      domain_authority: data.domainAuthority,
      monthly_visitors: data.monthlyVisitors || 0,
      backlinks: data.backlinks || 0,
      orders_completed: data.ordersCompleted || 0,
      spam_score: data.spamScore,
      packages: data.pricingTiers || [],
      status: "Active",
    });

    if (error) {
      console.error("Error creating website:", error);
      return { error: "Failed to create website" };
    }

    revalidatePath("/publisher/websites");
    return { success: true };
  } catch (error) {
    console.error("Server action error:", error);
    return { error: "Internal server error" };
  }
}

export async function updateWebsitePackages(
  websiteId: string,
  pricingTiers: any[],
) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { error: "Unauthorized" };
    }

    // Verify ownership
    const { data: website, error: verifyError } = await supabase
      .from("websites")
      .select("id")
      .eq("id", websiteId)
      .eq("owner_id", user.id)
      .single();

    if (verifyError || !website) {
      return { error: "Website not found or unauthorized" };
    }

    const { error: updateError } = await supabase
      .from("websites")
      .update({ pricing_tiers: pricingTiers })
      .eq("id", websiteId);

    if (updateError) {
      console.error("Error updating packages:", updateError);
      return { error: "Failed to update packages" };
    }

    revalidatePath("/publisher/packages");
    return { success: true };
  } catch (error) {
    console.error("Server action error:", error);
    return { error: "Internal server error" };
  }
}

export async function getPublisherWebsites() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { error: "Unauthorized" };
    }

    const { data, error } = await supabase
      .from("websites")
      .select("*")
      .eq("owner_id", user.id)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching websites:", error);
      return { error: "Failed to fetch websites" };
    }

    // Map database fields to our application's expected format
    const websites = data.map((website) => ({
      id: website.id,
      url: website.url,
      name: website.name,
      niche: website.niche,
      country: website.country,
      language: website.language,
      domainAuthority: website.domain_authority,
      monthlyVisitors: website.monthly_visitors || 0,
      backlinks: website.backlinks || 0,
      spamScore: website.spam_score,
      pricePerLink: website.price_per_link,
      ordersCompleted: website.orders_completed || 0,
      status: website.status,
      description: website.description,
      pricing_tiers: website.pricing_tiers || [],
      owner_id: website.owner_id,
    }));

    return { websites };
  } catch (error) {
    console.error("Server action error:", error);
    return { error: "Internal server error" };
  }
}
