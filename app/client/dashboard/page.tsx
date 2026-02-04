/**
 * Client Dashboard Page Component
 *
 * This is the main dashboard for clients who want to buy backlinks.
 * It provides:
 * - Overview of account status and metrics
 * - Publisher discovery and filtering
 * - Order management
 * - Wallet and payment functionality
 *
 * The dashboard uses a tabbed interface to organize different sections
 * and includes mock data for demonstration purposes.
 *
 * @file app/client/dashboard/page.tsx
 * @author Backlink Market
 */

"use client";

import { useState } from "react";
import Link from "next/link";
import { DollarSign, LinkIcon, Package, Search, Users, TrendingUp, Globe, Plus } from "lucide-react";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DashboardTabs } from "@/app/components/dashboard-tabs";
import { mockProjects } from "@/lib/mock-data";

/**
 * Mock data for client orders
 * @type {Array<Object>}
 */
const mockOrders = [
  {
    id: "ORD-001",
    publisherName: "Tech Insights Blog",
    status: "Processing",
    date: "2023-05-15",
    price: 50,
    contentStatus: "Writing in progress",
  },
  {
    id: "ORD-002",
    publisherName: "Digital Marketing Hub",
    status: "Published",
    date: "2023-05-10",
    price: 50,
    contentStatus: "Published",
    url: "https://example.com/blog-post",
  },
];

/**
 * Mock data for available publishers
 * @type {Array<Object>}
 */
const mockPublishers = [
  {
    id: "PUB-001",
    name: "Tech Insights Blog",
    niche: "Technology",
    country: "USA",
    language: "English",
    domainAuthority: 45,
    spamScore: 2,
    pricePerLink: 50,
  },
  {
    id: "PUB-002",
    name: "Health & Wellness Today",
    niche: "Health",
    country: "UK",
    language: "English",
    domainAuthority: 38,
    spamScore: 1,
    pricePerLink: 45,
  },
  {
    id: "PUB-003",
    name: "Finance Matters",
    niche: "Finance",
    country: "Canada",
    language: "English",
    domainAuthority: 52,
    spamScore: 3,
    pricePerLink: 60,
  },
  {
    id: "PUB-004",
    name: "Travel Adventures",
    niche: "Travel",
    country: "Australia",
    language: "English",
    domainAuthority: 41,
    spamScore: 2,
    pricePerLink: 55,
  },
];

/**
 * Client Dashboard Component
 *
 * Provides a comprehensive dashboard for clients to:
 * - View account overview and metrics
 * - Discover and filter publishers
 * - Manage backlink orders
 * - Handle wallet and payments
 *
 * @returns {JSX.Element} Client dashboard component
 */
export default function ClientDashboard() {
  // Get user data from auth context
  const { user } = useAuth();

  // State for active tab, search term, and filters
  const [activeTab, setActiveTab] = useState("overview");
  const [searchTerm, setSearchTerm] = useState("");
  const [filters, setFilters] = useState({
    niche: "",
    minDA: "",
    maxPrice: "",
  });

  // Access control - redirect if not a client
  if (!user || user.role !== "client") {
    return (
      <div className="flex h-screen items-center justify-center">
        <p>You don't have access to this page. Please login as a client.</p>
      </div>
    );
  }

  /**
   * Filter publishers based on search term and filter criteria
   * @returns {Array<Object>} Filtered publishers
   */
  const filteredPublishers = mockPublishers.filter((publisher) => {
    // Search term filter
    if (
      searchTerm &&
      !publisher.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
      !publisher.niche.toLowerCase().includes(searchTerm.toLowerCase())
    ) {
      return false;
    }

    // Niche filter
    if (filters.niche && publisher.niche !== filters.niche) {
      return false;
    }

    // Min DA filter
    if (
      filters.minDA &&
      publisher.domainAuthority < Number.parseInt(filters.minDA)
    ) {
      return false;
    }

    // Max price filter
    if (
      filters.maxPrice &&
      publisher.pricePerLink > Number.parseInt(filters.maxPrice)
    ) {
      return false;
    }

    return true;
  });

  // Calculate DA improvement percentage
  const calculateImprovement = (current: number, initial: number) => {
    const improvement = ((current - initial) / initial) * 100;
    return improvement.toFixed(1);
  };

  return (
    <div className="flex min-h-screen flex-col">
      <div className="py-5">
        {/* Tabbed Interface */}
        <Tabs
          defaultValue="overview"
          className="space-y-4"
          onValueChange={setActiveTab}
        >
          {/* TabsList component - uncomment if needed */}
          {/* <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="publishers">Find Publishers</TabsTrigger>
            <TabsTrigger value="orders">My Orders</TabsTrigger>
            <TabsTrigger value="wallet">Wallet</TabsTrigger>
          </TabsList> */}

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-4">
            {/* Metrics Cards */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Account Balance
                  </CardTitle>
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    €{user?.balance || 500}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Available for orders
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Active Orders
                  </CardTitle>
                  <Package className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{mockOrders.length}</div>
                  <p className="text-xs text-muted-foreground">
                    Orders in progress
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Published Links
                  </CardTitle>
                  <LinkIcon className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">1</div>
                  <p className="text-xs text-muted-foreground">
                    Total links published
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Available Publishers
                  </CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {mockPublishers.length}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Publishers to choose from
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Recent Orders and Quick Actions */}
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
                            {order.publisherName}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            Order {order.id}
                          </p>
                        </div>
                        <div className="ml-auto font-medium">
                          <span
                            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                              order.status === "Published"
                                ? "bg-green-100 text-green-800"
                                : "bg-yellow-100 text-yellow-800"
                            }`}
                          >
                            {order.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
              <Card className="col-span-3">
                <CardHeader>
                  <CardTitle>Quick Actions</CardTitle>
                  <CardDescription>
                    Common tasks you might want to do
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <Button
                      className="w-full justify-start"
                      variant="outline"
                      asChild
                    >
                      <Link href="/client/publishers">
                        <Search className="mr-2 h-4 w-4" />
                        Find Publishers
                      </Link>
                    </Button>
                    <Button
                      className="w-full justify-start"
                      variant="outline"
                      asChild
                    >
                      <Link href="/client/wallet/add-funds">
                        <DollarSign className="mr-2 h-4 w-4" />
                        Add Funds
                      </Link>
                    </Button>
                    <Button
                      className="w-full justify-start"
                      variant="outline"
                      asChild
                    >
                      <Link href="/client/orders">
                        <Package className="mr-2 h-4 w-4" />
                        View Orders
                      </Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
            
            {/* Projects Overview Section */}
            <div className="grid gap-4 grid-cols-1">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0">
                  <div>
                    <CardTitle>My Projects</CardTitle>
                    <CardDescription>Track your domains' performance</CardDescription>
                  </div>
                  <Button asChild size="sm">
                    <Link href="/client/projects">
                      View All Projects
                    </Link>
                  </Button>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {mockProjects.slice(0, 3).map((project) => (
                      <Card key={project.id} className="overflow-hidden">
                        <CardContent className="p-4">
                          <div className="flex justify-between items-start">
                            <div>
                              <h3 className="font-medium">{project.name}</h3>
                              <div className="flex items-center text-sm text-muted-foreground">
                                <Globe className="h-3 w-3 mr-1" />
                                {project.domain}
                              </div>
                            </div>
                            <div className="flex items-center text-sm font-medium">
                              <TrendingUp className={`h-4 w-4 mr-1 ${Number(calculateImprovement(project.domainAuthority, project.initialDomainAuthority)) > 0 ? 'text-green-500' : 'text-red-500'}`} />
                              {calculateImprovement(project.domainAuthority, project.initialDomainAuthority)}%
                            </div>
                          </div>
                          <div className="mt-4">
                            <div className="flex justify-between text-sm mb-1">
                              <span>Domain Authority</span>
                              <span>{project.domainAuthority}</span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2.5">
                              <div 
                                className="bg-primary h-2.5 rounded-full" 
                                style={{ width: `${project.domainAuthority}%` }}
                              ></div>
                            </div>
                          </div>
                          <div className="mt-4 flex justify-between text-sm">
                            <span>Backlinks: {project.backlinksCount}</span>
                            <span>Spam Score: {project.spamScore}/10</span>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                    {mockProjects.length === 0 && (
                      <div className="col-span-3 text-center py-8">
                        <p className="text-muted-foreground">No projects yet. Create your first project!</p>
                        <Button className="mt-4" asChild>
                          <Link href="/client/projects/new">
                            <Plus className="mr-1 h-4 w-4" /> Add Project
                          </Link>
                        </Button>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Publishers Tab */}
          <TabsContent value="publishers" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Find Publishers</CardTitle>
                <CardDescription>
                  Search for publishers based on your criteria
                </CardDescription>
              </CardHeader>
              <CardContent>
                {/* Search and Filter Controls */}
                <div className="space-y-4">
                  <div className="flex flex-col space-y-4 md:flex-row md:space-x-4 md:space-y-0">
                    <div className="flex-1">
                      <Input
                        placeholder="Search by name or niche..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                      />
                    </div>
                    <div>
                      <Button>Search</Button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                    <div className="space-y-2">
                      <Label htmlFor="niche">Niche</Label>
                      <select
                        id="niche"
                        className="w-full rounded-md border border-input bg-background px-3 py-2"
                        value={filters.niche}
                        onChange={(e) =>
                          setFilters({ ...filters, niche: e.target.value })
                        }
                      >
                        <option value="">All Niches</option>
                        <option value="Technology">Technology</option>
                        <option value="Health">Health</option>
                        <option value="Finance">Finance</option>
                        <option value="Travel">Travel</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="minDA">Min Domain Authority</Label>
                      <Input
                        id="minDA"
                        type="number"
                        placeholder="e.g. 30"
                        value={filters.minDA}
                        onChange={(e) =>
                          setFilters({ ...filters, minDA: e.target.value })
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="maxPrice">Max Price (€)</Label>
                      <Input
                        id="maxPrice"
                        type="number"
                        placeholder="e.g. 100"
                        value={filters.maxPrice}
                        onChange={(e) =>
                          setFilters({ ...filters, maxPrice: e.target.value })
                        }
                      />
                    </div>
                  </div>
                </div>

                {/* Publishers Table */}
                <div className="mt-6">
                  <div className="rounded-md border">
                    <div className="grid grid-cols-7 bg-muted p-4 font-medium">
                      <div className="col-span-2">Publisher</div>
                      <div>Niche</div>
                      <div>Country</div>
                      <div>DA</div>
                      <div>Price</div>
                      <div>Actions</div>
                    </div>
                    <div className="divide-y">
                      {filteredPublishers.map((publisher) => (
                        <div
                          key={publisher.id}
                          className="grid grid-cols-7 p-4 items-center"
                        >
                          <div className="col-span-2">{publisher.name}</div>
                          <div>{publisher.niche}</div>
                          <div>{publisher.country}</div>
                          <div>
                            {publisher.domainAuthority}{" "}
                            <span className="text-xs text-muted-foreground">
                              (Spam: {publisher.spamScore}%)
                            </span>
                          </div>
                          <div>€{publisher.pricePerLink}</div>
                          <div>
                            <Button size="sm" asChild>
                              <Link href={`/client/publisher/${publisher.id}`}>
                                Buy Link
                              </Link>
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Orders Tab */}
          <TabsContent value="orders" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>My Orders</CardTitle>
                <CardDescription>Track your backlink orders</CardDescription>
              </CardHeader>
              <CardContent>
                {/* Orders Table */}
                <div className="rounded-md border">
                  <div className="grid grid-cols-6 bg-muted p-4 font-medium">
                    <div>Order ID</div>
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
                        className="grid grid-cols-6 p-4 items-center"
                      >
                        <div>{order.id}</div>
                        <div>{order.publisherName}</div>
                        <div>{order.date}</div>
                        <div>€{order.price}</div>
                        <div>
                          <span
                            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                              order.status === "Published"
                                ? "bg-green-100 text-green-800"
                                : "bg-yellow-100 text-yellow-800"
                            }`}
                          >
                            {order.status}
                          </span>
                        </div>
                        <div>
                          <Button variant="outline" size="sm" asChild>
                            <Link href={`/client/orders/${order.id}`}>
                              View Details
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

          {/* Wallet Tab */}
          <TabsContent value="wallet" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Wallet</CardTitle>
                <CardDescription>Manage your funds</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {/* Balance Display */}
                  <div className="flex items-center justify-between p-4 border rounded-lg bg-muted/50">
                    <div>
                      <h3 className="font-medium">Current Balance</h3>
                      <p className="text-sm text-muted-foreground">
                        Available for orders
                      </p>
                    </div>
                    <div className="text-3xl font-bold">
                      €{user?.balance || 500}
                    </div>
                  </div>

                  {/* Add Funds Section */}
                  <div className="space-y-2">
                    <h3 className="font-medium">Add Funds</h3>
                    <div className="grid grid-cols-3 gap-4">
                      <Button variant="outline" className="h-20 text-lg">
                        €50
                      </Button>
                      <Button variant="outline" className="h-20 text-lg">
                        €100
                      </Button>
                      <Button variant="outline" className="h-20 text-lg">
                        €200
                      </Button>
                    </div>
                    <div className="flex items-end space-x-4 mt-4">
                      <div className="space-y-2 flex-1">
                        <Label htmlFor="customAmount">Custom Amount (€)</Label>
                        <Input
                          id="customAmount"
                          type="number"
                          placeholder="Enter amount"
                        />
                      </div>
                      <Button>Add Funds</Button>
                    </div>
                  </div>

                  {/* Transaction History */}
                  <div className="space-y-2">
                    <h3 className="font-medium">Transaction History</h3>
                    <div className="rounded-md border">
                      <div className="grid grid-cols-4 bg-muted p-4 font-medium">
                        <div>Date</div>
                        <div>Description</div>
                        <div>Amount</div>
                        <div>Status</div>
                      </div>
                      <div className="divide-y">
                        <div className="grid grid-cols-4 p-4 items-center">
                          <div>2023-05-15</div>
                          <div>Added funds</div>
                          <div className="text-green-600">+€500</div>
                          <div>
                            <span className="inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-800">
                              Completed
                            </span>
                          </div>
                        </div>
                        <div className="grid grid-cols-4 p-4 items-center">
                          <div>2023-05-10</div>
                          <div>Order ORD-002</div>
                          <div className="text-red-600">-€50</div>
                          <div>
                            <span className="inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-800">
                              Completed
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
