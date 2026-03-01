import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  // if "next" is in param, use it as the redirect URL
  const next = searchParams.get("next") ?? "/";

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      // Check if profile exists and create if missing
      const { data: { user } } = await supabase.auth.getUser();
      
      if (user) {
        const { data: existingProfile } = await supabase
          .from("profiles")
          .select("id")
          .eq("id", user.id)
          .single();

        if (!existingProfile) {
          const metadata = user.user_metadata || {};
          
          const { error: insertError } = await supabase.from("profiles").upsert({
            id: user.id,
            email: user.email,
            full_name: metadata.full_name,
            username: metadata.username,
            role: metadata.role || "client",
            // Publisher fields
            website: metadata.website || null,
            niche: metadata.niche || null,
            country: metadata.country || null,
            language: metadata.language || null,
            price_per_link: metadata.pricePerLink ? Number(metadata.pricePerLink) : null,
            // Client fields
            company: metadata.company || null,
            // Writer fields
            specialties: metadata.specialties || null,
            experience: metadata.experience ? Number(metadata.experience) : null,
          });

          if (insertError) {
            console.error("Error creating profile in callback:", insertError);
          }
        }
      }

      const forwardedHost = request.headers.get("x-forwarded-host"); // original origin before load balancer
      const isLocalEnv = process.env.NODE_ENV === "development";
      if (isLocalEnv) {
        // we can be sure that there is no load balancer in between, so no need to watch for X-Forwarded-Host
        return NextResponse.redirect(`${origin}${next}`);
      } else if (forwardedHost) {
        return NextResponse.redirect(`https://${forwardedHost}${next}`);
      } else {
        return NextResponse.redirect(`${origin}${next}`);
      }
    }
  }

  // return the user to an error page with instructions
  return NextResponse.redirect(`${origin}/login?error=auth-code-error`);
}
