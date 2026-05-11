"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, CheckCircle, Loader2, XCircle } from "lucide-react";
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
import { PageLayout } from "@/components/page-layout";

interface OrderDetails {
  id: string;
  websiteId?: string;
  clientId: string;
  websiteName: string;
  status: string;
  date: string;
  deadline: string;
  price: number;
  contentStatus: string;
  targetKeyword: string;
  contentReview: boolean;
  content: string;
  publishedUrl?: string;
}

// Mock data for publisher order details
const mockOrderDetails: Record<string, OrderDetails> = {
  "ORD-001": {
    id: "ORD-001",
    clientId: "Digi46541",
    websiteName: "Tech Insights - Gadgets",
    status: "New",
    date: "15 Mar, 2023",
    deadline: "25 Mar, 2023",
    price: 50,
    contentStatus: "New order",
    targetKeyword: "backlink strategies 2023",
    contentReview: false,
    content: "# Backlink Strategies for 2023\n\nThis article will explore the most effective backlink strategies for 2023, focusing on quality over quantity and relationship-based approaches.\n\n## Key Topics to Cover:\n\n- Evolution of backlink strategies in recent years\n- White-hat techniques that work in 2023\n- Industry-specific backlink opportunities\n- Tools for monitoring backlink health\n- Case studies of successful backlink campaigns\n\nNew order waiting to be processed.",
  },
  "ORD-002": {
    id: "ORD-002",
    clientId: "Tech78932",
    websiteName: "Tech Insights - Gadgets",
    status: "Published",
    date: "12 Mar, 2023",
    deadline: "22 Mar, 2023",
    price: 50,
    contentStatus: "Published",
    targetKeyword: "SEO best practices",
    contentReview: true,
    content:
      "# SEO Best Practices for 2023\n\nSearch Engine Optimization continues to evolve, and staying current with best practices is essential for maintaining visibility online. This article explores the most effective SEO strategies for 2023.\n\n## Focus on User Experience\n\nGoogle's algorithms increasingly prioritize websites that offer excellent user experiences. This includes fast loading times, mobile responsiveness, and intuitive navigation.\n\n## Content Quality Remains King\n\nHigh-quality, relevant content continues to be the foundation of successful SEO. Content should address user needs, answer questions comprehensively, and provide genuine value.\n\n## Embrace Semantic Search\n\tAssert than focusing solely on keywords, modern SEO requires understanding user intent and creating content that addresses the context behind searches.\n\n## Technical SEO Fundamentals\n\nEnsure your website has a solid technical foundation with proper indexing, structured data, and fast loading times. Core Web Vitals are now crucial ranking factors.\n\n## Local SEO Optimization\n\nFor businesses with physical locations, local SEO remains vital. Optimize Google Business Profile and ensure NAP consistency across the web.",
    publishedUrl: "https://example.com/seo-best-practices-2023",
  },
  "ORD-003": {
    id: "ORD-003",
    clientId: "SEO12345",
    websiteName: "Tech Insights - Gadgets",
    status: "Published",
    date: "10 Mar, 2023",
    deadline: "20 Mar, 2023",
    price: 50,
    contentStatus: "Published",
    targetKeyword: "link building guide",
    contentReview: false,
    content:
      "# The Ultimate Link Building Guide for 2023\n\nLink building remains one of the most powerful SEO strategies, but the landscape has changed significantly. This guide covers everything you need to know about effective link building in 2023.\n\n## Quality Over Quantity\n\tAssert than pursuing large numbers of low-quality links, focus on acquiring fewer, high-authority backlinks from relevant websites in your industry.\n\n## Content-Driven Link Building\n\nCreate exceptional content that naturally attracts links. This includes original research, comprehensive guides, and unique insights that others want to reference.\n\n## Relationship-Based Outreach\n\nBuild genuine relationships with other website owners and content creators in your niche. Authentic connections lead to more natural link opportunities.\n\n## Guest Posting Strategies\n\nWhile guest posting has evolved, it remains effective when done properly. Focus on relevant sites with engaged audiences rather than sites that exist solely for link building.\n\n## Broken Link Building\n\nIdentify broken links on authoritative websites and offer your content as a replacement. This provides value to the website owner while earning you a quality backlink.",
    publishedUrl: "https://example.com/link-building-guide-2023",
  },
  "ORD-004": {
    id: "ORD-004",
    clientId: "Link98765",
    websiteName: "Tech Insights - Software",
    status: "Published",
    date: "05 Mar, 2023",
    deadline: "15 Mar, 2023",
    price: 50,
    contentStatus: "Published",
    targetKeyword: "backlink analysis tools",
    contentReview: false,
    content:
      "# Top Backlink Analysis Tools for SEO Professionals\n\nUnderstanding your backlink profile is essential for effective SEO. This article reviews the best tools available for analyzing backlinks in 2023.\n\n## Ahrefs\n\nAhrefs offers comprehensive backlink analysis with features like backlink history, referring domains, and anchor text distribution. Their Domain Rating metric helps evaluate the strength of a website's backlink profile.\n\n## SEMrush\n\nSEMrush provides detailed backlink analytics along with competitive analysis features to compare your profile against competitors. Their Backlink Gap tool is particularly useful for identifying link opportunities.\n\n## Majestic\n\nMajestic's Trust Flow and Citation Flow metrics offer unique insights into link quality and relevance. Their historical index allows you to track changes in backlink profiles over time.\n\n## Moz Link Explorer\n\nMoz's Link Explorer provides valuable metrics like Domain Authority and Page Authority to evaluate the strength of backlinks. Their Spam Score helps identify potentially harmful links.\n\n## Google Search Console\n\nWhile more limited than paid tools, Google Search Console provides free insights into the links Google has discovered pointing to your site, directly from the source that matters most.",
    publishedUrl: "https://example.com/backlink-analysis-tools-2023",
  },
  "ORD-005": {
    id: "ORD-005",
    clientId: "Rej54321",
    websiteId: "WEB-003",
    websiteName: "Health Portal - Nutrition",
    status: "Rejected",
    date: "01 Mar, 2023",
    deadline: "11 Mar, 2023",
    price: 45,
    contentStatus: "Rejected",
    targetKeyword: "health supplements guide",
    contentReview: true,
    content: "# Comprehensive Health Supplements Guide\n\nThis article was intended to provide an evidence-based overview of health supplements, their benefits, risks, and regulatory status. The content would have covered vitamins, minerals, herbal supplements, and specialty products with scientific citations.\n\nOrder was rejected due to content guidelines mismatch. The submitted content contained medical claims that would require FDA approval and didn't align with our website's content policies regarding health advice.",
  },
  "ORD-006": {
    id: "ORD-006",
    clientId: "Dec98765",
    websiteId: "WEB-002",
    websiteName: "Tech Insights - Software",
    status: "Declined",
    date: "28 Feb, 2023",
    deadline: "10 Mar, 2023",
    price: 50,
    contentStatus: "Declined",
    targetKeyword: "software reviews 2023",
    contentReview: true,
    content: "# Software Reviews 2023: Top Tools for Productivity\n\nThis article was planned to cover the most innovative and effective software tools released or updated in 2023, with a focus on productivity applications, creative tools, and business solutions.\n\nOrder was declined due to website policy restrictions. Our current editorial calendar already includes similar content scheduled for publication, and we avoid duplicate topic coverage within a 3-month period.",
  },
};

export default function PublisherOrderDetailPage() {
  const { user } = useAuth();
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [publishUrl, setPublishUrl] = useState("");

  const orderId = params.id as string;
  const orderDetails =
    mockOrderDetails[orderId as keyof typeof mockOrderDetails];

  // Add error handling for invalid routes
  useEffect(() => {
    if (!orderDetails) {
      router.replace("/not-found");
    }
  }, [orderDetails, router]);

  if (!user || user.role !== "publisher") {
    router.replace("/auth/login");
    return null;
  }

  if (!orderDetails) {
    return null;
  }

  const handlePublish = async () => {
    if (!publishUrl) {
      toast({
        title: "URL Required",
        description:
          "Please enter the URL where the content has been published.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1500));

    toast({
      title: "Content Published",
      description: "The backlink has been successfully published.",
    });

    setIsLoading(false);
    router.push("/publisher/orders");
  };

  const handleReject = async () => {
    setIsLoading(true);

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1500));

    toast({
      title: "Order Rejected",
      description:
        "The order has been rejected and the client will be notified.",
    });

    setIsLoading(false);
    router.push("/publisher/orders");
  };

  return (
    <PageLayout isHeader={false} className="-mt-4">
      <div className="">
        {/* <div className="mb-4">
          <Button variant="outline" asChild>
            <Link href="/publisher/orders">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Orders
            </Link>
          </Button>
        </div> */}

        <div className="mb-8">
          <h1 className="text-3xl font-bold">Order {orderDetails.id}</h1>
          <p className="text-muted-foreground">Order details and content</p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Order Information</CardTitle>
              <CardDescription>
                Details about this backlink order
              </CardDescription>
            </CardHeader>
            <CardContent>
              <dl className="space-y-4">
                <div className="flex justify-between">
                  <dt className="font-medium">Order ID:</dt>
                  <dd>{orderDetails.id}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="font-medium">Client ID:</dt>
                  <dd>{orderDetails.clientId}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="font-medium">Website:</dt>
                  <dd>{orderDetails.websiteName}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="font-medium">Date:</dt>
                  <dd>{orderDetails.date}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="font-medium">Deadline:</dt>
                  <dd>{orderDetails.deadline}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="font-medium">Price:</dt>
                  <dd>€{orderDetails.price}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="font-medium">Status:</dt>
                  <dd>
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        orderDetails.status === "New"
                          ? "bg-blue-100 text-blue-800"
                          : orderDetails.status === "Published"
                          ? "bg-green-100 text-green-800"
                          : orderDetails.status === "Rejected"
                          ? "bg-red-100 text-red-800"
                          : orderDetails.status === "Declined"
                          ? "bg-orange-100 text-orange-800"
                          : ""
                      }`}
                    >
                      {orderDetails.status}
                    </span>
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="font-medium">Target Keyword:</dt>
                  <dd>{orderDetails.targetKeyword}</dd>
                </div>
                {/* <div className="flex justify-between">
                  <dt className="font-medium">Content Review:</dt>
                  <dd>
                    {orderDetails.contentReview
                      ? "Client will review"
                      : "No review needed"}
                  </dd>
                </div> */}
              </dl>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Content</CardTitle>
              <CardDescription>
                {orderDetails.status === "Published"
                  ? "Published content and URL"
                  : orderDetails.status === "Ready to Publish"
                  ? "Content ready to be published"
                  : "Content ready to be published"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {orderDetails.status === "Processing" ? (
                  <div className="rounded-md bg-muted p-4">
                    <p>{orderDetails.content}</p>
                  </div>
                ) : (
                  <div className="rounded-md border p-4 max-h-96 overflow-y-auto whitespace-pre-wrap">
                    {orderDetails.content}
                  </div>
                )}

                {orderDetails.status === "Published" && (
                  <div className="mt-4">
                    <h3 className="font-medium mb-2">Published URL:</h3>
                    <a
                      href={orderDetails.publishedUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary hover:underline break-all"
                    >
                      {orderDetails.publishedUrl}
                    </a>
                  </div>
                )}

                {/* {orderDetails.status === "New" && (
                  <div className="space-y-4 mt-4">
                    <div className="space-y-2">
                      <label htmlFor="publishUrl" className="font-medium">
                        Enter URL where content is published:
                      </label>
                      <input
                        id="publishUrl"
                        type="url"
                        placeholder="https://example.com/published-article"
                        className="w-full p-2 border rounded-md"
                        value={publishUrl}
                        onChange={(e) => setPublishUrl(e.target.value)}
                      />
                    </div>
                    <div className="flex justify-between">
                      <Button
                        variant="destructive"
                        onClick={handleReject}
                        disabled={isLoading}
                      >
                        {isLoading ? (
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        ) : (
                          <XCircle className="mr-2 h-4 w-4" />
                        )}
                        Reject
                      </Button>
                      <Button onClick={handlePublish} disabled={isLoading}>
                        {isLoading ? (
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        ) : (
                          <CheckCircle className="mr-2 h-4 w-4" />
                        )}
                        Submit URL
                      </Button>
                    </div>
                  </div>
                )}

                {orderDetails.status === "Ready to Publish" && (
                  <div className="space-y-4 mt-4">
                    <div className="space-y-2">
                      <label htmlFor="publishUrl" className="font-medium">
                        Enter URL where content is published:
                      </label>
                      <input
                        id="publishUrl"
                        type="url"
                        placeholder="https://example.com/published-article"
                        className="w-full p-2 border rounded-md"
                        value={publishUrl}
                        onChange={(e) => setPublishUrl(e.target.value)}
                      />
                    </div>
                  </div>
                )} */}
              </div>
            </CardContent>
            {orderDetails.status === "New" && (
              <CardFooter className="">
                {/* <Button
                  variant="outline"
                  onClick={handleReject}
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <XCircle className="mr-2 h-4 w-4" />
                  )}
                  Reject
                </Button>
                <Button onClick={handlePublish} disabled={isLoading}>
                  {isLoading ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <CheckCircle className="mr-2 h-4 w-4" />
                  )}
                  Publish
                </Button> */}
                <div className="space-y-4 mt-4 w-full">
                  <div className="space-y-2">
                    <label htmlFor="publishUrl" className="font-medium">
                      Enter URL where content is published:
                    </label>
                    <input
                      id="publishUrl"
                      type="url"
                      placeholder="https://example.com/published-article"
                      className="w-full p-2 border rounded-md"
                      value={publishUrl}
                      onChange={(e) => setPublishUrl(e.target.value)}
                    />
                  </div>
                  <div className="flex justify-between">
                    <Button
                      variant="destructive"
                      onClick={handleReject}
                      disabled={isLoading}
                    >
                      {isLoading ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      ) : (
                        <XCircle className="mr-2 h-4 w-4" />
                      )}
                      Reject
                    </Button>
                    <Button onClick={handlePublish} disabled={isLoading}>
                      {isLoading ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      ) : (
                        <CheckCircle className="mr-2 h-4 w-4" />
                      )}
                      Submit URL
                    </Button>
                  </div>
                </div>
              </CardFooter>
            )}
          </Card>
        </div>
      </div>
    </PageLayout>
  );
}
