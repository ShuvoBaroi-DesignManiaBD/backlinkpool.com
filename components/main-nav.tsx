"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Globe, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/components/auth-provider";
import { cn } from "@/lib/utils";
import { ThemeSwitcher } from "./theme-switcher";

export default function MainNav() {
  const pathname = usePathname();
  const { user, isAuthenticated } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  const getDashboardLink = () => {
    if (!user) return "/dashboard";

    switch (user.role) {
      case "publisher":
        return "/publisher/dashboard";
      case "client":
        return "/client/dashboard";
      case "writer":
        return "/writer/dashboard";
      case "admin":
        return "/admin/dashboard";
      default:
        return "/dashboard";
    }
  };

  return (
    <div className="sticky top-0 z-40 w-full bg-background">
      {/* Menu in the middle */}
      <nav className="flex-1 flex items-center justify-center">
        <ul className="flex items-center gap-6">
          <li>
            <Link
              href="/"
              className={cn(
                "text-sm font-medium transition-colors hover:text-primary",
                pathname === "/" ? "text-primary" : "text-muted-foreground"
              )}
            >
              Home
            </Link>
          </li>
          <li>
            <Link
              href="/about"
              className={cn(
                "text-sm font-medium transition-colors hover:text-primary",
                pathname === "/about" ? "text-primary" : "text-muted-foreground"
              )}
            >
              About
            </Link>
          </li>
          <li>
            <Link
              href="/publishers"
              className={cn(
                "text-sm font-medium transition-colors hover:text-primary",
                pathname.startsWith("/publishers")
                  ? "text-primary"
                  : "text-muted-foreground"
              )}
            >
              Publishers
            </Link>
          </li>
          <li>
            <Link
              href="/clients"
              className={cn(
                "text-sm font-medium transition-colors hover:text-primary",
                pathname.startsWith("/clients")
                  ? "text-primary"
                  : "text-muted-foreground"
              )}
            >
              Clients
            </Link>
          </li>
          <li>
            <Link
              href="/writers"
              className={cn(
                "text-sm font-medium transition-colors hover:text-primary",
                pathname.startsWith("/writers")
                  ? "text-primary"
                  : "text-muted-foreground"
              )}
            >
              Writers
            </Link>
          </li>
          <li>
            <Link
              href="/pricing"
              className={cn(
                "text-sm font-medium transition-colors hover:text-primary",
                pathname === "/pricing"
                  ? "text-primary"
                  : "text-muted-foreground"
              )}
            >
              Pricing
            </Link>
          </li>
          <li>
            <Link
              href="/contact"
              className={cn(
                "text-sm font-medium transition-colors hover:text-primary",
                pathname === "/contact"
                  ? "text-primary"
                  : "text-muted-foreground"
              )}
            >
              Contact
            </Link>
          </li>
        </ul>
      </nav>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t">
          <div className="container py-4 space-y-4">
            <nav className="flex flex-col space-y-4">
              <Link
                href="/"
                className={`text-sm font-medium ${
                  pathname === "/" ? "text-primary" : "text-foreground/60"
                }`}
                onClick={() => setMobileMenuOpen(false)}
              >
                Home
              </Link>
              <Link
                href="/about"
                className={`text-sm font-medium ${
                  pathname === "/about" ? "text-primary" : "text-foreground/60"
                }`}
                onClick={() => setMobileMenuOpen(false)}
              >
                About
              </Link>
              <Link
                href="/pricing"
                className={`text-sm font-medium ${
                  pathname === "/pricing"
                    ? "text-primary"
                    : "text-foreground/60"
                }`}
                onClick={() => setMobileMenuOpen(false)}
              >
                Pricing
              </Link>
              {isAuthenticated && (
                <Link
                  href={getDashboardLink()}
                  className={`text-sm font-medium ${
                    pathname.includes("/dashboard")
                      ? "text-primary"
                      : "text-foreground/60"
                  }`}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Dashboard
                </Link>
              )}
            </nav>
            <div className="flex flex-col space-y-2">
              {isAuthenticated ? (
                <>
                  <Button variant="outline" asChild className="w-full">
                    <Link
                      href={getDashboardLink()}
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      Dashboard
                    </Link>
                  </Button>
                  <Button asChild className="w-full">
                    <Link
                      href="/logout"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      Logout
                    </Link>
                  </Button>
                </>
              ) : (
                <>
                  <Button variant="outline" asChild className="w-full">
                    <Link
                      href="/login"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      Login
                    </Link>
                  </Button>
                  <Button asChild className="w-full">
                    <Link
                      href="/register"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      Register
                    </Link>
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
