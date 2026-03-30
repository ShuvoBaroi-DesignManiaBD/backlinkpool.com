"use client";

import Link from "next/link";
import { usePathname, useSearchParams, useRouter } from "next/navigation";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/components/auth-provider";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Globe, Plus, TrendingUp, BarChart3 } from "lucide-react";
import { useState, useEffect } from "react";
import { mockWebsites } from "@/lib/mock-data";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend,
} from "recharts";
import { generateChartData } from "@/lib/chart-utils";

export function DashboardTabs() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user } = useAuth();
  const websiteId = searchParams.get("websiteId");

  // Initialize with websiteId from URL or first website if none is selected
  const [selectedWebsiteId, setSelectedWebsiteId] = useState<string | null>(
    websiteId || (mockWebsites.length > 0 ? mockWebsites[0].id : null)
  );

  // Generate mock data for charts
  const earningsData = generateChartData(12, 100, 1000);
  const ordersData = generateChartData(12, 5, 30);

  // Update selected website when URL param changes or set first website if none is selected
  useEffect(() => {
    if (websiteId) {
      setSelectedWebsiteId(websiteId);
    } else if (mockWebsites.length > 0 && !selectedWebsiteId) {
      // Auto-select first website and update URL if no website is selected
      const firstWebsiteId = mockWebsites[0].id;
      setSelectedWebsiteId(firstWebsiteId);

      // Update URL with the first website ID
      if (pathname.includes("/publisher/")) {
        const params = new URLSearchParams(searchParams.toString());
        params.set("websiteId", firstWebsiteId);
        router.push(`${pathname}?${params.toString()}`);
      }
    }
  }, [websiteId, pathname, searchParams, router, selectedWebsiteId]);

  // Handle website selection change
  const handleWebsiteChange = (value: string) => {
    setSelectedWebsiteId(value);
    if (pathname.includes("/publisher/")) {
      // Create a new URL with the current pathname and updated websiteId parameter
      const params = new URLSearchParams(searchParams.toString());
      params.set("websiteId", value);
      router.push(`${pathname}?${params.toString()}`);
    }
  };

  const getTabs = () => {
    if (!user) return [];

    const publisherType = user.publisher_type?.toLowerCase() || "freelancer";

    switch (user.role) {
      case "publisher":
        const publisherTabs = [
          {
            title: "Overview",
            value: "overview",
            href: "/publisher/dashboard",
            show: true,
          },
          {
            title: "Website Stats",
            value: "website-stats",
            href: "/publisher/website-stats",
            show: publisherType !== "freelancer",
          },
          {
            title: "Packages",
            value: "packages",
            href: "/publisher/packages",
            show: publisherType === "freelancer",
          },
          {
            title: "Orders",
            value: "orders",
            href: "/publisher/orders",
            show: true,
          },
          {
            title: "My Websites",
            value: "websites",
            href: "/publisher/websites",
            show: true,
          },
          {
            title: "Payments",
            value: "payments",
            href: "/publisher/payments",
            show: true,
          },
          {
            title: "Settings",
            value: "settings",
            href: "/publisher/settings",
            show: true,
          },
        ];
        return publisherTabs.filter((t) => t.show);
      case "client":
        return [
          {
            title: "Overview",
            value: "overview",
            href: "/client/dashboard",
          },
          {
            title: "Projects", // New Projects tab
            value: "projects",
            href: "/client/projects",
          },
          {
            title: "Find Publishers",
            value: "publishers",
            href: "/client/publishers",
          },
          {
            title: "My Orders",
            value: "orders",
            href: "/client/orders",
          },
          // {
          //   title: "Payments",
          //   value: "payments",
          //   href: "/client/payments",
          // },
          {
            title: "Wallet",
            value: "wallet",
            href: "/client/wallet",
          },
          {
            title: "Settings",
            value: "settings",
            href: "/client/settings",
          },
        ];
      case "writer":
        return [
          {
            title: "Overview",
            value: "overview",
            href: "/writer/dashboard",
          },
          {
            title: "Assignments",
            value: "assignments",
            href: "/writer/assignments",
          },
          {
            title: "Payments",
            value: "payments",
            href: "/writer/payments",
          },
          {
            title: "Settings",
            value: "settings",
            href: "/writer/settings",
          },
        ];
      default:
        return [];
    }
  };

  const tabs = getTabs();
  const currentTab =
    tabs.find((tab) => pathname === tab.href)?.value || "overview";

  // Show website controls for all publisher pages except for freelancers
  const publisherType = user?.publisher_type?.toLowerCase() || "freelancer";
  const showWebsiteControls =
    user?.role === "publisher" && pathname.includes("/publisher/") && publisherType !== "freelancer";
  const canAddWebsite = publisherType !== "freelancer" && (publisherType === "agency" || (publisherType === "company" && mockWebsites.length === 0));

  // Show Add Project button for client pages
  const showAddProjectButton =
    user?.role === "client" && pathname.includes("/client/");

  return (
    <div className="space-y-6">
      <Tabs value={currentTab} className="space-y-4">
        <div className="flex items-center justify-between">
          <TabsList>
            {tabs.map((tab) => (
              <TabsTrigger key={tab.value} value={tab.value} asChild>
                <Link href={tab.href}>{tab.title}</Link>
              </TabsTrigger>
            ))}
          </TabsList>

          {showWebsiteControls && (
            <div className="flex items-center space-x-2">
              <div className="w-64">
                <Select
                  value={selectedWebsiteId || ""}
                  onValueChange={handleWebsiteChange}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select a website" />
                  </SelectTrigger>
                  <SelectContent>
                    {mockWebsites.map((website) => (
                      <SelectItem key={website.id} value={website.id}>
                        <div className="flex items-center">
                          <Globe className="mr-2 h-4 w-4 text-muted-foreground" />
                          {website.name}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              {canAddWebsite && (
                <Button asChild size="sm">
                  <Link href="/publisher/websites/new">
                    <Plus className="mr-1 h-4 w-4" /> Add Website
                  </Link>
                </Button>
              )}
            </div>
          )}

          {showAddProjectButton && (
            <div className="flex items-center">
              <Button asChild size="sm">
                <Link href="/client/projects/new">
                  <Plus className="mr-1 h-4 w-4" /> Add Project
                </Link>
              </Button>
            </div>
          )}
        </div>
      </Tabs>

      {/* Earnings and Orders Graphs Section */}
    </div>
  );
}
