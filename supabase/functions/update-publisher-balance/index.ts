import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.7.1";

serve(async (req) => {
  try {
    const payload = await req.json();

    // Verify it's an UPDATE on orders table
    if (payload.type === "UPDATE" && payload.table === "orders") {
      const newRecord = payload.record;
      const oldRecord = payload.old_record;

      // Check if status changed to 'Published'
      if (
        newRecord.status === "Published" &&
        oldRecord.status !== "Published"
      ) {
        // Initialize Supabase client with Service Role key to bypass RLS
        const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
        const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
        const supabase = createClient(supabaseUrl, supabaseKey);

        const publisherId = newRecord.publisher_id;
        const orderPrice = newRecord.price;

        if (!publisherId) {
          console.error("No publisher_id found for order", newRecord.id);
          return new Response("No publisher_id found", { status: 400 });
        }

        // 1. Get profile_id from publishers table
        const { data: publisher, error: publisherError } = await supabase
          .from("publishers")
          .select("profile_id")
          .eq("id", publisherId)
          .single();

        if (publisherError || !publisher?.profile_id) {
          console.error(
            "Could not find publisher or profile_id for publisher_id:",
            publisherId,
          );
          throw publisherError || new Error("Profile ID not found");
        }

        const profileId = publisher.profile_id;

        // 2. Get current profile balance
        const { data: profile, error: profileError } = await supabase
          .from("profiles")
          .select("balance")
          .eq("id", profileId)
          .single();

        if (profileError) {
          throw profileError;
        }

        // 3. Add price to balance
        const newBalance = (profile.balance || 0) + Number(orderPrice);

        // 4. Update profile
        const { error: updateError } = await supabase
          .from("profiles")
          .update({ balance: newBalance })
          .eq("id", profileId);

        if (updateError) {
          throw updateError;
        }

        console.log(
          `Successfully updated balance for profile ${profileId} (publisher ${publisherId}). Added ${orderPrice}. New balance: ${newBalance}`,
        );

        return new Response(
          JSON.stringify({
            message: "Balance updated successfully",
            newBalance,
          }),
          {
            headers: { "Content-Type": "application/json" },
            status: 200,
          },
        );
      } else {
        return new Response("Order status not changed to Published", {
          status: 200,
        });
      }
    }

    return new Response("Ignored", { status: 200 });
  } catch (err) {
    console.error(err);
    return new Response(String(err?.message ?? err), { status: 500 });
  }
});
