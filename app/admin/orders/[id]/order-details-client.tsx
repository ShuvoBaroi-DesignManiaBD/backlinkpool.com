"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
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
  Eye,
  PenTool
} from "lucide-react";

import "@/app/admin/orders/[id]/article-styles.css";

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
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { PublisherSelector, Publisher } from "./publisher-selector";
import { assignPublisher, adminApproveContent } from "@/app/actions/admin-orders";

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
}

interface AdminOrderDetailsClientProps {
  order: OrderDetails;
  publishers: Publisher[];
}

export default function AdminOrderDetailsClient({ order, publishers }: AdminOrderDetailsClientProps) {
  const router = useRouter();
  const { toast } = useToast();

  const [isAssigning, setIsAssigning] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [isPreviewMode, setIsPreviewMode] = useState(false);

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

      const result = await assignPublisher(order.id, publisherId);

      if (result.error) throw new Error(result.error);

      toast({
        title: "Publisher Assigned",
        description: `Successfully assigned to ${selectedPublisher.seller_name}`,
      });
      
      // Router refresh handled by server action revalidation, but local state update might be needed if we want instant feedback without full reload
      // But server action revalidatePath should update the page prop on next render.
      // Since we are in a client component receiving props, we might need router.refresh() to see the new props.
      router.refresh();

    } catch (error: any) {
      console.error("Error assigning publisher:", error);
      toast({
        title: "Assignment Failed",
        description: error.message || "Could not assign the publisher. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsAssigning(false);
    }
  };

  const handleApproveContent = async () => {
    setIsLoading(true);
    try {
      const result = await adminApproveContent(order.id);
      
      if (result.error) throw new Error(result.error);

      toast({
        title: "Content Approved",
        description: "The content has been approved and sent to the publisher.",
      });
      router.refresh();
    } catch (error: any) {
      console.error("Error approving content:", error);
      toast({
        title: "Error",
        description: "Failed to approve content.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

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
