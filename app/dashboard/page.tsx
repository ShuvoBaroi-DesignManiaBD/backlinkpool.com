/**
 * Dashboard Page Component
 *
 * This is the main dashboard page that displays:
 * - User authentication status
 * - Key metrics and statistics
 * - Recent activity feed
 * - Navigation controls
 *
 * The dashboard is currently in demo mode, allowing access without authentication
 * for demonstration purposes.
 *
 * @file app/dashboard/page.tsx
 * @author Backlink Market
 */

"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useAuth } from "@/components/auth-provider";
import { useRouter } from "next/navigation";

/**
 * Dashboard Page Component
 *
 * Displays the main dashboard interface with:
 * - Authentication status and controls
 * - Key performance metrics
 * - Recent activity feed
 *
 * @returns {JSX.Element} Dashboard page component
 */
export default function DashboardPage() {
  // Get authentication state and user data
  const { user, isAuthenticated, logout } = useAuth();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  /**
   * Handles user logout
   * - Sets loading state
   * - Calls logout function
   * - Redirects to login page
   */
  const handleLogout = async () => {
    setIsLoading(true);
    await logout();
    // router.push("/login"); // Handled by logout or we can redirect
  };

  /**
   * Handles user login navigation
   * - Redirects to login page
   */
  const handleLogin = () => {
    router.push("/login");
  };

  return (
    <div className="container py-10">
      {/* Demo Mode Notice */}
      <div className="rounded-md border border-yellow-400 bg-yellow-50 p-4 text-sm text-yellow-800 mb-6">
        <p className="font-medium">Demo Mode</p>
        <p>
          The dashboard is currently accessible without authentication for
          demonstration purposes.
        </p>
        {!isAuthenticated && (
          <p className="mt-2">
            You can{" "}
            <Link href="/login" className="font-medium underline">
              login
            </Link>{" "}
            or{" "}
            <Link href="/register" className="font-medium underline">
              register
            </Link>{" "}
            to test the authentication flow.
          </p>
        )}
      </div>

      {/* Header Section */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          {isAuthenticated ? (
            <p className="text-muted-foreground">
              Welcome back, {user?.username || "User"}
            </p>
          ) : (
            <p className="text-muted-foreground">Welcome to your dashboard</p>
          )}
        </div>
        <div className="flex gap-4">
          <Button variant="outline" asChild>
            <Link href="/">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Home
            </Link>
          </Button>

          {isAuthenticated ? (
            <Button
              variant="destructive"
              onClick={handleLogout}
              disabled={isLoading}
            >
              {isLoading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : null}
              {isLoading ? "Logging out..." : "Logout"}
            </Button>
          ) : (
            <Button onClick={handleLogin}>Login</Button>
          )}
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {/* Active Campaigns Card */}
        <Card>
          <CardHeader>
            <CardTitle>Active Campaigns</CardTitle>
            <CardDescription>
              Your current link building campaigns
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-center py-6">
              <p className="text-3xl font-bold">3</p>
              <p className="text-sm text-muted-foreground mt-1">
                Active campaigns
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Backlinks Card */}
        <Card>
          <CardHeader>
            <CardTitle>Backlinks</CardTitle>
            <CardDescription>
              Total backlinks acquired this month
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-center py-6">
              <p className="text-3xl font-bold">12</p>
              <p className="text-sm text-muted-foreground mt-1">
                Backlinks this month
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Traffic Card */}
        <Card>
          <CardHeader>
            <CardTitle>Traffic</CardTitle>
            <CardDescription>Organic traffic increase</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-center py-6">
              <p className="text-3xl font-bold">+24%</p>
              <p className="text-sm text-muted-foreground mt-1">
                Compared to last month
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity Section */}
      <div className="mt-8">
        <h2 className="text-2xl font-bold mb-4">Recent Activity</h2>
        <Card>
          <CardContent className="p-0">
            <div className="divide-y">
              {[
                {
                  date: "Today",
                  action: "New backlink acquired from example.com",
                },
                { date: "Yesterday", action: "Campaign report generated" },
                { date: "3 days ago", action: "New outreach emails sent (15)" },
                { date: "1 week ago", action: "Campaign strategy updated" },
              ].map((item, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-4"
                >
                  <div>
                    <p>{item.action}</p>
                    <p className="text-sm text-muted-foreground">{item.date}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
