import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) =>
            request.cookies.set(name, value),
          );

          supabaseResponse = NextResponse.next({
            request,
          });

          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  // Do not run Supabase code to update session if we are already on a public route and no cookie is present?
  // Actually, getUser() will check the token.
  // IMPORTANT: You *must* return the supabaseResponse object as it contains the fresh cookies

  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Protected routes logic
  const isAuthPage =
    request.nextUrl.pathname === "/login" ||
    request.nextUrl.pathname === "/register" ||
    request.nextUrl.pathname === "/forget-password";

  const isPublicPage =
    request.nextUrl.pathname === "/" ||
    request.nextUrl.pathname === "/about" ||
    request.nextUrl.pathname === "/contact" ||
    request.nextUrl.pathname === "/pricing" ||
    request.nextUrl.pathname === "/publishers" ||
    request.nextUrl.pathname === "/clients" ||
    request.nextUrl.pathname === "/writers" ||
    request.nextUrl.pathname === "/privacy-policy" ||
    request.nextUrl.pathname === "/terms" ||
    request.nextUrl.pathname === "/not-found" ||
    request.nextUrl.pathname === "/verify" ||
    request.nextUrl.pathname === "/verify-email" ||
    request.nextUrl.pathname === "/auth/callback" ||
    request.nextUrl.pathname.startsWith("/images") || // images are public
    request.nextUrl.pathname.startsWith("/api"); // api might be protected but handled separately?

  if (!user && !isAuthPage && !isPublicPage) {
    // no user, potentially respond by redirecting the user to the login page
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  // Redirect to dashboard if accessing auth pages while logged in
  if (user && isAuthPage) {
    // We need to fetch the role to know where to redirect.
    // Accessing public.profiles in middleware might be too heavy or not possible (middleware edge runtime).
    // We can use metadata.
    const role = user.user_metadata?.role || "client";
    const url = request.nextUrl.clone();
    url.pathname = `/${role}/dashboard`;
    return NextResponse.redirect(url);
  }

  return supabaseResponse;
}
