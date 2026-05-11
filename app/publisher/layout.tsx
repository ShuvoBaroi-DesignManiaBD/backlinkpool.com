"use client";
import { useState } from "react";
import DashboardNav from "@/components/dashboard-nav";
import { DashboardTabs } from "../components/dashboard-tabs";
import ProtectedRoute from "@/components/protected-route";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { usePathname, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Plus } from "lucide-react";
import { mockWebsites } from "@/lib/mock-data";
import { WebsiteStats } from "./components/website-stats";


// No need for chart data generation here as it's moved to the WebsiteStats component

export default function PublisherLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const websiteId = searchParams.get('websiteId');
  
  return (
    <ProtectedRoute>
      <div className="flex min-h-screen flex-col">
        <DashboardNav />
        <div className="container py-10">
          <div className="flex flex-col space-y-6">
            <div className="mb-8 flex justify-between items-center">
              <div>
                <h1 className="text-3xl font-bold">Publisher Dashboard</h1>
                <p className="text-muted-foreground">
                  Manage your websites and backlink orders
                </p>
              </div>
              {/* {pathname === "/publisher/dashboard" && (
                <Button asChild>
                  <Link href="/publisher/websites/new">
                    <Plus className="mr-2 h-4 w-4" />
                    Add Website
                  </Link>
                </Button>
              )} */}
            </div>
            <DashboardTabs />
            {children}
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
