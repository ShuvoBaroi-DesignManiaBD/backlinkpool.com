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

export default function WriterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  
  return (
    <ProtectedRoute>
      <div className="flex min-h-screen flex-col">
        <DashboardNav />
        <div className="container py-10">
          <div className="flex flex-col space-y-6">
            <div className="mb-8 flex justify-between items-center">
              <div className="space-y-3">
                <h1 className="text-3xl font-bold">Writer Dashboard</h1>
                <p className="text-muted-foreground">
                  Manage your writing assignments and payments
                </p>
              </div>
              {/* {pathname === "/writer/dashboard" && (
                <Button asChild>
                  <Link href="/writer/assignments">
                    <Plus className="mr-2 h-4 w-4" />
                    View Assignments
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