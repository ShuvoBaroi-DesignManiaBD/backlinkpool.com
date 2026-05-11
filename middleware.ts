/**
 * Middleware for handling authentication and route protection
 *
 * This middleware handles:
 * - Authentication state verification
 * - Route protection based on user roles
 * - Redirects for authenticated/unauthenticated users
 * - Public route access control
 *
 * @file middleware.ts
 * @author Backlink Market
 */

import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Middleware function that handles authentication and route protection
 * @param request - The incoming request object
 * @returns NextResponse - Response object with appropriate redirects or continuation
 */
export function middleware(request: NextRequest) {
  // Get current user from cookies
  const currentUser = request.cookies.get("user")?.value;

  // Define authentication pages
  const isAuthPage =
    request.nextUrl.pathname === "/login" ||
    request.nextUrl.pathname === "/register";

  // Define public pages that don't require authentication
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
    request.nextUrl.pathname === "/not-found";

  // Redirect to login if accessing protected route without authentication
  if (!currentUser && !isAuthPage && !isPublicPage) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // Redirect to appropriate dashboard if accessing auth pages while logged in
  if (currentUser && isAuthPage) {
    try {
      const userData = JSON.parse(currentUser);
      const role = userData.role;
      return NextResponse.redirect(new URL(`/${role}/dashboard`, request.url));
    } catch {
      // Handle invalid user data by clearing cookie and redirecting to login
      const response = NextResponse.redirect(new URL("/login", request.url));
      response.cookies.delete("user");
      return response;
    }
  }

  return NextResponse.next();
}

/**
 * Configuration for middleware matcher
 * Excludes static files, images, and public assets from middleware processing
 */
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    "/((?!_next/static|_next/image|favicon.ico|public).*)",
  ],
};
