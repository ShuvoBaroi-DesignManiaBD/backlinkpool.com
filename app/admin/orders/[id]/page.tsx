"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Loader2,
  User,
  Calendar,
  Euro,
  FileText,
  Globe,
  ExternalLink,
  MessageSquare,
  CheckCircle,
  AlertCircle,
  Clock,
  Maximize2,
  Minimize2,
  Eye,
  PenTool
} from "lucide-react";

import "./article-styles.css";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/components/auth-provider";
import { createBClient } from "@/lib/supabase/client";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";

import { PublisherSelector, Publisher } from "./publisher-selector";

interface OrderDetails {
  id: string;
  clientName: string;
  clientId: string;
  publisherName: string;
  publisherId: string | null;
  status: string;
  date: string;
  price: number;
  contentStatus: string | null;
  keywords: string | null;
  targetKeyword: string | null;
  targetUrl: string | null;
  anchorText: string | null;
  contentReview: boolean;
  content: string | null;
  assignedWriter: string | null;
  writerId: string | null;
  publishedUrl: string | null;
  websiteName: string | null;
  websiteUrl: string | null;
  contentType: string | null;
  requirements: string | null;
  // This might need to be adjusted if you want to store publisher_id from the publishers table
  // But typically orders link to a specific "website" or "publisher entity"
  // If the schema changed to link to `publishers` table instead of `websites` table, 
  // we need to know the foreign key.
  // Assuming 'publisher_id' in orders table refers to the user ID (profile_id) or the new publisher ID.
  // Based on the prompt "instead of the website have to fetch from 'publishers' table",
  // it implies the selection logic changes.
  // Let's assume the order still has a `publisher_id` field.
  // If the `orders` table has a `publisher_id` FK that now points to `public.publishers.id`, that's a big schema change.
  // BUT the prompt says "instead of the website have to fetch from 'publishers' table".
  // This likely means the *selection list* comes from `publishers` table.
  // The `orders` table schema wasn't explicitly said to change, but `publisher_id` usually refers to `auth.users` or `profiles`.
  // If we are assigning a "Publisher Entity" from the `publishers` table, we might need to store that ID.
  // Let's assume for now we are storing the `id` from `publishers` table into `orders.publisher_id` 
  // OR we are just using the `publishers` table to find the user `profile_id` and storing that.
  //
  // Looking at the schema provided:
  // publishers table has `id` (uuid) and `profile_id` (uuid, fk to profiles).
  //
  // The existing `orders` table has `publisher_id` which references `auth.users(id)`/`profiles(id)`.
  //
  // Option A: We select a Publisher from `publishers` table, and store `publishers.profile_id` into `orders.publisher_id`.
  // Option B: We store `publishers.id` into `orders.publisher_id`. This would require dropping the FK constraint to `auth.users` if it exists and pointing to `publishers`.
  //
  // Given I cannot see the `orders` table FK constraints change in the prompt, I will assume Option A:
  // We use the `publishers` table to pick a vendor, but we link the order to their `profile_id` (User ID).
  //
  // HOWEVER, the prompt says "select a publisher which will be fetched from database".
  // The `orders` table has `website_id` and `publisher_id`.
  // If we are selecting from `publishers` table (which seems to replace `websites` table concept or augment it),
  // we might effectively be ignoring `website_id` or the `publishers` table acts as the "Service Provider".
  //
  // Let's look at the previous code:
  // `website_id: selectedSite.id`
  // `publisher_id: selectedSite.owner_id`
  //
  // If we switch to `publishers` table:
  // We probably don't have `website_id` anymore if `publishers` table doesn't map 1:1 to a website.
  // The `publishers` schema has `profile_url` but not necessarily a specific "website for sale".
  // It looks like a "Service Provider" listing.
  //
  // I will update the state to store `publishers` and the selection logic.

  // existing fields...
  websiteId: string | null;
}

export default function AdminOrderDetailPage() {
  const { user } = useAuth();
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();

  const [order, setOrder] = useState<OrderDetails | null>(null);
  const [publishers, setPublishers] = useState<Publisher[]>([]); // Changed from websites

  const [loadingOrder, setLoadingOrder] = useState(true);
  const [isAssigning, setIsAssigning] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const supabase = createBClient();
  const orderId = params.id as string;

  const [isFullScreen, setIsFullScreen] = useState(false);
  const [isPreviewMode, setIsPreviewMode] = useState(false);

  const fetchOrderDetails = async () => {
    try {
      setLoadingOrder(true);

      // Fetch order details with website info
      const { data: orderData, error: orderError } = await supabase
        .from("orders")
        .select(`
          *,
          website:websites(id, name, url)
        `)
        .eq("id", orderId)
        .single();

      if (orderError) throw orderError;
      if (!orderData) throw new Error("Order not found");

      // Fetch client profile
      const { data: clientData } = await supabase
        .from("profiles")
        .select("full_name")
        .eq("id", orderData.client_id)
        .single();

      // Fetch publisher profile if exists
      let publisherName = "Unknown Publisher";
      if (orderData.publisher_id) {
        // First try to fetch from publishers table (assuming publisher_id could be a publisher entity ID)
        const { data: publisherEntity } = await supabase
          .from("publishers")
          .select("seller_name, profile_id")
          .eq("id", orderData.publisher_id)
          .maybeSingle();

        if (publisherEntity) {
          publisherName = publisherEntity.seller_name;
        } else {
          // Fallback: try to fetch from profiles (assuming publisher_id is a user ID)
          const { data: publisherData } = await supabase
            .from("profiles")
            .select("full_name")
            .eq("id", orderData.publisher_id)
            .maybeSingle();

          if (publisherData) publisherName = publisherData.full_name || "Unknown Publisher";
        }
      } else {
        publisherName = "Unassigned";
      }

      // Fetch guest post details (content, keywords)
      const { data: guestPostData } = await supabase
        .from("guest_posts")
        .select("content, keywords, writer_id")
        .eq("order_id", orderId)
        .maybeSingle();

      // Determine writer info
      let writerName: string | null = null;
      let writerId: string | null = null;

      // Check assignments table first for active assignment
      const { data: assignmentData } = await supabase
        .from("assignments")
        .select("writer_id, status")
        .eq("order_id", orderId)
        .maybeSingle();

      if (assignmentData?.writer_id) {
        writerId = assignmentData.writer_id;
      } else if (guestPostData?.writer_id) {
        writerId = guestPostData.writer_id;
      }

      if (writerId) {
        const { data: writerData } = await supabase
          .from("profiles")
          .select("full_name")
          .eq("id", writerId)
          .single();
        if (writerData) writerName = writerData.full_name;
      }

      // Construct the order object
      const formattedOrder: OrderDetails = {
        id: orderData.id,
        clientName: clientData?.full_name || "Unknown Client",
        clientId: orderData.client_id,
        publisherName: publisherName,
        publisherId: orderData.publisher_id,
        status: orderData.status,
        date: new Date(orderData.created_at).toLocaleDateString(),
        price: orderData.price,
        contentStatus: orderData.content_status || "Pending",
        keywords: orderData?.keywords || null,
        targetKeyword: orderData.target_keyword || null,
        anchorText: orderData.anchor_text,
        targetUrl: orderData.target_url || null,
        contentReview: orderData.content_status === "Ready for review",
        content: guestPostData?.content || orderData.content || "No content available yet.",
        assignedWriter: writerName,
        writerId: writerId,
        publishedUrl: orderData.publisher_url || null,
        websiteName: orderData.website?.name || null,
        websiteUrl: orderData.website?.url || null,
        websiteId: orderData.website_id || null,
        contentType: orderData.content_type || null,
        requirements: orderData.requirements || null,
      };

      setOrder(formattedOrder);

    } catch (error) {
      console.error("Error fetching order:", error);
      toast({
        title: "Error",
        description: "Failed to load order details. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoadingOrder(false);
    }
  };

  const fetchPublishers = async () => {
    try {
      const { data, error } = await supabase
        .from("publishers")
        .select(`
          id, 
          seller_name,
          profile_url,
          profile_id,
          package_features,
          pricing_tiers,
          star_rating,
          total_reviews
        `);

      if (error) throw error;

      setPublishers(data || []);
    } catch (error) {
      console.error("Error fetching publishers:", error);
    }
  };

  useEffect(() => {
    if (orderId) {
      fetchOrderDetails();
      fetchPublishers();
    }
  }, [orderId, supabase, toast]);

  const handleAssignPublisher = async (publisherId: string) => {

    if (!publisherId) {
      toast({
        title: "Selection Required",
        description: "Please select a publisher to assign.",
        variant: "destructive",
      });
      return;
    }

    setIsAssigning(true);
    try {
      const selectedPublisher = publishers.find(p => p.id === publisherId);
      if (!selectedPublisher) throw new Error("Selected publisher not found");

      // Based on user feedback:
      // The `orders.publisher_id` column should store the `publishers.id` (UUID of the publisher entity), 
      // NOT the `profile_id` (User ID).

      const { error } = await supabase
        .from("orders")
        .update({
          publisher_id: selectedPublisher.id,
          website_id: null
        })
        .eq("id", orderId);

      if (error) throw error;

      toast({
        title: "Publisher Assigned",
        description: `Successfully assigned to ${selectedPublisher.seller_name}`,
      });

      // Refresh order details
      await fetchOrderDetails();

    } catch (error) {
      console.error("Error assigning publisher:", error);
      toast({
        title: "Assignment Failed",
        description: "Could not assign the publisher. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsAssigning(false);
    }
  };

  const handleApproveContent = async () => {
    setIsLoading(true);
    // Logic for approving content would go here
    // For now, simulate success
    await new Promise((resolve) => setTimeout(resolve, 1000));

    toast({
      title: "Content Approved",
      description: "The content has been approved and sent to the publisher.",
    });

    setIsLoading(false);
    // In a real app, update status in DB
  };

  if (!user || user.role !== "admin") {
    return (
      <div className="flex h-screen items-center justify-center">
        <Alert variant="destructive" className="max-w-md">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Access Denied</AlertTitle>
          <AlertDescription>
            You don't have permission to view this page. Please login as an admin.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  if (loadingOrder) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <div className="text-center space-y-2">
          <h1 className="text-2xl font-bold">Order not found</h1>
          <p className="text-muted-foreground">The requested order could not be located.</p>
        </div>
        <Button asChild variant="outline">
          <Link href="/admin/orders">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Orders
          </Link>
        </Button>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Published": return "bg-green-100 text-green-800 hover:bg-green-100";
      case "Ready to Publish": return "bg-blue-100 text-blue-800 hover:bg-blue-100";
      case "Processing": return "bg-yellow-100 text-yellow-800 hover:bg-yellow-100";
      case "Rejected": return "bg-red-100 text-red-800 hover:bg-red-100";
      default: return "bg-gray-100 text-gray-800 hover:bg-gray-100";
    }
  };

  return (
    <div className="space-y-8 pb-10">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-muted-foreground mb-2">
            <Link href="/admin/orders" className="hover:text-primary transition-colors">
              Orders
            </Link>
            <span>/</span>
            <span>Details</span>
          </div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold tracking-tight">Order {order.id.slice(0, 8)}...</h1>
            <Badge className={getStatusColor(order.status)} variant="secondary">
              {order.status}
            </Badge>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" asChild>
            <Link href="/admin/orders">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back
            </Link>
          </Button>
          <Button variant="destructive" size="sm">
            Cancel Order
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">

        {/* Main Content Column */}
        <div className="lg:col-span-2 space-y-6">

          {/* Order Overview */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-primary" />
                Order Overview
              </CardTitle>
            </CardHeader>
            <CardContent className="grid sm:grid-cols-2 gap-6">
              <div className="space-y-1">
                <Label className="text-muted-foreground">Client</Label>
                <div className="flex items-center gap-2 font-medium">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <Link href={`/admin/clients/${order.clientId}`} className="hover:underline text-primary">
                    {order.clientName}
                  </Link>
                </div>
              </div>

              <div className="space-y-1">
                <Label className="text-muted-foreground">Date Created</Label>
                <div className="flex items-center gap-2 font-medium">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  {order.date}
                </div>
              </div>

              <div className="space-y-1">
                <Label className="text-muted-foreground">Price</Label>
                <div className="flex items-center gap-2 font-medium">
                  <Euro className="h-4 w-4 text-muted-foreground" />
                  {order.price.toFixed(2)}
                </div>
              </div>

              <div className="space-y-1">
                <Label className="text-muted-foreground">Content Type</Label>
                <div className="font-medium">
                  {order.contentType || "Standard Guest Post"}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* SEO & Content Details */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="h-5 w-5 text-primary" />
                SEO & Content Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-muted-foreground text-xs uppercase tracking-wider">Target Keyword</Label>
                  <div className="font-medium p-2 bg-muted/50 rounded-md border">
                    {order.keywords || "Not specified"}
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-muted-foreground text-xs uppercase tracking-wider">Anchor Text</Label>
                  <div className="font-medium p-2 bg-muted/50 rounded-md border">
                    {order.anchorText || "Not specified"}
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label className="text-muted-foreground text-xs uppercase tracking-wider">Target URL</Label>
                <div className="flex items-center gap-2 p-2 bg-muted/50 rounded-md border text-sm overflow-hidden">
                  <ExternalLink className="h-4 w-4 text-muted-foreground shrink-0" />
                  <a href={order.targetUrl || "#"} target="_blank" rel="noopener noreferrer" className="truncate hover:underline text-primary">
                    {order.targetUrl || "Not specified"}
                  </a>
                </div>
              </div>

              {order.requirements && (
                <div className="space-y-1.5">
                  <Label className="text-muted-foreground text-xs uppercase tracking-wider">Client Requirements</Label>
                  <div className="p-3 bg-yellow-50/50 border border-yellow-100 rounded-md text-sm text-yellow-900">
                    {order.requirements}
                  </div>
                </div>
              )}

              <div className="space-y-2 pt-2">
                <div className="flex items-center justify-between">
                  <Label className="text-base font-semibold">Article Content</Label>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className={order.contentStatus === 'Published' ? 'border-green-500 text-green-600' : ''}>
                      {order.contentStatus || "Pending"}
                    </Badge>
                    {order.content && order.status !== "Processing" && (
                      <>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-6 w-6 p-0"
                          onClick={() => setIsPreviewMode(!isPreviewMode)}
                          title={isPreviewMode ? "Edit Mode" : "Preview Mode"}
                        >
                          {isPreviewMode ? <PenTool className="h-4 w-4" /> : <Eye className="h-4 w-4 text-muted-foreground hover:text-primary" />}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-6 w-6 p-0"
                          onClick={() => setIsFullScreen(true)}
                          title="View Full Screen"
                        >
                          <Maximize2 className="h-4 w-4 text-muted-foreground hover:text-primary" />
                        </Button>
                      </>
                    )}
                  </div>
                </div>

                {order.status === "Processing" && !order.content ? (
                  <div className="flex flex-col items-center justify-center h-40 border-2 border-dashed rounded-lg bg-muted/30 text-muted-foreground">
                    <Clock className="h-8 w-8 mb-2 opacity-50" />
                    <p>Content is currently being written</p>
                  </div>
                ) : (
                  <div className={`rounded-md border p-4 max-h-[400px] overflow-y-auto bg-card text-sm leading-relaxed relative group article-content ${!isPreviewMode ? 'whitespace-pre-wrap' : ''}`}>
                    {isPreviewMode ? (
                      <div dangerouslySetInnerHTML={{ __html: order.content || "" }} />
                    ) : (
                      order.content || "No content available yet."
                    )}

                    {/* Hover expand button */}
                    {order.content && (
                      <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                        <Button
                          variant="secondary"
                          size="sm"
                          className="h-8 px-2 text-xs shadow-sm"
                          onClick={() => setIsPreviewMode(!isPreviewMode)}
                        >
                          {isPreviewMode ? <PenTool className="h-3 w-3 mr-1" /> : <Eye className="h-3 w-3 mr-1" />}
                          {isPreviewMode ? "Code" : "Preview"}
                        </Button>
                        <Button
                          variant="secondary"
                          size="sm"
                          className="h-8 px-2 text-xs shadow-sm"
                          onClick={() => setIsFullScreen(true)}
                        >
                          <Maximize2 className="h-3 w-3 mr-1" />
                          Expand
                        </Button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Full Screen Content Dialog */}
              <Dialog open={isFullScreen} onOpenChange={setIsFullScreen}>
                <DialogContent className="max-w-[90vw] w-full h-[90vh] flex flex-col p-0 gap-0">
                  <DialogHeader className="px-6 py-4 border-b flex flex-row items-center justify-between space-y-0">
                    <div className="flex items-center gap-2">
                      <DialogTitle className="text-xl flex items-center gap-2">
                        <FileText className="h-5 w-5 text-primary" />
                        Article Content Review
                      </DialogTitle>
                    </div>
                    <div className="flex items-center gap-2 mr-8">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setIsPreviewMode(!isPreviewMode)}
                      >
                        {isPreviewMode ? <PenTool className="h-4 w-4 mr-2" /> : <Eye className="h-4 w-4 mr-2" />}
                        {isPreviewMode ? "View Code" : "Preview HTML"}
                      </Button>
                    </div>
                  </DialogHeader>

                  <div className="flex-1 overflow-hidden flex flex-col bg-muted/10">
                    <div className="flex-1 overflow-auto p-6 md:p-10 max-w-4xl mx-auto w-full bg-background shadow-sm my-4 rounded-lg border article-content">
                      {isPreviewMode ? (
                        <div dangerouslySetInnerHTML={{ __html: order.content || "" }} />
                      ) : (
                        <div className="prose prose-sm md:prose-base max-w-none whitespace-pre-wrap leading-relaxed font-mono text-sm">
                          {order.content}
                        </div>
                      )}
                    </div>
                  </div>

                  <DialogFooter className="px-6 py-4 border-t bg-background">
                    <div className="flex items-center justify-between w-full">
                      <div className="text-sm text-muted-foreground">
                        {order.content?.split(/\s+/).length || 0} words
                      </div>
                      <div className="flex gap-2">
                        <Button variant="outline" onClick={() => setIsFullScreen(false)}>
                          Close
                        </Button>
                        {order.status === "Ready to Publish" && (
                          <Button onClick={() => {
                            setIsFullScreen(false);
                            handleApproveContent();
                          }}>
                            <CheckCircle className="mr-2 h-4 w-4" />
                            Approve Content
                          </Button>
                        )}
                      </div>
                    </div>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </CardContent>
            {order.status === "Ready to Publish" && (
              <CardFooter className="bg-muted/30 border-t pt-4">
                <Button onClick={handleApproveContent} disabled={isLoading} className="w-full sm:w-auto">
                  {isLoading ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : <CheckCircle className="mr-2 h-4 w-4" />}
                  Approve Content
                </Button>
              </CardFooter>
            )}
          </Card>
        </div>

        {/* Sidebar Column */}
        <div className="space-y-6">

          {/* Assignment Card */}
          <Card className="border-l-4 border-l-primary shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Assignment</CardTitle>
              <CardDescription>Manage publisher assignment</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Assigned Publisher</Label>

                <PublisherSelector
                  publishers={publishers}
                  onAssign={handleAssignPublisher}
                  isAssigning={isAssigning}
                  currentPublisherId={order.publisherId}
                />
              </div>
            </CardContent>
          </Card>

          {/* Published URL Card */}
          {order.status === "Published" && order.publishedUrl && (
            <Card className="bg-green-50/50 border-green-100">
              <CardHeader className="pb-2">
                <CardTitle className="text-base text-green-800 flex items-center gap-2">
                  <CheckCircle className="h-4 w-4" />
                  Published Live
                </CardTitle>
              </CardHeader>
              <CardContent>
                <a
                  href={order.publishedUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-green-700 hover:underline break-all flex items-start gap-2"
                >
                  <ExternalLink className="h-4 w-4 shrink-0 mt-0.5" />
                  {order.publishedUrl}
                </a>
              </CardContent>
            </Card>
          )}

          {/* Writer Info (Read Only) */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Writer Info</CardTitle>
            </CardHeader>
            <CardContent>
              {order?.contentType === "writer-provided" && order.assignedWriter ? (
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs">
                    {order.assignedWriter.charAt(0)}
                  </div>
                  <div>
                    <p className="font-medium text-sm">{order.assignedWriter}</p>
                    <Link href={`/admin/writers/${order.writerId}`} className="text-xs text-muted-foreground hover:underline">
                      View Profile
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="text-sm text-muted-foreground italic">
                  Writer not required for this order.
                </div>
              )}
            </CardContent>
          </Card>

          {/* Actions */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button variant="outline" className="w-full justify-start" size="sm">
                <MessageSquare className="mr-2 h-4 w-4" />
                Message Client
              </Button>
              <Button variant="outline" className="w-full justify-start" size="sm">
                <MessageSquare className="mr-2 h-4 w-4" />
                Message Publisher
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
