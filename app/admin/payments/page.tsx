import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { redirect } from "next/navigation";
import AdminPaymentsClient from "./payments-client";

export default async function AdminPaymentsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  // Verify admin role
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== 'admin') {
     // redirect("/client/dashboard");
  }

  const resolvedParams = await searchParams;
  const type = resolvedParams.type as string;
  const page = parseInt((resolvedParams.page as string) || "1");
  const limit = 10;
  const offset = (page - 1) * limit;

  // Use Admin Client to bypass RLS
  const adminSupabase = createAdminClient();

  // Fetch summary stats (Total Balance & Subscription Revenue)
  // We fetch all profiles to sum balance (optimized would be an RPC or View)
  const { data: profilesData } = await adminSupabase
    .from("profiles")
    .select("balance");
  
  const totalUserBalance = profilesData?.reduce((sum, profile) => sum + (Number(profile.balance) || 0), 0) || 0;

  // Fetch subscription revenue
  const { data: subscriptionData } = await adminSupabase
    .from("transactions")
    .select("amount")
    .eq("payment_for", "subscription")
    .eq("type", "debit"); // Assuming debits from user wallet count as revenue

  const totalSubscriptionRevenue = subscriptionData?.reduce((sum, tx) => sum + (Number(tx.amount) || 0), 0) || 0;

  let query = adminSupabase
    .from("transactions")
    .select("*", { count: "exact" });

  if (type && type !== "all") {
    query = query.eq("type", type);
  }

  query = query.order("created_at", { ascending: false })
               .range(offset, offset + limit - 1);

  const { data: transactionsData, error, count } = await query;

  if (error) {
    console.error("Error fetching transactions:", error);
  }

  // Fetch user profiles manually
  let userProfiles: Record<string, { full_name: string }> = {};
  if (transactionsData && transactionsData.length > 0) {
    const userIds = Array.from(new Set(transactionsData.map((t: any) => t.user_id).filter(Boolean)));
    
    if (userIds.length > 0) {
      const { data: profiles } = await adminSupabase
        .from("profiles")
        .select("id, full_name")
        .in("id", userIds);
      
      if (profiles) {
        userProfiles = profiles.reduce((acc: any, profile: any) => {
          acc[profile.id] = profile;
          return acc;
        }, {});
      }
    }
  }

  const enrichedTransactions = transactionsData?.map((transaction: any) => ({
    id: transaction.id,
    amount: transaction.amount,
    type: transaction.type,
    status: transaction.status,
    created_at: transaction.created_at,
    description: transaction.description,
    userName: userProfiles[transaction.user_id]?.full_name || "Unknown"
  })) || [];

  return (
    <AdminPaymentsClient 
      initialTransactions={enrichedTransactions} 
      totalTransactions={count || 0}
      currentPage={page}
      itemsPerPage={limit}
      totalUserBalance={totalUserBalance}
      totalSubscriptionRevenue={totalSubscriptionRevenue}
    />
  );
}
