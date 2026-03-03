"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Globe,
  Briefcase,
  FileText,
  Wallet,
  Settings,
  LogOut,
  ChevronLeft,
  Search,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/components/auth-provider";
import { useState, useEffect } from "react";
import Image from "next/image";
import { Progress } from "@/components/ui/progress";

const sidebarItems = [
  {
    title: "Search for sites",
    href: "/client/publishers",
    icon: Search,
  },
  {
    title: "Dashboard",
    href: "/client/dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "My projects",
    href: "/client/projects",
    icon: Briefcase,
  },
  {
    title: "Orders",
    href: "/client/orders",
    icon: FileText,
  },
  {
    title: "Wallet",
    href: "/client/wallet",
    icon: Wallet,
  },
  {
    title: "Settings",
    href: "/client/settings",
    icon: Settings,
  },
];

import { Badge } from "@/components/ui/badge";

export function ClientSidebar() {
  const pathname = usePathname();
  const { user, logout, supabase } = useAuth();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [projectCount, setProjectCount] = useState(0);

  useEffect(() => {
    async function fetchProjectCount() {
      if (!user) return;
      
      const { count, error } = await supabase
        .from("projects")
        .select("*", { count: "exact", head: true })
        .eq("owner_id", user.id);
        
      if (!error) {
        setProjectCount(count || 0);
      }
    }
    
    fetchProjectCount();
  }, [user, supabase]);

  const PLAN_LIMITS: Record<string, number> = {
    starter: 3,
    professional: 10,
    enterprise: Infinity,
  };
  
  const plan = user?.subscription_plan || "starter";
  const limit = PLAN_LIMITS[plan] || 3;
  const isUnlimited = limit === Infinity;
  const usagePercent = isUnlimited ? 0 : Math.min((projectCount / limit) * 100, 100);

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
            href="/client/dashboard"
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
            href="/client/dashboard"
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
          {sidebarItems.map((item, index) => {
            const isActive =
              pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link
                key={index}
                href={item.href}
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
        {!isCollapsed && user?.role === "client" && (
          <div className="mb-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-muted-foreground uppercase">
                Subscription
              </span>
              <Badge variant="outline" className="text-[10px] h-5 capitalize">
                {user.subscription_status || "Active"}
              </Badge>
            </div>
            <div className="bg-muted/50 rounded-lg p-3 border">
              <div className="font-medium capitalize mb-2">
                {user.subscription_plan || "Starter"} Plan
              </div>
              
              <div className="space-y-1 mb-3">
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Projects</span>
                  <span>{projectCount} / {isUnlimited ? '∞' : limit}</span>
                </div>
                {!isUnlimited && <Progress value={usagePercent} className="h-1.5" />}
              </div>

              <Button
                variant="link"
                className="h-auto p-0 text-xs text-primary"
                asChild
              >
                <Link href="/client/subscription">Manage Subscription</Link>
              </Button>
            </div>
          </div>
        )}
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
