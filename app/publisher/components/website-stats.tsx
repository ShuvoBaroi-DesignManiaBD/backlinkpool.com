"use client";

import { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Globe, BarChart3, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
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
import { formatCompactNumber } from "@/lib/utils";
import supabaseClient from "@/lib/supabase/client";

interface WebsiteStatsProps {
  website: any; // Replace with proper type from your mock data
}

export function WebsiteStats({ website }: WebsiteStatsProps) {
  const [earningsData, setEarningsData] = useState<
    { name: string; value: number }[]
  >([]);
  const [ordersData, setOrdersData] = useState<
    { name: string; value: number }[]
  >([]);

  useEffect(() => {
    async function fetchStats() {
      if (!website?.id) return;

      const supabase = supabaseClient();

      const { data: orders, error } = await supabase
        .from("orders")
        .select("price, created_at, status")
        .eq("website_id", website.id)
        .eq("status", "Completed");

      console.log("orders", orders);
      if (error) {
        console.error("Error fetching orders:", error);
        return;
      }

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

      orders?.forEach((order) => {
        const date = new Date(order.created_at);
        const monthIndex = date.getMonth(); // 0-11
        console.log("Date & month", date, monthIndex);

        earningsByMonth[monthIndex] += Number(order.price) || 0;
        ordersByMonth[monthIndex] += 1;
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

    fetchStats();
  }, [website?.id]);

  console.log("website", website, earningsData, ordersData);

  if (!website) {
    return (
      <div className="col-span-full">
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <BarChart3 className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-xl font-medium mb-2">No Website Selected</p>
            <p className="text-muted-foreground text-center max-w-md mb-6">
              Please select a website from the dropdown above to view detailed
              statistics.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Website Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <MetricCard
          title="Domain Authority"
          value={website.domainAuthority}
          description="Higher scores indicate stronger authority"
        />
        <MetricCard
          title="Spam Score"
          value={`${website.spamScore}/100`}
          description="Lower scores are better"
        />
        <MetricCard
          title="Price per Link"
          value={`€${website.pricePerLink}`}
          description="Current price setting"
        />
        <MetricCard
          title="Orders"
          value={website.ordersCompleted}
          description="Total completed orders"
        />
        <MetricCard
          title="Monthly Visitors"
          value={formatCompactNumber(website.monthlyVisitors || 0)}
          description="Estimated monthly traffic"
        />
        <MetricCard
          title="Backlinks"
          value={formatCompactNumber(website.backlinks || 0)}
          description="Total backlinks to domain"
        />
      </div>

      {/* Additional Info */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="md:col-span-1">
          <CardHeader>
            <CardTitle>Website Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h4 className="text-sm font-medium">Status</h4>
              <p className="mt-1">
                <span
                  className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${website.status === "Active" ? "bg-green-100 text-green-800" : website.status === "Pending" ? "bg-yellow-100 text-yellow-800" : "bg-red-100 text-red-800"}`}
                >
                  {website.status}
                </span>
              </p>
            </div>
            <div>
              <h4 className="text-sm font-medium">Niche</h4>
              <p className="mt-1 text-sm">{website.niche}</p>
            </div>
            <div>
              <h4 className="text-sm font-medium">Country</h4>
              <p className="mt-1 text-sm">{website.country}</p>
            </div>
            <div>
              <h4 className="text-sm font-medium">Language</h4>
              <p className="mt-1 text-sm">{website.language}</p>
            </div>
            {website.description && (
              <div>
                <h4 className="text-sm font-medium">Description</h4>
                <p className="mt-1 text-sm text-muted-foreground">
                  {website.description}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Earnings Graph */}
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Earnings</CardTitle>
            <CardDescription>
              Monthly earnings from this website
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
      </div>

      {/* Orders Graph */}
      <Card>
        <CardHeader>
          <CardTitle>Orders History</CardTitle>
          <CardDescription>Monthly orders for this website</CardDescription>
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
    </div>
  );
}

// Additional sub-components
function MetricCard({
  title,
  value,
  description,
}: {
  title: string;
  value: string | number;
  description: string;
}) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        <p className="text-xs text-muted-foreground">{description}</p>
      </CardContent>
    </Card>
  );
}

// Add other sub-components like WebsiteDetailsCard, EarningsChart, OrdersChart
