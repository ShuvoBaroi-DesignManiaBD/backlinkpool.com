/**
 * Writer Dashboard Page Component
 *
 * This is the main dashboard for content writers who create backlink content.
 * It provides:
 * - Overview of earnings and assignment metrics
 * - Assignment management and tracking
 * - Payment history and processing
 * - Writer profile settings
 *
 * The dashboard uses a tabbed interface to organize different sections
 * and includes mock data for demonstration purposes.
 *
 * @file app/writer/dashboard/page.tsx
 * @author Backlink Market
 */

"use client";

import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, DollarSign, FileText, Package } from "lucide-react";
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
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend, Rectangle } from "recharts";
import { generateChartData } from "@/lib/chart-utils";

/**
 * Mock data for writer's assignments
 * @type {Array<Object>}
 */
const mockAssignments = [
  {
    id: "ASG-001",
    clientName: "Sarah's SEO Agency",
    publisherName: "Tech Insights Blog",
    status: "In Progress",
    deadline: "2023-05-20",
    payment: 20,
    topic: "The Future of AI in Digital Marketing",
  },
  {
    id: "ASG-002",
    clientName: "Digital Marketing Pro",
    publisherName: "Health & Wellness Today",
    status: "Submitted",
    deadline: "2023-05-18",
    payment: 20,
    topic: "10 Ways to Improve Your Health with Technology",
  },
  {
    id: "ASG-003",
    clientName: "SEO Masters",
    publisherName: "Finance Matters",
    status: "Completed",
    deadline: "2023-05-10",
    payment: 20,
    topic: "Investment Strategies for 2023",
  },
];

/**
 * Mock data for writer's payments
 * @type {Array<Object>}
 */
const mockPayments = [
  {
    id: "PAY-001",
    amount: 20,
    date: "2023-05-12",
    status: "Paid",
    assignmentId: "ASG-003",
  },
];

// Charts mock data for statistics
const earningsData = generateChartData(12, 100, 1000);
const ordersData = generateChartData(12, 5, 30);

/**
 * Writer Dashboard Component
 *
 * Provides a comprehensive dashboard for content writers to:
 * - View earnings and performance metrics
 * - Manage content writing assignments
 * - Track payment history
 * - Update writer profile settings
 *
 * Features:
 * - Responsive grid layout with cards
 * - Tabbed interface for different sections
 * - Assignment management and tracking
 * - Payment history display
 * - Profile settings management
 * - Access control for writer role
 *
 * @returns {JSX.Element} Writer dashboard component
 */
export default function WriterDashboard() {
  // Get user data from auth context
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("overview");

  // Access control - redirect if not a writer
  if (!user || user.role !== "writer") {
    return (
      <div className="flex h-screen items-center justify-center">
        <p>You don't have access to this page. Please login as a writer.</p>
      </div>
    );
  }

  return (
      <div className="pb-20">

        {/* Tabbed Interface */}
        <Tabs
          defaultValue="overview"
          className="space-y-4"
          onValueChange={setActiveTab}
        >
          {/* <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="assignments">Assignments</TabsTrigger>
            <TabsTrigger value="payments">Payments</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList> */}

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-4">
            {/* Metrics Cards */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Total Earnings
                  </CardTitle>
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">€20</div>
                  <p className="text-xs text-muted-foreground">
                    From completed assignments
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Active Assignments
                  </CardTitle>
                  <FileText className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">1</div>
                  <p className="text-xs text-muted-foreground">
                    Assignments in progress
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Completed Assignments
                  </CardTitle>
                  <Package className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">1</div>
                  <p className="text-xs text-muted-foreground">
                    Successfully completed
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Rating</CardTitle>
                  <ArrowUpRight className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {user.rating || 4.8}/5
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Client satisfaction
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Charts: Earnings & Orders Overview */}
            <div className="grid gap-4 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Earnings Overview</CardTitle>
                  <CardDescription>Monthly earnings from all assignments</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={earningsData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis />
                        <Tooltip formatter={(value) => [`€${value}`, 'Earnings']} />
                        <Legend />
                        <Line type="monotone" dataKey="value" stroke="#8884d8" activeDot={{ r: 8 }} name="Earnings" />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>Orders Overview</CardTitle>
                  <CardDescription>Monthly assignments received</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={ordersData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis />
                        <Tooltip formatter={(value) => [value, 'Assignments']} />
                        <Legend />
                        <Bar
                          dataKey="value"
                          fill="#82ca9d"
                          name="Assignments"
                          isAnimationActive={false}
                          shape={(props: any) => (
                            <Rectangle {...props} key={`orders-bar-${props?.index ?? Math.random()}`} />
                          )}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Current Assignments and Profile */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
              <Card className="col-span-4">
                <CardHeader>
                  <CardTitle>Current Assignments</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-8">
                    {mockAssignments
                      .filter((a) => a.status !== "Completed")
                      .map((assignment) => (
                        <div key={assignment.id} className="flex items-center">
                          <div className="space-y-1">
                            <p className="text-sm font-medium leading-none">
                              {assignment.topic}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              For {assignment.publisherName}
                            </p>
                          </div>
                          <div className="ml-auto flex flex-col items-end">
                            <span
                              className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                                assignment.status === "Submitted"
                                  ? "bg-blue-100 text-blue-800"
                                  : "bg-yellow-100 text-yellow-800"
                              }`}
                            >
                              {assignment.status}
                            </span>
                            <p className="text-sm text-muted-foreground">
                              Due: {assignment.deadline}
                            </p>
                          </div>
                        </div>
                      ))}
                  </div>
                </CardContent>
              </Card>
              <Card className="col-span-3">
                <CardHeader>
                  <CardTitle>Writer Profile</CardTitle>
                  <CardDescription>
                    Your expertise and performance
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="text-sm">Specialties</div>
                      <div className="font-medium">
                        {user.specialties?.join(", ") ||
                          "Technology, Health, Finance"}
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="text-sm">Rating</div>
                      <div className="font-medium">{user.rating || 4.8}/5</div>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="text-sm">Completed Assignments</div>
                      <div className="font-medium">1</div>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="text-sm">Average Completion Time</div>
                      <div className="font-medium">2 days</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Assignments Tab */}
          <TabsContent value="assignments" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>All Assignments</CardTitle>
                <CardDescription>
                  Manage your content writing assignments
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="rounded-md border">
                  <div className="grid grid-cols-6 bg-muted p-4 font-medium">
                    <div>Assignment ID</div>
                    <div>Topic</div>
                    <div>Publisher</div>
                    <div>Deadline</div>
                    <div>Status</div>
                    <div>Actions</div>
                  </div>
                  <div className="divide-y">
                    {mockAssignments.map((assignment) => (
                      <div
                        key={assignment.id}
                        className="grid grid-cols-6 p-4 items-center"
                      >
                        <div>{assignment.id}</div>
                        <div>{assignment.topic}</div>
                        <div>{assignment.publisherName}</div>
                        <div>{assignment.deadline}</div>
                        <div>
                          <span
                            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                              assignment.status === "Completed"
                                ? "bg-green-100 text-green-800"
                                : assignment.status === "Submitted"
                                ? "bg-blue-100 text-blue-800"
                                : "bg-yellow-100 text-yellow-800"
                            }`}
                          >
                            {assignment.status}
                          </span>
                        </div>
                        <div>
                          <Button variant="outline" size="sm" asChild>
                            <Link href={`/writer/assignments/${assignment.id}`}>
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

          {/* Payments Tab */}
          <TabsContent value="payments" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Payment History</CardTitle>
                <CardDescription>View your payment history</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="rounded-md border">
                  <div className="grid grid-cols-5 bg-muted p-4 font-medium">
                    <div>Payment ID</div>
                    <div>Assignment ID</div>
                    <div>Date</div>
                    <div>Amount</div>
                    <div>Status</div>
                  </div>
                  <div className="divide-y">
                    {mockPayments.map((payment) => (
                      <div
                        key={payment.id}
                        className="grid grid-cols-5 p-4 items-center"
                      >
                        <div>{payment.id}</div>
                        <div>{payment.assignmentId}</div>
                        <div>{payment.date}</div>
                        <div>€{payment.amount}</div>
                        <div>
                          <span className="inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-800">
                            {payment.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Writer Profile Settings</CardTitle>
                <CardDescription>
                  Manage your writer profile information
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="specialties">Content Specialties</Label>
                    <Input
                      id="specialties"
                      defaultValue={
                        user.specialties?.join(", ") ||
                        "Technology, Health, Finance"
                      }
                    />
                    <p className="text-xs text-muted-foreground">
                      Separate multiple specialties with commas
                    </p>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="experience">Years of Experience</Label>
                    <Input
                      id="experience"
                      type="number"
                      defaultValue={user.experience || 3}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="bio">Writer Bio</Label>
                    <Textarea
                      id="bio"
                      defaultValue="Experienced content writer specializing in technology, health, and finance topics. I create engaging, SEO-optimized content that drives traffic and conversions."
                    />
                  </div>
                  <Button>Save Changes</Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
  );
}
