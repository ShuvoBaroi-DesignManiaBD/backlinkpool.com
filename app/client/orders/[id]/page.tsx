"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { ArrowLeft, ExternalLink, Check, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useAuth } from "@/components/auth-provider"
import { createBClient } from "@/lib/supabase/client"
import { format } from "date-fns"

export default function ClientOrderDetailPage() {
  const { user } = useAuth()
  const params = useParams()
  const supabase = createBClient()

  const orderId = params.id as string
  const [orderDetails, setOrderDetails] = useState<any>(null)
  const [editedContent, setEditedContent] = useState("")
  const [isEditing, setIsEditing] = useState(false)
  const [improvementNotes, setImprovementNotes] = useState("")
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchOrderDetails = async () => {
      if (!user) return

      setIsLoading(true)
      try {
        const { data, error } = await supabase
          .from('orders')
          .select(`
            *,
            domains (
              domain
            ),
            guest_posts (
              prompt,
              article_title,
              keywords,
              content,
              ai_generated,
              price
            )
          `)
          .eq('id', orderId)
          .single()

        if (error) throw error

        const guestPost = data.guest_posts?.[0] || {}

        setOrderDetails({
          id: data.id,
          publisherName: data.domains?.domain || "Unknown Publisher",
          status: data.status,
          date: format(new Date(data.created_at), "dd-MM-yyyy"),
          price: data.price,
          contentStatus: data.content_status || "Pending",
          targetKeyword: guestPost.keywords || data.keywords || "N/A",
          targetUrl: data.target_url,
          anchorText: data.anchor_text,
          contentReview: data.status === "Waiting for Review",
          writerType: guestPost.ai_generated ? "ai" : "human",
          writerCost: guestPost.price || 0,
          content: guestPost.content || data.content || "",
          publishedUrl: data.publisher_url
        })
        setEditedContent(guestPost.content || data.content || "")
      } catch (error) {
        console.error("Error fetching order details:", error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchOrderDetails()
  }, [orderId, user, supabase])
  
  // Function to handle content approval
  const handleApproveContent = async () => {
    try {
        const { error } = await supabase
            .from('orders')
            .update({
                status: "Ready to publish",
                content_status: "Approved by client"
            })
            .eq('id', orderId)

        if (error) throw error

        // Also update content if edited
        if (isEditing) {
             const { error: guestPostError } = await supabase
                .from('guest_posts')
                .update({ content: editedContent })
                .eq('order_id', orderId)
            
            if (guestPostError) throw guestPostError
        }

        setOrderDetails({
            ...orderDetails,
            status: "Ready to publish",
            contentStatus: "Approved by client",
            contentReview: true,
            content: isEditing ? editedContent : orderDetails.content
        })
        setIsEditing(false)
    } catch (error) {
        console.error("Error approving content:", error)
        alert("Failed to approve content. Please try again.")
    }
  }
  
  // Function to handle improvement request
  const handleRequestImprovement = async () => {
    if (!improvementNotes.trim()) {
      alert("Please provide improvement notes for the writer.")
      return
    }
    
    try {
        const { error } = await supabase
            .from('orders')
            .update({
                status: "Processing",
                content_status: "Improvement requested",
                requirements: improvementNotes // Storing notes in requirements for now, or create a new field/table for notes
            })
            .eq('id', orderId)

        if (error) throw error

        setOrderDetails({
            ...orderDetails,
            status: "Processing",
            contentStatus: "Improvement requested",
            contentReview: true,
            content: isEditing ? editedContent : orderDetails.content
        })
        setIsEditing(false)
        alert("Improvement request sent to the writer.")
    } catch (error) {
        console.error("Error requesting improvement:", error)
        alert("Failed to send request. Please try again.")
    }
  }
  
  // Function to handle content editing
  const handleSaveEdit = async () => {
    try {
        const { error } = await supabase
            .from('guest_posts')
            .update({ content: editedContent })
            .eq('order_id', orderId)

        if (error) throw error

        setOrderDetails({
            ...orderDetails,
            content: editedContent
        })
        setIsEditing(false)
    } catch (error) {
        console.error("Error saving content:", error)
        alert("Failed to save content. Please try again.")
    }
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

  if (isLoading) {
      return <div className="flex h-screen items-center justify-center">Loading...</div>
  }

  if (!orderDetails) {
    return (
      <div className="flex min-h-screen flex-col">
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

