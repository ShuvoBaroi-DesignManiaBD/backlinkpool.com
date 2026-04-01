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
  spamScore: number;
}) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return { error: "Unauthorized" };
    }

    const { error } = await supabase
      .from("websites")
      .insert({
        owner_id: user.id,
        url: data.url,
        name: data.name,
        niche: data.niche,
        country: data.country,
        language: data.language,
        price_per_link: data.pricePerLink,
        description: data.description,
        domain_authority: data.domainAuthority,
        spam_score: data.spamScore,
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