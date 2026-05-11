/**
 * Admin Dashboard Page Component
 *
 * This is the main dashboard for administrators who manage the backlink marketplace.
 * It provides:
 * - Overview of marketplace metrics and revenue
 * - Publisher management and approval
 * - Client management
 * - Writer management
 * - Order tracking and management
 *
 * The dashboard uses a tabbed interface to organize different sections
 * and includes mock data for demonstration purposes.
 *
 * @file app/admin/dashboard/page.tsx
 * @author Backlink Market
 */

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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/components/auth-provider";
import DashboardNav from "@/components/dashboard-nav";

/**
 * Mock data for marketplace orders
 * @type {Array<Object>}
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

/**
 * Mock data for marketplace publishers
 * @type {Array<Object>}
 */
const mockPublishers = [
  {
    id: "PUB-001",
    name: "Tech Insights Blog",
    status: "Approved",
    date: "2023-05-01",
    domainAuthority: 45,
    ordersCompleted: 2,
  },
  {
    id: "PUB-002",
    name: "Health & Wellness Today",
    status: "Pending Review",
    date: "2023-05-14",
    domainAuthority: 38,
    ordersCompleted: 0,
  },
];

/**
 * Mock data for marketplace clients
 * @type {Array<Object>}
 */
const mockClients = [
  {
    id: "CLI-001",
    name: "Sarah's SEO Agency",
    status: "Active",
    date: "2023-05-01",
    ordersPlaced: 2,
    totalSpent: 100,
  },
  {
    id: "CLI-002",
    name: "Digital Marketing Pro",
    status: "Active",
    date: "2023-05-05",
    ordersPlaced: 1,
    totalSpent: 50,
  },
];

/**
 * Mock data for marketplace writers
 * @type {Array<Object>}
 */
const mockWriters = [
  {
    id: "WRI-001",
    name: "Alex Writer",
    status: "Active",
    date: "2023-05-01",
    assignmentsCompleted: 1,
    rating: 4.8,
  },
];

/**
 * Admin Dashboard Component
 *
 * Provides a comprehensive dashboard for administrators to:
 * - View marketplace metrics and revenue
 * - Manage publishers, clients, and writers
 * - Track and manage orders
 * - Review pending approvals and assignments
 *
 * Features:
 * - Responsive grid layout with cards
 * - Tabbed interface for different sections
 * - User management tables
 * - Order tracking and management
 * - Access control for admin role
 *
 * @returns {JSX.Element} Admin dashboard component
 */
export default function AdminDashboard() {
  // Get user data from auth context
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("overview");

  // Access control - redirect if not an admin
  if (!user || user.role !== "admin") {
    return (
      <div className="flex h-screen items-center justify-center">
        <p>You don't have access to this page. Please login as an admin.</p>
      </div>
    );
  }

  return (
      <div className="">
        {/* Tabbed Interface */}
        <Tabs
          defaultValue="overview"
          className="space-y-4"
          onValueChange={setActiveTab}
        >
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="publishers">Publishers</TabsTrigger>
            <TabsTrigger value="clients">Clients</TabsTrigger>
            <TabsTrigger value="writers">Writers</TabsTrigger>
            <TabsTrigger value="orders">Orders</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-4">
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
          </TabsContent>

          {/* Publishers Tab */}
          <TabsContent value="publishers" className="space-y-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Publishers</CardTitle>
                  <CardDescription>Manage website publishers</CardDescription>
                </div>
                <Button asChild>
                  <Link href="/admin/publisher/new">Add Publisher</Link>
                </Button>
              </CardHeader>
              <CardContent>
                <div className="rounded-md border">
                  <div className="grid grid-cols-6 bg-muted p-4 font-medium">
                    <div>ID</div>
                    <div>Name</div>
                    <div>Status</div>
                    <div>DA</div>
                    <div>Orders</div>
                    <div>Actions</div>
                  </div>
                  <div className="divide-y">
                    {mockPublishers.map((publisher) => (
                      <div
                        key={publisher.id}
                        className="grid grid-cols-6 p-4 items-center"
                      >
                        <div>{publisher.id}</div>
                        <div>{publisher.name}</div>
                        <div>
                          <span
                            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                              publisher.status === "Approved"
                                ? "bg-green-100 text-green-800"
                                : "bg-yellow-100 text-yellow-800"
                            }`}
                          >
                            {publisher.status}
                          </span>
                        </div>
                        <div>{publisher.domainAuthority}</div>
                        <div>{publisher.ordersCompleted}</div>
                        <div>
                          <Button variant="outline" size="sm" asChild>
                            <Link href={`/admin/publisher/${publisher.id}`}>
                              Manage
                            </Link>
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Clients Tab */}
          <TabsContent value="clients" className="space-y-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Clients</CardTitle>
                  <CardDescription>
                    Manage SEO agencies and clients
                  </CardDescription>
                </div>
                <Button asChild>
                  <Link href="/admin/clients/new">Add Client</Link>
                </Button>
              </CardHeader>
              <CardContent>
                <div className="rounded-md border">
                  <div className="grid grid-cols-6 bg-muted p-4 font-medium">
                    <div>ID</div>
                    <div>Name</div>
                    <div>Status</div>
                    <div>Orders</div>
                    <div>Total Spent</div>
                    <div>Actions</div>
                  </div>
                  <div className="divide-y">
                    {mockClients.map((client) => (
                      <div
                        key={client.id}
                        className="grid grid-cols-6 p-4 items-center"
                      >
                        <div>{client.id}</div>
                        <div>{client.name}</div>
                        <div>
                          <span className="inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-800">
                            {client.status}
                          </span>
                        </div>
                        <div>{client.ordersPlaced}</div>
                        <div>€{client.totalSpent}</div>
                        <div>
                          <Button variant="outline" size="sm" asChild>
                            <Link href={`/admin/clients/${client.id}`}>
                              Manage
                            </Link>
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Writers Tab */}
          <TabsContent value="writers" className="space-y-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Content Writers</CardTitle>
                  <CardDescription>Manage content writers</CardDescription>
                </div>
                <Button asChild>
                  <Link href="/admin/writers/new">Add Writer</Link>
                </Button>
              </CardHeader>
              <CardContent>
                <div className="rounded-md border">
                  <div className="grid grid-cols-6 bg-muted p-4 font-medium">
                    <div>ID</div>
                    <div>Name</div>
                    <div>Status</div>
                    <div>Assignments</div>
                    <div>Rating</div>
                    <div>Actions</div>
                  </div>
                  <div className="divide-y">
                    {mockWriters.map((writer) => (
                      <div
                        key={writer.id}
                        className="grid grid-cols-6 p-4 items-center"
                      >
                        <div>{writer.id}</div>
                        <div>{writer.name}</div>
                        <div>
                          <span className="inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-800">
                            {writer.status}
                          </span>
                        </div>
                        <div>{writer.assignmentsCompleted}</div>
                        <div>{writer.rating}/5</div>
                        <div>
                          <Button variant="outline" size="sm" asChild>
                            <Link href={`/admin/writers/${writer.id}`}>
                              Manage
                            </Link>
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Orders Tab */}
          <TabsContent value="orders" className="space-y-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>All Orders</CardTitle>
                  <CardDescription>Manage backlink orders</CardDescription>
                </div>
              </CardHeader>
              <CardContent>
                <div className="rounded-md border">
                  <div className="grid grid-cols-7 bg-muted p-4 font-medium">
                    <div>Order ID</div>
                    <div>Client</div>
                    <div>Publisher</div>
                    <div>Date</div>
                    <div>Price</div>
                    <div>Status</div>
                    <div>Actions</div>
                  </div>
                  <div className="divide-y">
                    {mockOrders.map((order) => (
                      <div
                        key={order.id}
                        className="grid grid-cols-7 p-4 items-center"
                      >
                        <div>{order.id}</div>
                        <div>{order.clientName}</div>
                        <div>{order.publisherName}</div>
                        <div>{order.date}</div>
                        <div>€{order.price}</div>
                        <div>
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
                        </div>
                        <div>
                          <Button variant="outline" size="sm" asChild>
                            <Link href={`/admin/orders/${order.id}`}>
                              Manage
                            </Link>
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
  );
}
