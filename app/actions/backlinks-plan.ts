'use server';

import { createClient } from '@/lib/supabase/server';
import { generateBacklinkPlan } from './backlink-suggestions';

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;

export async function generateAndAddToCart(projectId: string, monthData: any) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) throw new Error('Unauthorized');

    // 1. Get project details and landing pages
    const { data: project } = await supabase
      .from('projects')
      .select('domain')
      .eq('id', projectId)
      .single();

    if (!project) throw new Error('Project not found');

    const { data: landingPages } = await supabase
      .from('project_landing_pages')
      .select('url')
      .eq('project_id', projectId);

    if (!landingPages || landingPages.length === 0) {
        throw new Error('No landing pages found. Please add landing pages first.');
    }

    // 2. Generate detailed plan for this month
    // monthData has { cost: number, links_count: number }
    const result = await generateBacklinkPlan({
        projectId: projectId,
        domain: project.domain,
        landings: landingPages.map(lp => lp.url),
        months: 1,
        budgetTotal: monthData.cost,
        strategy: { type: 'even' }
    });

    if (result.error) throw new Error(result.error);
    if (!result.monthly_plan || result.monthly_plan.length === 0) throw new Error('No suggestions generated');

    // 3. Extract recommended items
    const candidates = result.monthly_plan[0].landing_allocations.flatMap(la => la.recommended);
    
    // 4. Select top items based on links_count
    // The generateBacklinkPlan already tries to fit budget, but let's limit by count if needed
    const selectedCandidates = candidates.slice(0, monthData.links_count);

    if (selectedCandidates.length === 0) {
        throw new Error('No suitable backlinks found within budget');
    }

    // 5. Add to cart
    // Get or create cart
    let { data: cart } = await supabase
        .from('carts')
        .select('id')
        .eq('user_id', user.id)
        .single();

    if (!cart) {
        const { data: newCart, error: createError } = await supabase
            .from('carts')
            .insert({ user_id: user.id })
            .select('id')
            .single();
        if (createError) throw new Error('Failed to create cart');
        cart = newCart;
    }

    // Prepare items
    const cartItems = selectedCandidates.map(c => ({
        cart_id: cart.id,
        project_id: projectId,
        domain: c.domain_from,
        product_type: 'link-insertion', // Assuming link insertion for now
        price: c.price || 0,
        is_pro: false
    }));

    const { error: insertError } = await supabase
        .from('cart_items')
        .insert(cartItems);

    if (insertError) throw new Error('Failed to add items to cart: ' + insertError.message);

    return { success: true, count: cartItems.length };

  } catch (error: any) {
    console.error('generateAndAddToCart error:', error);
    return { error: error.message };
  }
}

export async function generateLinkPlan(formOrObj: FormData | any) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      throw new Error('Unauthorized');
    }

    // Accept either FormData (from a <form action={generateLinkPlan}>) or an object
    const data = formOrObj instanceof FormData ? Object.fromEntries(formOrObj.entries()) : formOrObj || {};
    console.log(data);
    
    const projectId = data.project_id;
    const domain = data.domain;
    
    if (!domain) throw new Error('domain is required');

    const budget = Number(data.budget || 0);
    const months = Number(data.months || 1);
    const costPerPost= 6; // Fixed cost as per requirement (6 EUR)
    
    const da = data.DA || 0;
    const backlinksCount = data.backlinks || 0;
    const referringDomains = data.referring_domains || 0;
    const avgCompetitorBacklinks = data.competitors_average_backlinks || 0;
    const avgCompetitorDA = data.competitors_average_DA || 0;
    const avgCompetitorReferringDomains = data.competitors_average_referring_domains || 0;

    if (!OPENROUTER_API_KEY) {
      console.warn("OpenRouter API Key is missing. Please set OPENROUTER_API_KEY in your .env file.");
      // You might want to throw an error or handle this gracefully in production
      throw new Error("OpenRouter API Key is missing");
    }

    // Optimized Prompt for AI
    const prompt = `
      You are an expert SEO Strategist. Create a detailed, actionable backlink building plan for the domain "${domain}".
      
      **Client Profile:**
      - Domain Authority (DA): ${da}
      - Existing Backlinks: ${backlinksCount}
      - Referring Domains: ${referringDomains}
      
      **Competitor Landscape (Average):**
      - DA: ${avgCompetitorDA}
      - Backlinks: ${avgCompetitorBacklinks}
      - Referring Domains: ${avgCompetitorReferringDomains}
      
      **Campaign Constraints:**
      - Total Budget: ${budget} EUR
      - Campaign Duration: ${months} months
      - Fixed Cost per guest post: ${costPerPost} EUR
      
      **Objectives:**
      1. Bridge the gap in Referring Domains and DA between the client and competitors.
      2. Maximize the number of high-quality links within the budget.
      3. Distribute the budget effectively over ${months} months.
      
      **Instructions:**
      - Calculate the maximum number of links possible: floor(Budget / ${costPerPost}).
      - Distribute these links across the ${months} months.
      - Calculate the number of guest posts needed to achieve the "Domain Gap" across the ${months} months.
      - Provide a strategy for each month (e.g., focus on guest posts, niche edits, diversity).
      - Analyze the "Domain Gap" and estimate how much this plan will close it.
      - Analyze what should be the DA of the target domains to achieve the "Domain Gap"
      
      **Output Format:**
      You MUST return ONLY a valid JSON object. Do not include markdown code blocks or any other text.
      The JSON structure must be exactly as follows:
      {
        "overview": {
          "total_links_possible": number,
          "total_cost": number,
          "domain_gap": number,
          "strategy_summary": "string (max 2 sentences)"
        },
        "monthly_plan": [
          {
            "month": number,
            "links_count": number,
            "guest_posts_count": number,
            "cost": number,
            "focus_strategy": "string",
            "expected_outcome": "string"
          }
        ],
        "key_recommendations": ["string", "string", "string"]
      }
        ],
        "key_recommendations": ["string", "string", "string"]
      }
    `;

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://backlinkpool.com", // Optional, for OpenRouter rankings
        "X-Title": "BacklinkPool" // Optional
      },
      body: JSON.stringify({
        "model": "google/gemini-2.0-flash-001",
        "messages": [
          {"role": "system", "content": "You are a specialized SEO assistant that generates strict JSON responses."},
          {"role": "user", "content": prompt}
        ],
        "response_format": { "type": "json_object" }
      })
    });

    if (!response.ok) {
        const errorText = await response.text();
        console.error("OpenRouter API Error:", errorText);
        throw new Error(`OpenRouter API error: ${response.statusText}`);
    }

    const jsonResponse = await response.json();
    let aiContent = jsonResponse.choices[0].message.content;
    console.log("Raw AI Response:", aiContent);
    
    
    // Clean up if the AI wrapped it in markdown code blocks despite instructions
    if (aiContent.startsWith('```json')) {
        aiContent = aiContent.replace(/^```json\s*/, '').replace(/\s*```$/, '');
    } else if (aiContent.startsWith('```')) {
        aiContent = aiContent.replace(/^```\s*/, '').replace(/\s*```$/, '');
    }

    let planData;
    try {
        planData = JSON.parse(aiContent);
    } catch (parseError) {
        console.error("JSON Parse Error:", parseError, "Content:", aiContent);
        throw new Error("Failed to parse AI response");
    }

    // If project_id is present, save to Supabase
    let savedPlanId = null;
    if (projectId) {
        const { data: insertedPlan, error: dbError } = await supabase
            .from('backlink_plans')
            .insert({
                project_id: projectId,
                user_id: user.id,
                domain: domain,
                budget: budget,
                months: months,
                cost_per_post: costPerPost,
                plan_data: planData
            })
            .select('id')
            .single();

        if (dbError) {
            console.error("Database Save Error:", dbError);
            // We don't throw here to at least return the plan to the user, 
            // but we log it. Or strictly throw if saving is mandatory.
            // Let's throw to alert the user.
            throw new Error("Failed to save plan to database: " + dbError.message);
        } else if (insertedPlan) {
            savedPlanId = insertedPlan.id;
        }
    } else {
        console.warn("No project_id provided, plan not saved to DB.");
    }

    return { 
        success: true, 
        plan: planData,
        planId: savedPlanId
    };

  } catch (e: any) {
    console.error('generateLinkPlan top-level error:', e);
    return { error: e.message || 'Unknown error occurred' };
  }
}
