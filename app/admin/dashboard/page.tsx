"use client";

import { useState } from "react";
import Link from "next/link";
import { DollarSign, Globe, Package, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useAuth } from "@/components/auth-provider";

/**
 * Mock data for marketplace orders
 */
const mockOrders = [
  {
    id: "ORD-001",
    clientName: "Sarah's SEO Agency",
    publisherName: "Tech Insights Blog",
    status: "Processing",
    date: "2023-05-15",
    price: 50,
    contentStatus: "Writing in progress",
  },
  {
    id: "ORD-002",
    clientName: "Digital Marketing Pro",
    publisherName: "Health & Wellness Today",
    status: "Ready to Publish",
    date: "2023-05-12",
    price: 50,
    contentStatus: "Ready for review",
  },
  {
    id: "ORD-003",
    clientName: "SEO Masters",
    publisherName: "Finance Matters",
    status: "Published",
    date: "2023-05-10",
    price: 50,
    contentStatus: "Published",
  },
];

export default function AdminDashboard() {
  const { user } = useAuth();

  if (!user || user.role !== "admin") {
    return (
      <div className="flex h-screen items-center justify-center">
        <p>You don't have access to this page. Please login as an admin.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col space-y-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Admin Dashboard</h1>
        <p className="text-muted-foreground">Manage the backlink marketplace</p>
      </div>

      <div className="space-y-4">
        {/* Metrics Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Total Revenue
              </CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">€150</div>
              <p className="text-xs text-muted-foreground">
                +50% from last month
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Active Publishers
              </CardTitle>
              <Globe className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">2</div>
              <p className="text-xs text-muted-foreground">
                1 pending review
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Active Clients
              </CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">2</div>
              <p className="text-xs text-muted-foreground">
                3 orders placed
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Pending Orders
              </CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">2</div>
              <p className="text-xs text-muted-foreground">
                Awaiting action
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Recent Orders and Pending Reviews */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
          <Card className="col-span-4">
            <CardHeader>
              <CardTitle>Recent Orders</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-8">
                {mockOrders.map((order) => (
                  <div key={order.id} className="flex items-center">
                    <div className="space-y-1">
                      <p className="text-sm font-medium leading-none">
                        {order.clientName} → {order.publisherName}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Order {order.id}
                      </p>
                    </div>
                    <div className="ml-auto flex items-center gap-2">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          order.status === "Published"
                            ? "bg-green-100 text-green-800"
                            : order.status === "Ready to Publish"
                            ? "bg-blue-100 text-blue-800"
                            : "bg-yellow-100 text-yellow-800"
                        }`}
                      >
                        {order.status}
                      </span>
                      <div className="font-medium">€{order.price}</div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
          <Card className="col-span-3">
            <CardHeader>
              <CardTitle>Pending Reviews</CardTitle>
              <CardDescription>
                Items requiring your attention
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="rounded-md border p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-medium">Publisher Approval</h3>
                      <p className="text-sm text-muted-foreground">
                        Health & Wellness Today
                      </p>
                    </div>
                    <Button size="sm" asChild>
                      <Link href="/admin/publisher/PUB-002">Review</Link>
                    </Button>
                  </div>
                </div>
                <div className="rounded-md border p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-medium">Content Assignment</h3>
                      <p className="text-sm text-muted-foreground">
                        Order ORD-001 needs a writer
                      </p>
                    </div>
                    <Button size="sm" asChild>
                      <Link href="/admin/orders/ORD-001">Assign</Link>
                    </Button>
                  </div>
                </div>
                <div className="rounded-md border p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-medium">Content Review</h3>
                      <p className="text-sm text-muted-foreground">
                        Order ORD-002 content is ready
                      </p>
                    </div>
                    <Button size="sm" asChild>
                      <Link href="/admin/orders/ORD-002">Review</Link>
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
