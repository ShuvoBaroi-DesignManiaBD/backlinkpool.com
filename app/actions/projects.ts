'use server'

import { createClient } from "@/lib/supabase/server";
import { PLAN_LIMITS, PlanType } from "@/lib/limits";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function createProject(formData: FormData) {
  const name = formData.get("name") as string;
  const rawDomain = formData.get("domain") as string;
  const description = formData.get("description") as string;
  
  const domain = rawDomain?.trim().toLowerCase();

  if (!name || !domain) {
    return { error: "Name and Domain are required" };
  }

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { error: "Unauthorized" };
    }

    // Check subscription limits
    const { data: profile } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single();

    const plan = (profile?.subscription_plan || "starter") as PlanType;
    const limit = PLAN_LIMITS[plan]?.projects ?? 3;

    // Count existing projects
    const { count, error: countError } = await supabase
      .from("projects")
      .select("*", { count: "exact", head: true })
      .eq("owner_id", user.id);

    if (countError) {
      console.error("Error counting projects:", countError);
      return { error: "Failed to check project limits" };
    }

    if ((count || 0) >= limit) {
      return { error: `Project limit reached for ${plan} plan. Please upgrade to add more projects.` };
    }

    // Check for duplicate project
    const { data: existingProject } = await supabase
      .from("projects")
      .select("id")
      .eq("owner_id", user.id)
      .eq("domain", domain)
      .single();

    if (existingProject) {
      return { error: "A project with this domain already exists." };
    }

    // Call DataForSEO API
    // Note: In a real server action we should handle this gracefully
    // For now we replicate the logic
    const post_array = [
      {
        target: domain,
        include_subdomains: true,
        backlinks_status_type: "live",
      },
    ];

    const username = process.env.NEXT_PUBLIC_API_USER;
    const password = process.env.NEXT_PUBLIC_API_PASSWORD;
    const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'https://api.dataforseo.com/v3/';

    let domainAuthority = 0;
    let spamScore = 0;
    let backlinksCount = 0;

    if (username && password) {
       // Basic Auth
      const auth = Buffer.from(`${username}:${password}`).toString("base64");

      try {
        const response = await fetch(
          `${baseUrl}backlinks/summary/live`,
          {
            method: "POST",
            headers: {
              Authorization: `Basic ${auth}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify(post_array),
          },
        );

        if (response.ok) {
           const data = await response.json();
           const task = data.tasks?.[0];
           const result = task?.result?.[0];
           
           if (result) {
             domainAuthority = result?.rank || 0;
             spamScore = result?.backlinks_spam_score || 0;
             backlinksCount = result?.backlinks || 0;
           }
        }
      } catch (e) {
        console.error("DataForSEO fetch failed", e);
        // We continue even if SEO fetch fails, with 0 values
      }
    }

    // Insert into projects table
    const { data: project, error: insertError } = await supabase
      .from("projects")
      .insert({
        owner_id: user.id,
        name,
        domain,
        description,
        domain_authority: domainAuthority,
        spam_score: spamScore,
        backlinks_count: backlinksCount,
      })
      .select()
      .single();

    if (insertError) {
      console.error("Supabase Insert Error:", insertError);
      return { error: "Failed to save project" };
    }

    revalidatePath("/client/projects");
  } catch (error) {
    console.error("Server Action Error:", error);
    return { error: "Internal Server Error" };
  }
  
  redirect("/client/projects");
}

export async function updateProject(formData: FormData) {
  const id = formData.get("id") as string;
  const name = formData.get("name") as string;
  const domain = formData.get("domain") as string;
  const description = formData.get("description") as string;
  const initialDomainAuthority = formData.get("initialDomainAuthority") as string;

  if (!id || !name || !domain) {
    return { error: "ID, Name and Domain are required" };
  }

  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return { error: "Unauthorized" };

    const { error } = await supabase
      .from("projects")
      .update({
        name,
        domain,
        description,
        // domain_authority: parseInt(initialDomainAuthority) || 0, // Should we update DA? The form has it.
        // The form field is 'initialDomainAuthority', but the DB field might be 'domain_authority' or 'initial_domain_authority'
        // Let's assume we map it to 'domain_authority' if that's what was intended, or keep it separate if schema has it.
        // Looking at dashboard code: `initialDomainAuthority: p.domain_authority || 0`. So it maps to `domain_authority`.
        domain_authority: parseInt(initialDomainAuthority) || 0,
      })
      .eq("id", id)
      .eq("owner_id", user.id);

    if (error) {
      console.error("Update Project Error:", error);
      return { error: "Failed to update project" };
    }

    revalidatePath("/client/projects");
    revalidatePath(`/client/projects/${id}`);
  } catch (error) {
    console.error("Server Action Error:", error);
    return { error: "Internal Server Error" };
  }

  redirect("/client/projects");
}
