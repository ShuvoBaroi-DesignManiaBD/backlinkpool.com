"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Globe,
  Users,
  PenTool,
  FileText,
  CreditCard,
  Settings,
  LogOut,
  ChevronLeft,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/components/auth-provider";
import { useState } from "react";
import Image from "next/image";

const sidebarItems = [
  {
    title: "Dashboard",
    href: "/admin/dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "Publishers",
    href: "/admin/publishers",
    icon: Globe,
  },
  {
    title: "Clients",
    href: "/admin/clients",
    icon: Users,
  },
  {
    title: "Writers",
    href: "/admin/writers",
    icon: PenTool,
  },
  {
    title: "Orders",
    href: "/admin/orders",
    icon: FileText,
  },
  {
    title: "Payments",
    href: "/admin/payments",
    icon: CreditCard,
  },
  {
    title: "Settings",
    href: "/admin/settings",
    icon: Settings,
  },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const { logout } = useAuth();
  const [isCollapsed, setIsCollapsed] = useState(false);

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
            href="/admin/dashboard"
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
            href="/admin/dashboard"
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
        <Button
          variant="ghost"
          className={cn(
            "w-full justify-start text-muted-foreground hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20",
            isCollapsed && "justify-center px-2",
          )}
          onClick={logout}
        >
          <LogOut className="h-5 w-5 mr-2" />
          {!isCollapsed && "Logout"}
        </Button>
      </div>
    </aside>
  );
}
