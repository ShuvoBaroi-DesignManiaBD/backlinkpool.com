"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  LayoutDashboard,
  Globe,
  Briefcase,
  FileText,
  Wallet,
  Settings,
  LogOut,
  ChevronLeft,
  Package,
  BarChart3,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/components/auth-provider";
import { useState, useEffect } from "react";
import Image from "next/image";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";

export function PublisherSidebar() {
  const pathname = usePathname();
  const { user, logout, supabase } = useAuth();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const searchParams = useSearchParams();
  const websiteId = searchParams.get("websiteId");

  const publisherType = user?.publisher_type?.toLowerCase() || "freelancer";
  console.log(user);
  
  const sidebarItems = [
    {
      title: "Dashboard",
      href: "/publisher/dashboard",
      icon: LayoutDashboard,
      show: true,
    },
    {
      title: "Website Stats",
      href: "/publisher/website-stats",
      icon: BarChart3,
      show: true,
    },
    {
      title: "Packages",
      href: "/publisher/packages",
      icon: Package,
      show: true,
    },
    {
      title: "Orders",
      href: "/publisher/orders",
      icon: Package,
      show: true,
    },
    {
      title: "My Websites",
      href: "/publisher/websites",
      icon: Globe,
      show: true,
    },
    {
      title: "Payments",
      href: "/publisher/payments",
      icon: Wallet,
      show: true,
    },
    {
      title: "Payouts",
      href: "/publisher/payout",
      icon: Wallet,
      show: true,
    },
    {
      title: "Settings",
      href: "/publisher/settings",
      icon: Settings,
      show: true,
    },
  ];

  const visibleItems = sidebarItems.filter((item) => item.show);

  return (
    <aside
      className={cn(
        "relative hidden h-full border-r bg-white dark:bg-zinc-950 md:flex md:flex-col transition-all duration-300 ease-in-out z-50",
        isCollapsed ? "w-[80px]" : "w-[280px]",
      )}
    >
      <div className="flex h-16 items-center justify-between px-6 border-b">
        {!isCollapsed && (
          <Link
            href={websiteId ? `/publisher/dashboard?websiteId=${websiteId}` : "/publisher/dashboard"} 
            className="flex items-center gap-2 font-bold text-lg text-primary truncate"
          >
            <Image
              src="/images/logo_black.svg"
              alt="Backlink Marketplace"
              width={250}
              height={32}
            />
          </Link>
        )}
        {isCollapsed && (
          <Link
            href={websiteId ? `/publisher/dashboard?websiteId=${websiteId}` : "/publisher/dashboard"}
            className="flex items-center justify-center w-full"
          >
            <Image
              src="/images/favicon.svg"
              alt="Backlink Marketplace"
              width={48}
              height={48}
            />
          </Link>
        )}
        <Button
          variant="ghost"
          size="icon"
          className="absolute -right-3 top-20 h-6 w-6 rounded-full border bg-background shadow-md"
          onClick={() => setIsCollapsed(!isCollapsed)}
        >
          <ChevronLeft
            className={cn(
              "h-4 w-4 transition-transform",
              isCollapsed && "rotate-180",
            )}
          />
        </Button>
      </div>

      <div className="flex-1 overflow-auto py-6">
        <nav className="grid gap-1 px-3">
          {visibleItems.map((item, index) => {
            const isActive =
              pathname === item.href || pathname.startsWith(item.href + "/");
            // Append websiteId to href if it exists
            const href = websiteId ? `${item.href}?websiteId=${websiteId}` : item.href;
            
            return (
              <Link
                key={index}
                href={href}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-secondary/10 text-secondary dark:bg-blue-950/50 dark:text-blue-400"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                  isCollapsed && "justify-center px-2",
                )}
                title={isCollapsed ? item.title : undefined}
              >
                <item.icon
                  className={cn("h-5 w-5", isActive && "text-secondary")}
                />
                {!isCollapsed && <span>{item.title}</span>}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="border-t p-4">
        {/* Publisher specific footer content if needed */}
        {/* <Button
          variant="ghost"
          className={cn(
            "w-full justify-start text-muted-foreground hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20",
            isCollapsed && "justify-center px-2",
          )}
          onClick={logout}
        >
          <LogOut className="h-5 w-5 mr-2" />
          {!isCollapsed && "Logout"}
        </Button> */}
      </div>
    </aside>
  );
}
