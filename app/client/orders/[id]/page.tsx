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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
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
          contentType: data.content_type || "client-provided",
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

  // Helper to format content type
  const formatContentType = (type: string) => {
    switch (type) {
      case 'ai-generated': return 'AI Generated'
      case 'client-provided': return 'Client Provided'
      case 'copywriter': return 'Copywriter'
      case 'media-partner': return 'Media Partner'
      default: return type?.replace(/-/g, ' ') || 'Unknown'
    }
  }

  // Helper to get status badge variant
  const getStatusVariant = (status: string) => {
    if (status === 'Approved by client' || status === 'Published') return 'default' // default is usually primary/black
    if (status === 'Improvement requested') return 'destructive'
    if (status === 'Pending' || status === 'Waiting for Review') return 'secondary'
    return 'outline'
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

  console.log(orderDetails);
  
  return (
    <div className="flex min-h-screen flex-col bg-muted/10">
      <div className="container py-10 max-w-5xl">
        <div className="mb-6 flex items-center justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
              <Link href="/client/orders" className="hover:text-foreground transition-colors">
                Orders
              </Link>
              <span>/</span>
              <span>{orderDetails.id}</span>
            </div>
            <h1 className="text-3xl font-bold tracking-tight">Order Details</h1>
            <p className="text-muted-foreground">Manage your order and review content</p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-base px-4 py-1">
              {orderDetails.status}
            </Badge>
          </div>
        </div>

        <Tabs defaultValue="content" className="w-full space-y-6">
          <TabsList className="grid w-full grid-cols-2 max-w-[400px]">
            <TabsTrigger value="content">Content & Review</TabsTrigger>
            <TabsTrigger value="details">Order Information</TabsTrigger>
          </TabsList>

          <TabsContent value="details" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Order Information</CardTitle>
                <CardDescription>Details about this backlink order</CardDescription>
              </CardHeader>
              <CardContent>
                <dl className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6 text-sm">
                  <div className="space-y-1">
                    <dt className="text-muted-foreground font-medium">Order ID</dt>
                    <dd className="font-medium">{orderDetails.id}</dd>
                  </div>
                  <div className="space-y-1">
                    <dt className="text-muted-foreground font-medium">Publisher</dt>
                    <dd className="font-medium">{orderDetails.publisherName}</dd>
                  </div>
                  <div className="space-y-1">
                    <dt className="text-muted-foreground font-medium">Date Created</dt>
                    <dd className="font-medium">{orderDetails.date}</dd>
                  </div>
                  <div className="space-y-1">
                    <dt className="text-muted-foreground font-medium">Price</dt>
                    <dd className="font-medium">€{orderDetails.price}</dd>
                  </div>
                  <div className="space-y-1">
                    <dt className="text-muted-foreground font-medium">Content Type</dt>
                    <dd>
                      <Badge variant="secondary">{formatContentType(orderDetails.contentType)}</Badge>
                    </dd>
                  </div>
                  <div className="space-y-1">
                    <dt className="text-muted-foreground font-medium">Target Keyword</dt>
                    <dd className="font-medium">{orderDetails.targetKeyword}</dd>
                  </div>
                  <div className="space-y-1">
                    <dt className="text-muted-foreground font-medium">Target URL</dt>
                    <dd className="font-medium truncate max-w-[300px]" title={orderDetails.targetUrl}>
                      {orderDetails.targetUrl}
                    </dd>
                  </div>
                  <div className="space-y-1">
                    <dt className="text-muted-foreground font-medium">Anchor Text</dt>
                    <dd className="font-medium">{orderDetails.anchorText}</dd>
                  </div>
                  <div className="space-y-1">
                    <dt className="text-muted-foreground font-medium">Writer Cost</dt>
                    <dd className="font-medium">€{orderDetails.writerCost}</dd>
                  </div>
                </dl>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="content" className="space-y-6">
            <Card>
              <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
                <div className="space-y-1">
                  <CardTitle>Article Content</CardTitle>
                  <CardDescription>
                    Review the content before it gets published
                  </CardDescription>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground">Type:</span>
                    <Badge variant="outline">{formatContentType(orderDetails.contentType)}</Badge>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground">Status:</span>
                    <Badge variant={getStatusVariant(orderDetails.contentStatus) as any}>
                        {orderDetails.contentStatus}
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-6">
                {/* Status notification banners */}
                {orderDetails.status === "Waiting for Review" && (
                  <div className="mb-6 rounded-md bg-purple-50 p-4 border border-purple-200 flex items-start gap-3">
                    <div className="h-5 w-5 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center shrink-0 mt-0.5">
                      <span className="block h-2 w-2 rounded-full bg-current" />
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-purple-900">Action Required</h4>
                      <p className="text-sm text-purple-700 mt-1">
                        This content is waiting for your review. Please approve it or request improvements.
                      </p>
                    </div>
                  </div>
                )}
                {orderDetails.status === "Ready to publish" && (
                  <div className="mb-6 rounded-md bg-green-50 p-4 border border-green-200 flex items-start gap-3">
                    <Check className="h-5 w-5 text-green-600 mt-0.5" />
                    <div>
                      <h4 className="text-sm font-semibold text-green-900">Approved</h4>
                      <p className="text-sm text-green-700 mt-1">
                        Content approved! The publisher will now proceed with publishing.
                      </p>
                    </div>
                  </div>
                )}
                {orderDetails.contentStatus === "Improvement requested" && (
                  <div className="mb-6 rounded-md bg-amber-50 p-4 border border-amber-200 flex items-start gap-3">
                    <div className="h-5 w-5 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center shrink-0 mt-0.5">
                      <span className="block h-2 w-2 rounded-full bg-current" />
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-amber-900">Improvement Requested</h4>
                      <p className="text-sm text-amber-700 mt-1">
                        You've requested improvements. The writer is working on your feedback.
                      </p>
                    </div>
                  </div>
                )}

                {/* Content Display / Editor */}
                <div className="rounded-lg border bg-card text-card-foreground shadow-sm overflow-hidden">
                  {isEditing ? (
                    <div className="p-4 space-y-4">
                      <div className="flex items-center justify-between">
                        <Label htmlFor="content-editor">Edit Content (HTML)</Label>
                        <div className="flex gap-2">
                          <Button onClick={handleCancelEdit} variant="outline" size="sm">
                            Cancel
                          </Button>
                          <Button onClick={handleSaveEdit} size="sm">
                            Save Changes
                          </Button>
                        </div>
                      </div>
                      <Textarea
                        id="content-editor"
                        value={editedContent}
                        onChange={(e) => setEditedContent(e.target.value)}
                        className="min-h-[500px] font-mono text-sm"
                      />
                    </div>
                  ) : (
                    <div className="relative">
                      <div className="absolute top-4 right-4 z-10 flex gap-2">
                        {orderDetails.status === "Published" && (
                            <Button size="sm" variant="secondary" asChild>
                                <a href={orderDetails.publishedUrl} target="_blank" rel="noopener noreferrer">
                                    <ExternalLink className="mr-2 h-3 w-3" />
                                    View Live
                                </a>
                            </Button>
                        )}
                        {(orderDetails.status === "Waiting for Review" || orderDetails.status === "Processing") && (
                          <Button onClick={() => setIsEditing(true)} variant="secondary" size="sm">
                            Edit
                          </Button>
                        )}
                      </div>
                      
                      <div className="p-8 bg-white dark:bg-zinc-950 min-h-[300px]">
                        {/* Content Rendering */}
                        <div 
                          className="prose prose-stone dark:prose-invert max-w-none 
                            [&_h1]:text-3xl [&_h1]:font-bold [&_h1]:mb-4 [&_h1]:mt-8
                            [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:mb-3 [&_h2]:mt-6
                            [&_h3]:text-xl [&_h3]:font-medium [&_h3]:mb-2 [&_h3]:mt-4
                            [&_p]:mb-4 [&_p]:leading-relaxed
                            [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:mb-4
                            [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:mb-4
                            [&_li]:mb-1
                            [&_a]:text-primary [&_a]:underline [&_a]:underline-offset-4
                            [&_blockquote]:border-l-4 [&_blockquote]:border-muted [&_blockquote]:pl-4 [&_blockquote]:italic [&_blockquote]:my-4
                            [&_img]:rounded-lg [&_img]:max-w-full [&_img]:my-6
                            [&_pre]:bg-muted [&_pre]:p-4 [&_pre]:rounded-lg [&_pre]:overflow-x-auto [&_pre]:my-4
                            [&_code]:bg-muted [&_code]:px-1 [&_code]:py-0.5 [&_code]:rounded [&_code]:font-mono [&_code]:text-sm
                          "
                          dangerouslySetInnerHTML={{ __html: orderDetails.content || "<p class='text-muted-foreground italic'>No content available yet.</p>" }}
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Review Actions */}
                {orderDetails.status === "Waiting for Review" && !isEditing && (
                  <div className="mt-8 pt-6 border-t">
                    <h3 className="text-lg font-medium mb-4">Review Decision</h3>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      <div className="space-y-4 p-4 rounded-lg border border-red-100 bg-red-50/50 dark:bg-red-950/10 dark:border-red-900/20">
                        <h4 className="font-medium text-red-900 dark:text-red-200">Request Changes</h4>
                        <Label htmlFor="improvement-notes" className="sr-only">Improvement Notes</Label>
                        <Textarea
                          id="improvement-notes"
                          placeholder="Describe what needs to be changed..."
                          value={improvementNotes}
                          onChange={(e) => setImprovementNotes(e.target.value)}
                          className="min-h-[100px] bg-white dark:bg-background"
                        />
                        <Button 
                          onClick={handleRequestImprovement}
                          variant="destructive"
                          className="w-full"
                          disabled={!improvementNotes.trim()}
                        >
                          <X className="mr-2 h-4 w-4" />
                          Request Improvement
                        </Button>
                      </div>
                      
                      <div className="space-y-4 p-4 rounded-lg border border-green-100 bg-green-50/50 dark:bg-green-950/10 dark:border-green-900/20 flex flex-col justify-between">
                        <div>
                          <h4 className="font-medium text-green-900 dark:text-green-200">Approve Content</h4>
                          <p className="text-sm text-green-700 dark:text-green-300 mt-1">
                            Once approved, the content will be sent to the publisher for publication. This action cannot be undone.
                          </p>
                        </div>
                        <Button 
                          onClick={handleApproveContent}
                          className="w-full bg-green-600 hover:bg-green-700 text-white"
                        >
                          <Check className="mr-2 h-4 w-4" />
                          Approve & Publish
                        </Button>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
