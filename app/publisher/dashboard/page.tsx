/**
 * Publisher Dashboard Page Component
 *
 * This is the main dashboard for publishers who want to sell backlinks.
 * It provides:
 * - Overview of earnings and website performance
 * - Website management and statistics
 * - Order tracking and management
 * - Payment history and processing
 *
 * The dashboard uses a responsive grid layout with animated cards
 * and includes mock data for demonstration purposes.
 *
 * @file app/publisher/dashboard/page.tsx
 * @author Backlink Market
 */

"use client";

import type React from "react";

import { useState, useEffect } from "react";
import Link from "next/link";
import { DollarSign, LinkIcon, Package, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useAuth } from "@/components/auth-provider";
import { motion } from "framer-motion";
import { AnimatedCard } from "@/components/animated-layout";
import { staggerContainer } from "@/lib/animations";
import { useRouter } from "next/navigation";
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
import { getPublisherWebsites } from "@/app/actions/websites";
import { getOrders } from "@/app/actions/publisher/getOrders";

/**
 * Publisher Dashboard Component
 *
 * Provides a comprehensive dashboard for publishers to:
 * - View earnings and performance metrics
 * - Manage websites and track their statistics
 * - Monitor orders and their status
 * - Track payments and revenue
 *
 * Features:
 * - Responsive grid layout with animated cards
 * - Website selection and filtering
 * - Order management and tracking
 * - Payment history and processing
 * - Access control for publisher role
 *
 * @returns {JSX.Element} Publisher dashboard component
 */
export default function PublisherDashboard() {
  // Get user data from auth context
  const { user } = useAuth();
  const router = useRouter();

  // State declarations
  const [hasAccess, setHasAccess] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [websites, setWebsites] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [earningsData, setEarningsData] = useState<
    { name: string; value: number }[]
  >([]);
  const [ordersData, setOrdersData] = useState<
    { name: string; value: number }[]
  >([]);

  useEffect(() => {
    async function loadData() {
      if (user && user.role === "publisher") {
        setHasAccess(true);
        try {
          const [websitesRes, ordersDataRes] = await Promise.all([
            getPublisherWebsites(),
            getOrders({ id: user.id, type: "dashboard" }),
          ]);

          if (websitesRes.websites) {
            setWebsites(websitesRes.websites);
          }
          if (ordersDataRes) {
            setOrders(ordersDataRes);

            // Initialize arrays for 12 months
            const months = [
              "Jan",
              "Feb",
              "Mar",
              "Apr",
              "May",
              "Jun",
              "Jul",
              "Aug",
              "Sep",
              "Oct",
              "Nov",
              "Dec",
            ];
            const earningsByMonth = new Array(12).fill(0);
            const ordersByMonth = new Array(12).fill(0);

            ordersDataRes.forEach((order: any) => {
              if (
                order.status?.toLowerCase() === "completed" ||
                order.status?.toLowerCase() === "published"
              ) {
                const date = new Date(order.created_at);
                const monthIndex = date.getMonth(); // 0-11

                earningsByMonth[monthIndex] += Number(order.price) || 0;
                ordersByMonth[monthIndex] += 1;
              }
            });

            const newEarningsData = months.map((month, index) => ({
              name: month,
              value: earningsByMonth[index],
            }));

            const newOrdersData = months.map((month, index) => ({
              name: month,
              value: ordersByMonth[index],
            }));

            setEarningsData(newEarningsData);
            setOrdersData(newOrdersData);
          }
        } catch (error) {
          console.error("Error fetching dashboard data:", error);
        } finally {
          setIsLoading(false);
        }
      } else {
        setHasAccess(false);
        setIsLoading(false);
      }
    }

    if (user !== undefined) {
      loadData();
    }
  }, [user?.id]);

  console.log("orders", orders);
  console.log("websites", websites);
  // Calculate stats
  const completedOrders = orders.filter(
    (o) =>
      o.status?.toLowerCase() === "completed" ||
      o.status?.toLowerCase() === "published",
  );

  const totalEarnings = completedOrders.reduce(
    (total, order) => total + (Number(order.price) || 0),
    0,
  );

  const pendingOrders = orders.filter(
    (order) =>
      order.status?.toLowerCase() === "processing" ||
      order.status?.toLowerCase() === "ready to publish" ||
      order.status?.toLowerCase() === "pending",
  ).length;

  const publishedLinks = completedOrders.reduce(
    (total, order) => total + (Number(order.guest_posts) || 0),
    0,
  );

  const activeWebsites = websites.filter(
    (w) => w.status?.toLowerCase() === "active",
  ).length;
  const pendingWebsites = websites.filter(
    (w) => w.status?.toLowerCase() === "pending",
  ).length;

  // Access control - redirect if not a publisher
  if (!hasAccess && !isLoading) {
    return (
      <motion.div
        className="flex h-screen items-center justify-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <p>
          You don&apos;t have access to this page. Please login as a publisher.
        </p>
      </motion.div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <p className="text-muted-foreground">Loading dashboard data...</p>
      </div>
    );
  }

  return (
    <motion.div
      variants={staggerContainer}
      initial="initial"
      animate="animate"
      className="space-y-4"
    >
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">
          Publisher Dashboard
        </h1>
        <p className="text-muted-foreground">
          Manage your websites and backlink orders
        </p>
      </div>

      {/* Metrics Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <AnimatedCard>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Total Earnings
              </CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">€{totalEarnings}</div>
              <p className="text-xs text-muted-foreground">
                +20% from last month
              </p>
            </CardContent>
          </Card>
        </AnimatedCard>
        <AnimatedCard>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Active Websites
              </CardTitle>
              <Globe className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{activeWebsites}</div>
              <p className="text-xs text-muted-foreground">
                {pendingWebsites} pending approval
              </p>
            </CardContent>
          </Card>
        </AnimatedCard>
        <AnimatedCard>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Pending Orders
              </CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{pendingOrders}</div>
              <p className="text-xs text-muted-foreground">
                {pendingOrders} orders waiting for action
              </p>
            </CardContent>
          </Card>
        </AnimatedCard>
        <AnimatedCard>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Published Links
              </CardTitle>
              <LinkIcon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{publishedLinks}</div>
              <p className="text-xs text-muted-foreground">
                Total links published
              </p>
            </CardContent>
          </Card>
        </AnimatedCard>
      </div>

      {/* Earnings and Orders Graphs Section */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Earnings Overview</CardTitle>
            <CardDescription>
              Monthly earnings from all websites
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={earningsData}
                  margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip formatter={(value) => [`€${value}`, "Earnings"]} />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="value"
                    stroke="#8884d8"
                    activeDot={{ r: 8 }}
                    name="Earnings"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
        <AnimatedCard className="col-span-3">
          <Card>
            <CardHeader>
              <CardTitle>Orders Overview</CardTitle>
              <CardDescription>
                Monthly orders across all websites
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={ordersData}
                    margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip formatter={(value) => [value, "Orders"]} />
                    <Legend />
                    <Bar dataKey="value" fill="#82ca9d" name="Orders" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </AnimatedCard>
      </div>
    </motion.div>
  );
}
