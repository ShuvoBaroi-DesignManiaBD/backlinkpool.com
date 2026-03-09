import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import CreateOrderClient, { PlanDetails } from "./create-order-client";

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>

export default async function CreateOrderPage(props: {
  searchParams: SearchParams
}) {
  const searchParams = await props.searchParams
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  const planId = searchParams['plan'];
  const month = searchParams['month'];
  const domainParam = searchParams['domain'];
  // Fetch projects server-side
  let projects: any[] = [];
  // let backlink_plan: any = null;
  try {
    const { data, error } = await supabase
      .from("projects")
      .select("id, name, domain")
      .eq("owner_id", user.id);
    
    if (data) {
      projects = data;
    }
  } catch (error) {
    console.error("Error fetching projects:", error);
  }

  // try {
  //   const { data, error } = await supabase
  //     .from("backlink_plans")
  //     .select("*")
  //     .eq("id", planId)
  //     .single();
    
  //   if (data) {
  //     backlink_plan = data;
  //   }
  // } catch (error) {
  //   console.error("Error fetching backlink plan:", error);
  // }
  // Fetch Backlink Plan details if provided
  let planDetails = {};
  

  if (planId && month && typeof planId === 'string' && domainParam && typeof domainParam === 'string') {
      try {
          // Extract month from domain param (e.g., "Monthly Plan - Month 1")

          if (month) {
              const { data: plan, error } = await supabase
                  .from('backlink_plans')
                  .select('*')
                  .eq('id', planId)
                  .single();
                  console.log(plan);
                    
              if (error) {
                console.error("Error fetching backlink plan:", error);
                return null;
              }

              if (plan && plan?.plan_data) {
                  const monthlyPlan = plan?.plan_data?.monthly_plan.find((m: any) => m.month === Number(month));
                  console.log(monthlyPlan);
                  
                  if (monthlyPlan) {
                      planDetails = {
                          id: plan?.id,
                          domain: plan?.domain,
                          budget: plan?.budget,
                          months: plan?.months,
                          cost_per_post: plan?.cost_per_post,
                          plan_data:{
                            price: monthlyPlan.cost,
                            backlinksCount: monthlyPlan.links_count,
                            guestPostsCount: monthlyPlan.guest_posts_count,
                            strategy: monthlyPlan.focus_strategy,
                            expected_outcome: monthlyPlan.expected_outcome
                          }
        
                      };

                      console.log("planDetails ===>", planDetails);
                      
                  }
              }
          }
      } catch (error) {
          console.error("Error fetching plan details:", error);
      }
  }

  return <CreateOrderClient initialProjects={projects} planDetails={planDetails as PlanDetails} />;
}
