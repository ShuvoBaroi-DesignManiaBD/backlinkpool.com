"use client"

import { useState } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { ArrowLeft, ExternalLink, Check, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useAuth } from "@/components/auth-provider"
import DashboardNav from "@/components/dashboard-nav"

// Mock data for client order details
const mockOrderDetails = {
  "ORD-001": {
    id: "ORD-001",
    publisherName: "Tech Insights Blog",
    status: "Processing",
    date: "2023-05-15",
    price: 50,
    contentStatus: "Writing in progress",
    targetKeyword: "backlink strategies 2023",
    targetUrl: "https://example.com/backlink-strategies",
    anchorText: "effective backlink strategies",
    contentReview: false,
    writerType: "ai", // "ai" or "human"
    writerCost: 5, // 5 for AI, 25 for human
    content: "Content is currently being written by our team. It will be available for review soon.",
  },
  "ORD-002": {
    id: "ORD-002",
    publisherName: "Digital Marketing Hub",
    status: "Published",
    date: "2023-05-10",
    price: 50,
    contentStatus: "Published",
    targetKeyword: "SEO best practices",
    targetUrl: "https://example.com/seo-best-practices",
    anchorText: "SEO best practices",
    contentReview: true,
    content:
      "# SEO Best Practices for 2023\n\nSearch Engine Optimization continues to evolve, and staying current with best practices is essential for maintaining visibility online. This article explores the most effective SEO strategies for 2023.\n\n## Focus on User Experience\n\nGoogle's algorithms increasingly prioritize websites that offer excellent user experiences. This includes fast loading times, mobile responsiveness, and intuitive navigation.\n\n## Content Quality Remains King\n\nHigh-quality, relevant content continues to be the foundation of successful SEO. Content should address user needs, answer questions comprehensively, and provide genuine value.\n\n## Embrace Semantic Search\n\nRather than focusing solely on keywords, modern SEO requires understanding user intent and creating content that addresses the context behind searches.",
    publishedUrl: "https://example.com/blog/seo-best-practices-2023",
  },
  "ORD-003": {
    id: "ORD-003",
    publisherName: "Health & Wellness Today",
    status: "Waiting for Review",
    date: "2023-05-20",
    price: 45,
    contentStatus: "Content ready for review",
    targetKeyword: "health supplements guide",
    targetUrl: "https://example.com/health-supplements",
    anchorText: "comprehensive health supplements guide",
    contentReview: false,
    content:
      "# Complete Guide to Health Supplements in 2023\n\nNavigating the world of health supplements can be overwhelming with countless products promising miraculous results. This guide aims to provide evidence-based information to help you make informed decisions.\n\n## Understanding Supplement Categories\n\nSupplements can be broadly categorized into vitamins, minerals, herbs, amino acids, and specialty products. Each category serves different purposes and addresses specific health concerns.\n\n## Evaluating Supplement Quality\n\nNot all supplements are created equal. Look for products that have been third-party tested, follow Good Manufacturing Practices (GMP), and have transparent labeling of ingredients and dosages.\n\n## Common Supplements and Their Benefits\n\n### Vitamin D\nEssential for bone health and immune function, particularly important for those with limited sun exposure.\n\n### Omega-3 Fatty Acids\nSupport heart health, brain function, and may help reduce inflammation throughout the body.\n\n### Probiotics\nPromote gut health by maintaining a healthy balance of beneficial bacteria in your digestive system.",
  },
  "ORD-004": {
    id: "ORD-004",
    publisherName: "Finance Matters",
    status: "Ready to publish",
    date: "2023-05-05",
    price: 60,
    contentStatus: "Approved by client",
    targetKeyword: "investment strategies beginners",
    targetUrl: "https://example.com/beginner-investments",
    anchorText: "beginner-friendly investment strategies",
    contentReview: true,
    content:
      "# Investment Strategies for Beginners in 2023\n\nStarting your investment journey can feel intimidating, but with the right approach, anyone can begin building wealth through strategic investments. This guide covers essential strategies for those new to investing.\n\n## Start with Clear Financial Goals\n\nBefore investing, define what you're saving for and your time horizon. Short-term goals (under 5 years) require different strategies than long-term goals like retirement.\n\n## Build a Strong Foundation\n\nBefore diving into investments, ensure you have an emergency fund covering 3-6 months of expenses and have paid off high-interest debt.\n\n## Understand Risk Tolerance\n\nYour comfort with investment volatility should guide your asset allocation. Generally, younger investors can accept more risk for potentially higher returns, while those nearing retirement may prefer more conservative approaches.\n\n## Diversification is Key\n\nSpread investments across different asset classes (stocks, bonds, real estate) to reduce risk. Within each class, further diversify across industries, geographies, and company sizes.",
  },
  "ORD-005": {
    id: "ORD-005",
    publisherName: "Travel Adventures",
    status: "Rejected",
    date: "2023-06-01",
    price: 55,
    contentStatus: "Rejected by publisher",
    targetKeyword: "sustainable travel tips",
    targetUrl: "https://example.com/sustainable-travel",
    anchorText: "eco-friendly travel practices",
    contentReview: false,
    content: "This content was rejected by the publisher due to not meeting their editorial guidelines. Please contact support for more information.",
  },
}

export default function ClientOrderDetailPage() {
  const { user } = useAuth()
  const params = useParams()

  const orderId = params.id as string
  const [orderDetails, setOrderDetails] = useState(mockOrderDetails[orderId as keyof typeof mockOrderDetails])
  const [editedContent, setEditedContent] = useState(orderDetails?.content || "")
  const [isEditing, setIsEditing] = useState(false)
  const [improvementNotes, setImprovementNotes] = useState("")
  
  // Function to handle content approval
  const handleApproveContent = () => {
    setOrderDetails({
      ...orderDetails,
      status: "Ready to publish",
      contentStatus: "Approved by client",
      contentReview: true,
      content: isEditing ? editedContent : orderDetails.content
    })
    setIsEditing(false)
  }
  
  // Function to handle improvement request
  const handleRequestImprovement = () => {
    if (!improvementNotes.trim()) {
      alert("Please provide improvement notes for the writer.")
      return
    }
    
    setOrderDetails({
      ...orderDetails,
      status: "Processing",
      contentStatus: "Improvement requested",
      contentReview: true,
      content: isEditing ? editedContent : orderDetails.content
    })
    setIsEditing(false)
    // In a real application, we would save the improvement notes to the backend
    alert("Improvement request sent to the writer.")
  }
  
  // Function to handle content editing
  const handleSaveEdit = () => {
    setOrderDetails({
      ...orderDetails,
      content: editedContent
    })
    setIsEditing(false)
  }
  
  // Function to cancel editing
  const handleCancelEdit = () => {
    setEditedContent(orderDetails.content)
    setIsEditing(false)
  }

  if (!user || user.role !== "client") {
    return (
      <div className="flex h-screen items-center justify-center">
        <p>You don't have access to this page. Please login as a client.</p>
      </div>
    )
  }

  if (!orderDetails) {
    return (
      <div className="flex min-h-screen flex-col">
        <DashboardNav />
        <div className="container py-10">
          <div className="flex flex-col items-center justify-center py-20">
            <h1 className="text-2xl font-bold">Order not found</h1>
            <p className="text-muted-foreground mt-2">
              The order you're looking for doesn't exist or you don't have access to it.
            </p>
            <Button className="mt-4" asChild>
              <Link href="/client/orders">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Orders
              </Link>
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen flex-col">
      <div className="py-10">
        <div className="mb-4">
          <Button variant="outline" asChild>
            <Link href="/client/orders">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Orders
            </Link>
          </Button>
        </div>

        <div className="mb-8">
          <h1 className="text-3xl font-bold">Order {orderDetails.id}</h1>
          <p className="text-muted-foreground">Order details and status</p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Order Information</CardTitle>
              <CardDescription>Details about this backlink order</CardDescription>
            </CardHeader>
            <CardContent>
              <dl className="space-y-4">
                <div className="flex justify-between">
                  <dt className="font-medium">Order ID:</dt>
                  <dd>{orderDetails.id}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="font-medium">Publisher:</dt>
                  <dd>{orderDetails.publisherName}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="font-medium">Date:</dt>
                  <dd>{orderDetails.date}</dd>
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
                        orderDetails.status === "Published"
                          ? "bg-green-100 text-green-800"
                          : "bg-yellow-100 text-yellow-800"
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
                <div className="flex justify-between">
                  <dt className="font-medium">Target URL:</dt>
                  <dd className="truncate max-w-[200px]">{orderDetails.targetUrl}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="font-medium">Anchor Text:</dt>
                  <dd>{orderDetails.anchorText}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="font-medium">Content Review:</dt>
                  <dd>{orderDetails.contentReview ? "Yes" : "No"}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="font-medium">Writer Type:</dt>
                  <dd>
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        orderDetails.writerType === "human"
                          ? "bg-blue-100 text-blue-800"
                          : "bg-gray-100 text-gray-800"
                      }`}
                    >
                      {orderDetails.writerType === "human" ? "Human Writer" : "AI Writer"}
                    </span>
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="font-medium">Writer Cost:</dt>
                  <dd>€{orderDetails.writerCost}</dd>
                </div>
              </dl>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Content Status</CardTitle>
              <CardDescription>
                {orderDetails.status === "Published" ? "Published content and URL" : "Content status and preview"}
              </CardDescription>
              {/* Status notification banner */}
              {orderDetails.status === "Waiting for Review" && (
                <div className="mt-2 rounded-md bg-purple-50 p-3 border border-purple-200">
                  <p className="text-sm text-purple-800 font-medium">
                    This content is waiting for your review. Please approve it or request improvements.
                  </p>
                </div>
              )}
              {orderDetails.status === "Ready to publish" && (
                <div className="mt-2 rounded-md bg-blue-50 p-3 border border-blue-200">
                  <p className="text-sm text-blue-800 font-medium">
                    Content approved! The publisher will now proceed with publishing.
                  </p>
                </div>
              )}
              {orderDetails.contentStatus === "Improvement requested" && (
                <div className="mt-2 rounded-md bg-amber-50 p-3 border border-amber-200">
                  <p className="text-sm text-amber-800 font-medium">
                    You've requested improvements. The writer is working on your feedback.
                  </p>
                </div>
              )}
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="rounded-md border p-4">
                  <h3 className="font-medium mb-2">Content Status:</h3>
                  <p
                    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      orderDetails.contentStatus === "Published"
                        ? "bg-green-100 text-green-800"
                        : "bg-yellow-100 text-yellow-800"
                    }`}
                  >
                    {orderDetails.contentStatus}
                  </p>
                </div>

                {/* Content display and editing section */}
                {orderDetails.status === "Processing" && orderDetails.contentStatus !== "Improvement requested" ? (
                  <div className="rounded-md bg-muted p-4">
                    <p>{orderDetails.content}</p>
                  </div>
                ) : orderDetails.status === "Waiting for Review" || orderDetails.status === "Processing" ? (
                  <div className="space-y-4">
                    {isEditing ? (
                      <div className="space-y-2">
                        <Label htmlFor="content-editor">Edit Content</Label>
                        <Textarea
                          id="content-editor"
                          value={editedContent}
                          onChange={(e) => setEditedContent(e.target.value)}
                          className="min-h-[300px] font-mono"
                        />
                        <div className="flex gap-2">
                          <Button onClick={handleSaveEdit} size="sm">
                            Save Changes
                          </Button>
                          <Button onClick={handleCancelEdit} variant="outline" size="sm">
                            Cancel
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <div className="rounded-md border p-4 max-h-96 overflow-y-auto whitespace-pre-wrap">
                          {orderDetails.content}
                        </div>
                        <Button onClick={() => setIsEditing(true)} variant="outline" size="sm">
                          Edit Content
                        </Button>
                      </div>
                    )}
                    
                    {/* Review actions for Waiting for Review status */}
                    {orderDetails.status === "Waiting for Review" && !isEditing && (
                      <div className="space-y-4 mt-6 border-t pt-4">
                        <h3 className="font-medium">Review Actions</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <Button 
                              onClick={() => document.getElementById("improvement-notes")?.focus()}
                              variant="destructive"
                              className="w-full"
                            >
                              <X className="mr-2 h-4 w-4" />
                              Request Improvement
                            </Button>
                          </div>
                          <div>
                            <Button 
                              onClick={handleApproveContent}
                              className="w-full bg-green-600 hover:bg-green-700"
                            >
                              <Check className="mr-2 h-4 w-4" />
                              Approve Content
                            </Button>
                          </div>
                        </div>
                        
                        <div className="space-y-2">
                          <Label htmlFor="improvement-notes">Improvement Notes (required for improvement request)</Label>
                          <Textarea
                            id="improvement-notes"
                            placeholder="Please provide detailed notes on what needs to be improved..."
                            value={improvementNotes}
                            onChange={(e) => setImprovementNotes(e.target.value)}
                            className="min-h-[100px]"
                          />
                          <Button 
                            onClick={handleRequestImprovement}
                            variant="outline"
                            disabled={!improvementNotes.trim()}
                          >
                            Submit Improvement Request
                          </Button>
                        </div>
                      </div>
                    )}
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
                      className="flex items-center text-primary hover:underline break-all"
                    >
                      {orderDetails.publishedUrl}
                      <ExternalLink className="ml-1 h-4 w-4" />
                    </a>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

