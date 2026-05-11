"use client";

import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  LayoutDashboard,
  Globe,
  ShoppingCart,
  CreditCard,
  Settings,
} from "lucide-react";

const tabItems = [
  {
    href: "/publishers",
    label: "Overview",
    icon: LayoutDashboard,
  },
  {
    href: "/publisher/orders",
    label: "Orders",
    icon: ShoppingCart,
  },
  {
    href: "/publisher/websites",
    label: "My Websites",
    icon: Globe,
  },
  {
    href: "/publisher/payments",
    label: "Payments",
    icon: CreditCard,
  },
  {
    href: "/publisher/settings",
    label: "Settings",
    icon: Settings,
  },
];

export function TabNav() {
  const pathname = usePathname();
  const router = useRouter();

  const handleTabClick = (href: string) => {
    router.push(href);
  };

  return (
    <nav className="flex space-x-4 lg:space-x-6 mx-4">
      {tabItems.map((item) => {
        const Icon = item.icon;
        const isActive = pathname === item.href;
        return (
          <Button
            key={item.href}
            variant="ghost"
            className={cn(
              "flex items-center text-sm font-medium transition-colors hover:text-primary",
              isActive
                ? "text-primary border-b-2 border-primary rounded-none"
                : "text-muted-foreground"
            )}
            onClick={() => handleTabClick(item.href)}
          >
            <Icon className="mr-2 h-4 w-4" />
            {item.label}
          </Button>
        );
      })}
    </nav>
  );
}
