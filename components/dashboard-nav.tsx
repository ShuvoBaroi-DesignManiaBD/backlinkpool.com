"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FileText,
  Globe,
  Home,
  LogOut,
  Menu,
  Package,
  Settings,
  Users,
  Wallet,
  X,
  ChevronDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/components/auth-provider";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const mainNavItems = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/publishers", label: "Publishers" },
  { href: "/clients", label: "Clients" },
  { href: "/writers", label: "Writers" },
  { href: "/pricing", label: "Pricing" },
  { href: "/contact", label: "Contact" },
];

// Add function to generate random vibrant color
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
  return colors[Math.floor(Math.random() * colors.length)];
};

export default function DashboardNav() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const avatarColor = getRandomColor();

  const getNavLinks = () => {
    if (!user) return [];

    switch (user.role) {
      case "publisher":
        return [
          { href: "/publisher/dashboard", label: "Dashboard", icon: Home },
          { href: "/publisher/orders", label: "Orders", icon: Package },
          { href: "/publisher/payments", label: "Payments", icon: Wallet },
          { href: "/publisher/settings", label: "Settings", icon: Settings },
        ];
      case "client":
        return [
          { href: "/client/dashboard", label: "Dashboard", icon: Home },
          {
            href: "/client/publishers",
            label: "Find Publishers",
            icon: Globe,
          },
          { href: "/client/orders", label: "Orders", icon: Package },
          { href: "/client/wallet", label: "Wallets", icon: Wallet },
          { href: "/client/settings", label: "Settings", icon: Settings },
        ];
      case "writer":
        return [
          { href: "/writer/dashboard", label: "Dashboard", icon: Home },
          {
            href: "/writer/assignments",
            label: "Assignments",
            icon: FileText,
          },
          { href: "/writer/payments", label: "Payments", icon: Wallet },
          { href: "/writer/settings", label: "Settings", icon: Settings },
        ];
      case "admin":
        return [
          { href: "/admin/dashboard", label: "Dashboard", icon: Home },
          { href: "/admin/publishers", label: "Publishers", icon: Globe },
          { href: "/admin/clients", label: "Clients", icon: Users },
          { href: "/admin/writers", label: "Writers", icon: FileText },
          { href: "/admin/orders", label: "Orders", icon: Package },
          { href: "/admin/payments", label: "Payments", icon: Wallet },
          { href: "/admin/settings", label: "Settings", icon: Settings },
        ];
      default:
        return [];
    }
  };

  const navLinks = getNavLinks();

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background">
      <div className="container flex h-16 items-center justify-between">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2 font-bold text-xl">
            <Globe className="h-6 w-6" />
            <span>Backlink Marketplace</span>
          </Link>
        </div>

        {/* Main Navigation in center */}
        <nav className="hidden md:flex items-center gap-6">
          {mainNavItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`text-sm font-medium cursor-pointer ${
                pathname === item.href
                  ? "text-primary"
                  : "text-foreground/60 hover:text-foreground"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          {user ? (
            <div className="hidden md:flex items-center gap-4">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    className="flex items-center gap-2 p-0 hover:bg-transparent"
                  >
                    <Avatar className={`h-10 w-10 !${avatarColor}`}>
                      <AvatarFallback
                        className={`text-white text-xl ${avatarColor}`}
                      >
                        {user.name[0].toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <span className="text-sm font-medium">
                      {user?.name || "User"}
                    </span>
                    <ChevronDown className="h-4 w-4" />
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
                      <p className="text-sm font-medium">{user?.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {user?.role}
                      </p>
                    </div>
                  </div>
                  {navLinks.map((link) => (
                    <DropdownMenuItem key={link.href} asChild>
                      <Link
                        href={link.href}
                        className="flex items-center gap-2 w-full cursor-pointer"
                      >
                        <link.icon className="h-4 w-4" />
                        <span>{link.label}</span>
                      </Link>
                    </DropdownMenuItem>
                  ))}
                  <DropdownMenuItem
                    className="text-red-600 focus:text-red-600 cursor-pointer"
                    onSelect={() => logout()}
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          ) : (
            <div className="hidden md:flex items-center gap-4">
              <Button variant="ghost" size="sm" asChild>
                <Link href="/login">Login</Link>
              </Button>
              <Button size="sm" asChild>
                <Link href="/register">Register</Link>
              </Button>
            </div>
          )}
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? (
              <X className="h-6 w-6" />
            ) : (
              <Menu className="h-6 w-6" />
            )}
          </Button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t">
          <div className="container py-4">
            <nav className="flex flex-col space-y-4">
              {mainNavItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`text-sm font-medium ${
                    pathname === item.href
                      ? "text-primary"
                      : "text-foreground/60"
                  }`}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {item.label}
                </Link>
              ))}
              {user && (
                <>
                  <div className="h-px bg-border my-4" />
                  <div className="flex items-center gap-2 px-2">
                    <Avatar className={`h-10 w-10 !${avatarColor}`}>
                      <AvatarFallback
                        className={`text-white text-xl ${avatarColor}`}
                      >
                        {user.name[0].toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col">
                      <p className="text-sm font-medium">{user?.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {user?.role}
                      </p>
                    </div>
                  </div>
                  {navLinks.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      className="flex items-center gap-2 text-sm font-medium text-foreground/60 hover:text-foreground"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      <link.icon className="h-4 w-4" />
                      {link.label}
                    </Link>
                  ))}
                  <Button
                    variant="ghost"
                    className="w-full justify-start text-red-600 hover:text-red-600"
                    onClick={logout}
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    Logout
                  </Button>
                </>
              )}
              {!user && (
                <div className="flex flex-col gap-2 pt-4">
                  <Button variant="ghost" className="w-full" asChild>
                    <Link href="/login">Login</Link>
                  </Button>
                  <Button className="w-full" asChild>
                    <Link href="/register">Register</Link>
                  </Button>
                </div>
              )}
            </nav>
          </div>
        </div>
      )}
    </header>
  );
}
