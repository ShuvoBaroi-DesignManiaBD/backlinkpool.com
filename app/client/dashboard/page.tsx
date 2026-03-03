/**
 * Client Dashboard Page Component
 *
 * This is the main dashboard for clients who want to buy backlinks.
 * It provides:
 * - Overview of account status and metrics
 * - Publisher discovery and filtering
 * - Order management
 * - Wallet and payment functionality
 *
 * The dashboard uses a tabbed interface to organize different sections
 * and includes mock data for demonstration purposes.
 *
 * @file app/client/dashboard/page.tsx
 * @author Backlink Market
 */

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import DashboardClient from "./dashboard-client";

export default async function ClientDashboard() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  // Access control - redirect if not a client
  if (!user) {
    redirect("/auth/login");
  }

  // Check user role if necessary (assuming metadata or profile has it)
  // For now, we proceed as if the user is authorized or middleware handles it.

  try {
    const [projectsResponse, ordersResponse, profileResponse] = await Promise.all([
      supabase
        .from("projects")
        .select("*")
        .eq("owner_id", user.id) // Ensure we only fetch user's projects
        .order("created_at", { ascending: false }),
      supabase
        .from("orders")
        .select(`
          id,
          status,
          created_at,
          price,
          content_status,
          domains (
            domain
          )
        `)
        .eq("client_id", user.id)
        .order("created_at", { ascending: false }),
      supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single()
    ]);

    const projects = projectsResponse.data?.map((p) => ({
      ...p,
      domainAuthority: p.domain_authority || 0,
      initialDomainAuthority: p.domain_authority || 0, // Fallback if initial not tracked
      spamScore: p.spam_score || 0,
      backlinksCount: p.backlinks_count || 0,
    })) || [];

    const orders = ordersResponse.data?.map((o: any) => ({
      id: o.id,
      publisherName: o.domains?.domain || "Unknown Publisher",
      status: o.status,
      date: new Date(o.created_at).toLocaleDateString(),
      price: o.price,
      contentStatus: o.content_status || "Pending",
    })) || [];

    const profile = profileResponse.data || {};

    return (
      <DashboardClient 
        projects={projects}
        orders={orders}
        profile={profile}
      />
    );

  } catch (error) {
    console.error("Error fetching dashboard data:", error);
    return (
      <div className="p-8 text-center text-red-500">
        Error loading dashboard data. Please try again later.
      </div>
    );
  }
}
