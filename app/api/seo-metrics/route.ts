import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";
import { PLAN_LIMITS, PlanType } from "@/lib/limits";

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { name, domain: rawDomain, description } = await request.json();
    const domain = rawDomain?.trim().toLowerCase();

    if (!domain) {
      return NextResponse.json(
        { error: "Domain is required" },
        { status: 400 },
      );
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
      return NextResponse.json(
        { error: "Failed to check project limits" },
        { status: 500 }
      );
    }

    if ((count || 0) >= limit) {
      return NextResponse.json(
        { error: `Project limit reached for ${plan} plan. Please upgrade to add more projects.` },
        { status: 403 }
      );
    }

    // Check for duplicate project
    const { data: existingProject } = await supabase
      .from("projects")
      .select("id")
      .eq("owner_id", user.id)
      .eq("domain", domain)
      .single();

    if (existingProject) {
      return NextResponse.json(
        { error: "A project with this domain already exists." },
        { status: 409 },
      );
    }

    // Call DataForSEO API
    const post_array = [
      {
        target: domain,
        include_subdomains: true,
        backlinks_status_type: "live",
      },
    ];

    const username = process.env.NEXT_PUBLIC_API_USER;
    const password = process.env.NEXT_PUBLIC_API_PASSWORD;

    if (!username || !password) {
      console.error("DataForSEO credentials missing");
      return NextResponse.json(
        { error: "Server configuration error" },
        { status: 500 },
      );
    }

    // Basic Auth
    const auth = Buffer.from(`${username}:${password}`).toString("base64");

    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_BASE_URL}backlinks/summary/live`,
      {
        method: "POST",
        headers: {
          Authorization: `Basic ${auth}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(post_array),
      },
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error("DataForSEO API Error:", errorText);
      return NextResponse.json(
        { error: "Failed to fetch SEO metrics" },
        { status: 502 },
      );
    }

    const data = await response.json();

    // Check if DataForSEO returned a valid result
    const task = data.tasks?.[0];
    const result = task?.result?.[0];

    if (!result) {
      console.error("DataForSEO No Result:", JSON.stringify(data));
      return NextResponse.json(
        { error: "Could not retrieve SEO data. Please check the domain name." },
        { status: 422 },
      );
    }

    // Extract metrics
    // User specified: DA -> rank, spam score, total backlinks
    const domainAuthority = result?.rank || 0;
    const spamScore = result?.backlinks_spam_score || 0;
    const backlinksCount = result?.backlinks || 0;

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
      return NextResponse.json(
        { error: "Failed to save project" },
        { status: 500 },
      );
    }

    return NextResponse.json({ success: true, project });
  } catch (error) {
    console.error("API Error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}
