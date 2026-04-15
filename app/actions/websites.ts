"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

import { analyzeDomainDAandSpam } from "@/app/actions/analyze-domain";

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
      .update({ packages: pricingTiers })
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

export async function updateWebsite(
  websiteId: string,
  data: {
    url?: string;
    name?: string;
    niche?: string;
    country?: string;
    language?: string;
    pricePerLink?: number;
    description?: string;
    status?: string;
  },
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

    const updateData: any = {};
    if (data.url !== undefined) updateData.url = data.url;
    if (data.name !== undefined) updateData.name = data.name;
    if (data.niche !== undefined) updateData.niche = data.niche;
    if (data.country !== undefined) updateData.country = data.country;
    if (data.language !== undefined) updateData.language = data.language;
    if (data.pricePerLink !== undefined)
      updateData.price_per_link = data.pricePerLink;
    if (data.description !== undefined)
      updateData.description = data.description;
    if (data.status !== undefined) updateData.status = data.status;

    const { error: updateError } = await supabase
      .from("websites")
      .update(updateData)
      .eq("id", websiteId);

    if (updateError) {
      console.error("Error updating website:", updateError);
      return { error: "Failed to update website" };
    }

    revalidatePath("/publisher/websites");
    return { success: true };
  } catch (error) {
    console.error("Server action error:", error);
    return { error: "Internal server error" };
  }
}

export async function reanalyzeWebsite(websiteId: string) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { error: "Unauthorized" };
    }

    // Verify ownership and get URL
    const { data: website, error: verifyError } = await supabase
      .from("websites")
      .select("id, url")
      .eq("id", websiteId)
      .eq("owner_id", user.id)
      .single();

    if (verifyError || !website) {
      return { error: "Website not found or unauthorized" };
    }

    // Call DataForSEO to get new DA and Spam score
    const metrics = await analyzeDomainDAandSpam(website.url);

    if (metrics) {
      const { error: updateError } = await supabase
        .from("websites")
        .update({
          domain_authority: metrics.domainAuthority,
          spam_score: metrics.spamScore,
          backlinks: metrics.backlinksCount,
          monthly_visitors: metrics.monthlyVisitors,
        })
        .eq("id", websiteId);

      if (updateError) {
        console.error("Error updating website metrics:", updateError);
        return { error: "Failed to update website metrics" };
      }

      revalidatePath("/publisher/websites");
      return { success: true, data: metrics };
    } else {
      return { error: "Failed to analyze website" };
    }
  } catch (error) {
    console.error("Server action error:", error);
    return { error: "Internal server error" };
  }
}

export async function deleteWebsite(websiteId: string) {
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

    const { error: deleteError } = await supabase
      .from("websites")
      .delete()
      .eq("id", websiteId);

    if (deleteError) {
      console.error("Error deleting website:", deleteError);
      return { error: "Failed to delete website" };
    }

    revalidatePath("/publisher/websites");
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
      pricing_tiers: website.packages || [],
      owner_id: website.owner_id,
    }));

    return { websites };
  } catch (error) {
    console.error("Server action error:", error);
    return { error: "Internal server error" };
  }
}

export async function getAllWebsites({
  limit = 10,
  page = 1,
}: {
  limit?: number;
  page?: number;
}) {
  try {
    const supabase = await createClient();

    const safePage = Math.max(1, page);
    const safeLimit = Math.max(1, Math.min(limit, 100));

    const from = (safePage - 1) * safeLimit;
    const to = from + safeLimit - 1;

    const { data, error, count } = await supabase
      .from("websites")
      .select("*", { count: "exact" })
      .order("created_at", { ascending: false })
      .range(from, to);

    if (error) {
      console.error("Error fetching websites:", error);
      return { error: error.message };
    }

    return {
      data,
      count,
      totalPages: Math.ceil((count || 0) / safeLimit),
      currentPage: safePage,
    };
  } catch (error) {
    console.error("Server action error:", error);
    return { error: "Internal server error" };
  }
}
