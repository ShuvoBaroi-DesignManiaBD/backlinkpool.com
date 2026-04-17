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
  const websiteIdParam = searchParams['website_id'];
  const packageNameParam = searchParams['package_name'];
  const postType = searchParams['post_type'];
  const orderType = searchParams['order_type'];
  const postsParam = searchParams['posts'];
  const deliveryTimeParam = searchParams['delivery_time'];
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
                            guestPostsCount: postsParam ? parseInt(postsParam as string) : monthlyPlan.guest_posts_count,
                            strategy: monthlyPlan.focus_strategy,
                            expected_outcome: monthlyPlan.expected_outcome,
                            deliveryTime: deliveryTimeParam ? parseInt(deliveryTimeParam as string) : 30
                          }
        
                      };

                      console.log("planDetails ===>", planDetails);
                      
                  }
              }
          }
      } catch (error) {
          console.error("Error fetching plan details:", error);
      }
  } else if (!planId && (websiteIdParam || domainParam)) {
    // Regular order (not from backlink plan)
    try {
        let websiteData = null;
        
        // If it's a valid UUID, search by ID. Otherwise search by domain (URL)
        const isUUID = websiteIdParam && typeof websiteIdParam === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(websiteIdParam);
        
        if (isUUID) {
            const { data, error: websiteError } = await supabase
                .from('websites')
                .select('id, url, price_per_link, packages, owner_id')
                .eq('id', websiteIdParam)
                .single();
            websiteData = data;
            if (websiteError) {
                console.error("Error fetching website:", websiteError);
                return null;
            }

            // pull website publisher data
            if (websiteData.owner_id) {
                const { data: pubData } = await supabase
                    .from('publishers')
                    .select('id')
                    .eq('profile_id', websiteData.owner_id)
                    .single();
                if (pubData) {
                    websiteData.publisher_id = pubData.id;
                }
            }
            
        } else if (domainParam && typeof domainParam === 'string') {
            const { data, error: websiteError } = await supabase
                .from('websites')
                .select('id, url, price_per_link, packages, owner_id')
                .ilike('url', `%${domainParam}%`)
                .limit(1)
                .maybeSingle();
            websiteData = data;
            if (websiteError) {
                console.error("Error fetching website:", websiteError);
                return null;
            }

            // pull website publisher data
            if (websiteData.owner_id) {
                const { data: pubData } = await supabase
                    .from('publishers')
                    .select('id')
                    .eq('profile_id', websiteData.owner_id)
                    .single();
                if (pubData) {
                    websiteData.publisher_id = pubData.id;
                }
            }
        }

        if (websiteData) {
            let websitePrice = websiteData.price_per_link || 0;
            let selectedPackage = null;
            let guestPostsCount = 1;
            let deliveryTime = 1;

            if (packageNameParam && typeof packageNameParam === 'string') {
                let websitePackages = websiteData.packages;
                if (typeof websitePackages === 'string') {
                    try { websitePackages = JSON.parse(websitePackages); } catch(e){}
                }

                if (Array.isArray(websitePackages)) {
                    selectedPackage = websitePackages.find((p: any) => p.tier_name === packageNameParam || p.name === packageNameParam);
                }

                // if (!selectedPackage && websiteData.owner_id) {
                //     const { data: pubData } = await supabase
                //         .from('publishers')
                //         .select('pricing_tiers')
                //         .eq('profile_id', websiteData.owner_id)
                //         .single();

                //     if (pubData && pubData.pricing_tiers) {
                //         let pubPackages = pubData.pricing_tiers;
                //         if (typeof pubPackages === 'string') {
                //             try { pubPackages = JSON.parse(pubPackages); } catch(e){}
                //         }
                //         if (Array.isArray(pubPackages)) {
                //             selectedPackage = pubPackages.find((p: any) => p.tier_name === packageNameParam || p.name === packageNameParam);
                //         }
                //     }
                // }

                if (selectedPackage) {
                    let pPrice = selectedPackage.price;
                    if (typeof pPrice === 'string') {
                        pPrice = parseFloat(pPrice.replace(/[^0-9.]/g, "")) || 0;
                    }
                    websitePrice = pPrice;
                    guestPostsCount = selectedPackage.guest_posts || 1;
                    
                    let pDeliveryTime = selectedPackage.delivery_time || 1;
                    if (typeof pDeliveryTime === 'string') {
                        pDeliveryTime = parseInt(pDeliveryTime.replace(/[^0-9]/g, "")) || 1;
                    }
                    deliveryTime = pDeliveryTime;
                }
            }

            planDetails = {
                plan_data: {
                    price: websitePrice,
                    guestPostsCount,
                    deliveryTime,
                }
            };
        }
    } catch (err) {
        console.error("Error fetching website/package details", err);
    }
  }

  return <CreateOrderClient initialProjects={projects} planDetails={planDetails as PlanDetails} />;
}
