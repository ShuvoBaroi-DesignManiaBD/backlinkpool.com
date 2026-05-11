"use client";

import { Label } from "@/components/ui/label";

import type React from "react";

import { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/components/auth-provider";
import DashboardNav from "@/components/dashboard-nav";

// Mock data for orders
const mockOrders = {
  "ORD-001": {
    id: "ORD-001",
    clientName: "Sarah's SEO Agency",
    clientId: "CLI-001",
    publisherName: "Tech Insights Blog",
    publisherId: "PUB-001",
    status: "Processing",
    date: "2023-05-15",
    price: 50,
    contentStatus: "Writing in progress",
    targetKeyword: "backlink strategies 2023",
    targetUrl: "https://example.com/backlink-strategies",
    anchorText: "effective backlink strategies",
    contentReview: false,
    content:
      "Content is currently being written by our team. It will be available for review soon.",
    assignedWriter: "Alex Writer",
    writerId: "WRI-001",
  },
  "ORD-002": {
    id: "ORD-002",
    clientName: "Digital Marketing Pro",
    clientId: "CLI-002",
    publisherName: "Health & Wellness Today",
    publisherId: "PUB-002",
    status: "Ready to Publish",
    date: "2023-05-12",
    price: 50,
    contentStatus: "Ready for review",
    targetKeyword: "SEO best practices",
    targetUrl: "https://example.com/seo-best-practices",
    anchorText: "SEO best practices",
    contentReview: true,
    content:
      "# SEO Best Practices for 2023\n\nSearch Engine Optimization continues to evolve, and staying current with best practices is essential for maintaining visibility online. This article explores the most effective SEO strategies for 2023.\n\n## Focus on User Experience\n\nGoogle's algorithms increasingly prioritize websites that offer excellent user experiences. This includes fast loading times, mobile responsiveness, and intuitive navigation.\n\n## Content Quality Remains King\n\nHigh-quality, relevant content continues to be the foundation of successful SEO. Content should address user needs, answer questions comprehensively, and provide genuine value.\n\n## Embrace Semantic Search\n\nRather than focusing solely on keywords, modern SEO requires understanding user intent and creating content that addresses the context behind searches.",
  },
  "ORD-003": {
    id: "ORD-003",
    clientName: "SEO Masters",
    clientId: "CLI-001",
    publisherName: "Finance Matters",
    publisherId: "PUB-001",
    status: "Published",
    date: "2023-05-10",
    price: 50,
    contentStatus: "Published",
    targetKeyword: "link building guide",
    targetUrl: "https://example.com/link-building-guide",
    anchorText: "comprehensive link building guide",
    contentReview: false,
    content:
      "# The Ultimate Link Building Guide for 2023\n\nLink building remains one of the most powerful SEO strategies, but the landscape has changed significantly. This guide covers everything you need to know about effective link building in 2023.\n\n## Quality Over Quantity\n\nRather than pursuing large numbers of low-quality links, focus on acquiring fewer, high-authority backlinks from relevant websites in your industry.\n\n## Content-Driven Link Building\n\nCreate exceptional content that naturally attracts links. This includes original research, comprehensive guides, and unique insights that others want to reference.\n\n## Relationship-Based Outreach\n\nBuild genuine relationships with other website owners and content creators in your niche. Authentic connections lead to more natural link opportunities.",
    publishedUrl: "https://example.com/link-building-guide-2023",
  },
};

export default function AdminOrderDetailPage() {
  const { user } = useAuth();
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [isAssigning, setIsAssigning] = useState(false);
  const [selectedWriter, setSelectedWriter] = useState("");

  const orderId = params.id as string;
  const order = mockOrders[orderId as keyof typeof mockOrders];

  if (!user || user.role !== "admin") {
    return (
      <div className="flex h-screen items-center justify-center">
        <p>You don't have access to this page. Please login as an admin.</p>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="flex min-h-screen flex-col">
        <DashboardNav />
        <div className="container py-10">
          <div className="flex flex-col items-center justify-center py-20">
            <h1 className="text-2xl font-bold">Order not found</h1>
            <p className="text-muted-foreground mt-2">
              The order you're looking for doesn't exist.
            </p>
            <Button className="mt-4" asChild>
              <Link href="/admin/orders">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Orders
              </Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const handleAssignWriter = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedWriter) {
      toast({
        title: "Writer Required",
        description: "Please select a writer to assign.",
        variant: "destructive",
      });
      return;
    }

    setIsAssigning(true);

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1500));

    toast({
      title: "Writer Assigned",
      description: "The writer has been assigned to this order.",
    });

    setIsAssigning(false);
  };

  const handleApproveContent = async () => {
    setIsLoading(true);

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1500));

    toast({
      title: "Content Approved",
      description: "The content has been approved and sent to the publisher.",
    });

    setIsLoading(false);
    router.push("/admin/orders");
  };

  return (
    <div className="flex min-h-screen flex-col">
      <DashboardNav />

      <div className="container py-10">
        <div className="mb-4">
          <Button variant="outline" asChild>
            <Link href="/admin/orders">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Orders
            </Link>
          </Button>
        </div>

        <div className="mb-8">
          <h1 className="text-3xl font-bold">Order {order.id}</h1>
          <p className="text-muted-foreground">Manage order details</p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Order Information</CardTitle>
              <CardDescription>
                Basic information about the order
              </CardDescription>
            </CardHeader>
            <CardContent>
              <dl className="space-y-4">
                <div className="flex justify-between">
                  <dt className="font-medium">Order ID:</dt>
                  <dd>{order.id}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="font-medium">Client:</dt>
                  <dd>
                    <Link
                      href={`/admin/clients/${order.clientId}`}
                      className="text-primary hover:underline"
                    >
                      {order.clientName}
                    </Link>
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="font-medium">Publisher:</dt>
                  <dd>
                    <Link
                      href={`/admin/publisher/${order.publisherId}`}
                      className="text-primary hover:underline"
                    >
                      {order.publisherName}
                    </Link>
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="font-medium">Date:</dt>
                  <dd>{order.date}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="font-medium">Price:</dt>
                  <dd>€{order.price}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="font-medium">Status:</dt>
                  <dd>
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
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="font-medium">Content Status:</dt>
                  <dd>
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        order.contentStatus === "Published"
                          ? "bg-green-100 text-green-800"
                          : order.contentStatus === "Ready for review"
                          ? "bg-blue-100 text-blue-800"
                          : "bg-yellow-100 text-yellow-800"
                      }`}
                    >
                      {order.contentStatus}
                    </span>
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="font-medium">Target Keyword:</dt>
                  <dd>{order.targetKeyword}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="font-medium">Target URL:</dt>
                  <dd className="truncate max-w-[200px]">{order.targetUrl}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="font-medium">Anchor Text:</dt>
                  <dd>{order.anchorText}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="font-medium">Content Review:</dt>
                  <dd>{order.contentReview ? "Yes" : "No"}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="font-medium">Assigned Writer:</dt>
                  <dd>
                    {order.assignedWriter ? (
                      <Link
                        href={`/admin/writers/${order.writerId}`}
                        className="text-primary hover:underline"
                      >
                        {order.assignedWriter}
                      </Link>
                    ) : (
                      <span className="text-yellow-600">Not assigned</span>
                    )}
                  </dd>
                </div>
              </dl>
            </CardContent>
          </Card>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Content</CardTitle>
                <CardDescription>
                  Order content status and preview
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {order.status === "Processing" ? (
                    <div className="rounded-md bg-muted p-4">
                      <p>{order.content}</p>
                    </div>
                  ) : (
                    <div className="rounded-md border p-4 max-h-96 overflow-y-auto whitespace-pre-wrap">
                      {order.content}
                    </div>
                  )}

                  {order.status === "Published" && (
                    <div className="mt-4">
                      <h3 className="font-medium mb-2">Published URL:</h3>
                      <a
                        href={order.publishedUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary hover:underline break-all"
                      >
                        {order.publishedUrl}
                      </a>
                    </div>
                  )}
                </div>
              </CardContent>
              {order.status === "Ready to Publish" && (
                <CardFooter>
                  <Button onClick={handleApproveContent} disabled={isLoading}>
                    {isLoading ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : null}
                    {isLoading ? "Approving..." : "Approve Content"}
                  </Button>
                </CardFooter>
              )}
            </Card>

            {!order.assignedWriter && order.status === "Processing" && (
              <Card>
                <CardHeader>
                  <CardTitle>Assign Writer</CardTitle>
                  <CardDescription>
                    Assign a writer to this order
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form
                    id="assignWriterForm"
                    className="space-y-4"
                    onSubmit={handleAssignWriter}
                  >
                    <div className="space-y-2">
                      <Label htmlFor="writer">Select Writer</Label>
                      <select
                        id="writer"
                        className="w-full rounded-md border border-input bg-background px-3 py-2"
                        value={selectedWriter}
                        onChange={(e) => setSelectedWriter(e.target.value)}
                        required
                      >
                        <option value="">Select a writer...</option>
                        <option value="WRI-001">
                          Alex Writer (Technology, Health, Finance)
                        </option>
                      </select>
                    </div>
                  </form>
                </CardContent>
                <CardFooter>
                  <Button
                    type="submit"
                    form="assignWriterForm"
                    disabled={isAssigning}
                  >
                    {isAssigning ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : null}
                    {isAssigning ? "Assigning..." : "Assign Writer"}
                  </Button>
                </CardFooter>
              </Card>
            )}

            <Card>
              <CardHeader>
                <CardTitle>Actions</CardTitle>
                <CardDescription>Manage order</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button variant="outline" className="w-full justify-start">
                  Send Message to Client
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  Send Message to Publisher
                </Button>
                {order.assignedWriter && (
                  <Button variant="outline" className="w-full justify-start">
                    Send Message to Writer
                  </Button>
                )}
                <Button variant="destructive" className="w-full justify-start">
                  Cancel Order
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
