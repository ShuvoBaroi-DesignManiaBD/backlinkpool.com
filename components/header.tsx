/**
 * Header Component
 *
 * This component provides the main navigation header for the application.
 * It includes:
 * - Logo and brand name
 * - Main navigation menu
 * - User authentication state
 * - Role-based navigation
 * - Mobile-responsive menu
 * - User avatar and dropdown menu
 *
 * Note: This file is marked as deprecated in favor of MainNav component
 *
 * @file components/header.tsx
 * @author Backlink Market
 */

"use client";
// This file is deprecated - using MainNav component instead
import Link from "next/link";
import {
  Globe,
  Menu,
  X,
  LayoutDashboard,
  ShoppingCart,
  CreditCard,
  Settings,
  LogOut,
} from "lucide-react";
import { Button } from "./ui/button";
import { useState } from "react";
import { useAuth } from "./auth-provider";
import { Avatar, AvatarFallback } from "./ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import Image from "next/image";

/**
 * Generates a random vibrant color for user avatars
 * @returns {string} Tailwind CSS class for background color
 */
const getRandomColor = () => {
  const colors = [
    "bg-blue-500",
    "bg-purple-500",
    "bg-green-500",
    "bg-red-500",
    "bg-indigo-500",
    "bg-pink-500",
    "bg-teal-500",
  ];
  console.log(colors[Math.floor(Math.random() * colors.length)]);

  return colors[Math.floor(Math.random() * colors.length)];
};

/**
 * Header Component
 *
 * Provides the main navigation header with responsive design
 * @returns {JSX.Element} Header component
 */
export function Header() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  const avatarColor = getRandomColor();

  /**
   * Generates role-based navigation paths
   * @param {string} path - Base path to append to role
   * @returns {string} Complete path with role prefix
   */
  const getRoleBasedPath = (path: string) => {
    if (!user) return path;

    // Map singular role to plural form for URLs
    const pluralRole = {
      publisher: "publisher",
      client: "client",
      writer: "writer",
      admin: "admin", // admin stays singular
    }[user.role];

    return `/${pluralRole}${path}`;
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background">
      <div className="container flex h-16 items-center justify-between">
        {/* Logo on the left */}
        <div className="flex items-center">
          <Link href="/" className="flex items-center gap-2 font-bold text-xl">
            <Image
              src="/images/logo_black.svg"
              alt="Backlink Marketplace"
              width={250}
              height={32}
            />
          </Link>
        </div>

        {/* Navigation in the center - hidden on mobile */}
        <nav className="hidden md:flex items-center gap-6">
          <Link href="/" className="text-sm font-medium">
            Home
          </Link>
          <Link href="/about" className="text-sm font-medium">
            About
          </Link>
          <Link href="/publishers" className="text-sm font-medium">
            Publishers
          </Link>
          <Link href="/clients" className="text-sm font-medium">
            Clients
          </Link>
          <Link href="/writers" className="text-sm font-medium">
            Writers
          </Link>
          <Link href="/pricing" className="text-sm font-medium">
            Pricing
          </Link>
          <Link href="/contact" className="text-sm font-medium">
            Contact
          </Link>
        </nav>

        {/* Auth buttons or User Avatar on the right */}
        <div className="flex items-center gap-4">
          <div className="hidden md:flex items-center gap-4">
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="default"
                    className="relative h-8 w-8 rounded-full"
                  >
                    <Avatar className={`h-10 w-10 !${avatarColor}`}>
                      <AvatarFallback
                        className={`text-white text-xl ${avatarColor}`}
                      >
                        {user.name[0].toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <div className="flex items-center justify-start gap-2 p-2">
                    <Avatar className={`h-10 w-10 !${avatarColor}`}>
                      <AvatarFallback
                        className={`text-white text-xl ${avatarColor}`}
                      >
                        {user.name[0].toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium">{user.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {user.role}
                      </p>
                    </div>
                  </div>
                  <DropdownMenuItem>
                    <Link
                      href={getRoleBasedPath("/dashboard")}
                      className="w-full flex items-center"
                    >
                      <LayoutDashboard className="mr-2 h-4 w-4" />
                      Dashboard
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    <Link
                      href={getRoleBasedPath("/orders")}
                      className="w-full flex items-center"
                    >
                      <ShoppingCart className="mr-2 h-4 w-4" />
                      Orders
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    <Link
                      href={getRoleBasedPath("/payments")}
                      className="w-full flex items-center"
                    >
                      <CreditCard className="mr-2 h-4 w-4" />
                      Payments
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    <Link
                      href={getRoleBasedPath("/settings")}
                      className="w-full flex items-center"
                    >
                      <Settings className="mr-2 h-4 w-4" />
                      Settings
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => logout()} className="text-red-600 cursor-pointer">
                    <LogOut className="mr-2 h-4 w-4" />
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <>
                <Button variant="ghost" size="sm" asChild>
                  <Link href="/login">Login</Link>
                </Button>
                <Button size="sm" asChild>
                  <Link href="/register">Register</Link>
                </Button>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <Button
            variant="ghost"
            size="sm"
            className="md:hidden"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? (
              <X className="h-6 w-6" />
            ) : (
              <Menu className="h-6 w-6" />
            )}
          </Button>
        </div>
      </div>

      {/* Mobile menu dropdown */}
      {isMobileMenuOpen && (
        <div className="md:hidden border-t bg-background">
          <nav className="flex flex-col p-4">
            <Link
              href="/"
              className="px-4 py-2 text-sm font-medium hover:bg-muted rounded-md"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              Home
            </Link>
            <Link
              href="/about"
              className="px-4 py-2 text-sm font-medium hover:bg-muted rounded-md"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              About
            </Link>
            <Link
              href="/publishers"
              className="px-4 py-2 text-sm font-medium hover:bg-muted rounded-md"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              Publishers
            </Link>
            <Link
              href="/clients"
              className="px-4 py-2 text-sm font-medium hover:bg-muted rounded-md"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              Clients
            </Link>
            <Link
              href="/writers"
              className="px-4 py-2 text-sm font-medium hover:bg-muted rounded-md"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              Writers
            </Link>
            <Link
              href="/pricing"
              className="px-4 py-2 text-sm font-medium hover:bg-muted rounded-md"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              Pricing
            </Link>
            <Link
              href="/contact"
              className="px-4 py-2 text-sm font-medium hover:bg-muted rounded-md"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              Contact
            </Link>
            <div className="border-t mt-4 pt-4 flex flex-col gap-2">
              {user ? (
                <>
                  <Link
                    href={getRoleBasedPath("/dashboard")}
                    className="px-4 py-2 text-sm font-medium hover:bg-muted rounded-md flex items-center"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    <LayoutDashboard className="mr-2 h-4 w-4" />
                    Dashboard
                  </Link>
                  <Link
                    href={getRoleBasedPath("/orders")}
                    className="px-4 py-2 text-sm font-medium hover:bg-muted rounded-md flex items-center"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    <ShoppingCart className="mr-2 h-4 w-4" />
                    Orders
                  </Link>
                  <Link
                    href={getRoleBasedPath("/payments")}
                    className="px-4 py-2 text-sm font-medium hover:bg-muted rounded-md flex items-center"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    <CreditCard className="mr-2 h-4 w-4" />
                    Payments
                  </Link>
                  <Link
                    href={getRoleBasedPath("/settings")}
                    className="px-4 py-2 text-sm font-medium hover:bg-muted rounded-md flex items-center"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    <Settings className="mr-2 h-4 w-4" />
                    Settings
                  </Link>
                  <Button
                    variant="ghost"
                    className="px-4 py-2 text-sm font-medium hover:bg-muted rounded-md text-left text-red-600 flex items-center"
                    onClick={() => {
                      logout();
                      setIsMobileMenuOpen(false);
                    }}
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    Logout
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    variant="ghost"
                    size="sm"
                    asChild
                    className="justify-center"
                  >
                    <Link href="/login">Login</Link>
                  </Button>
                  <Button size="sm" asChild className="justify-center">
                    <Link href="/register">Register</Link>
                  </Button>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}

export default Header;
