"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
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
import { updateOrderPublisherStatus } from "@/app/actions/publisher-orders";

interface OrderDetails {
  id: string;
  websiteId?: string;
  clientId: string;
  clientName: string;
  websiteName: string;
  status: string;
  date: string;
  deadline: string;
  price: number;
  contentStatus: string | null;
  targetKeyword: string;
  contentReview: boolean;
  content: string;
  publishedUrl?: string;
}

export default function PublisherOrderDetailClient({ orderDetails }: { orderDetails: OrderDetails }) {
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [publishUrl, setPublishUrl] = useState(orderDetails.publishedUrl || "");

  const handlePublish = async () => {
    if (!publishUrl) {
      toast({
        title: "URL Required",
        description: "Please enter the URL where the content has been published.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);

    const res = await updateOrderPublisherStatus(orderDetails.id, "Published", publishUrl);

    if (res?.error) {
      toast({
        title: "Error",
        description: res.error,
        variant: "destructive",
      });
      setIsLoading(false);
      return;
    }

    toast({
      title: "Content Published",
      description: "The backlink has been successfully published.",
    });

    setIsLoading(false);
    router.push("/publisher/orders");
  };

  const handleReject = async () => {
    setIsLoading(true);

    const res = await updateOrderPublisherStatus(orderDetails.id, "Rejected");

    if (res?.error) {
      toast({
        title: "Error",
        description: res.error,
        variant: "destructive",
      });
      setIsLoading(false);
      return;
    }

    toast({
      title: "Order Rejected",
      description: "The order has been rejected and the client will be notified.",
    });

    setIsLoading(false);
    router.push("/publisher/orders");
  };

  return (
    <div className="">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Order {orderDetails.id.split('-')[0]}...</h1>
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
                <dd className="truncate ml-2" title={orderDetails.id}>{orderDetails.id}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="font-medium">Client:</dt>
                <dd>{orderDetails.clientName}</dd>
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
                    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${
                      orderDetails.status === "Processing"
                        ? "bg-blue-100 text-blue-800"
                        : orderDetails.status === "Published"
                        ? "bg-green-100 text-green-800"
                        : orderDetails.status === "Rejected"
                        ? "bg-red-100 text-red-800"
                        : orderDetails.status === "Ready to publish"
                        ? "bg-purple-100 text-purple-800"
                        : "bg-gray-100 text-gray-800"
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
            </dl>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Content</CardTitle>
            <CardDescription>
              {orderDetails.status === "Published"
                ? "Published content and URL"
                : orderDetails.status === "Ready to publish"
                ? "Content ready to be published"
                : "Content ready to be published"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {orderDetails.status === "Processing" || orderDetails.status === "Waiting for Review" ? (
                <div className="rounded-md bg-muted p-4 max-h-96 overflow-y-auto whitespace-pre-wrap">
                  {orderDetails.content || "No content provided yet."}
                </div>
              ) : (
                <div className="rounded-md border p-4 max-h-96 overflow-y-auto whitespace-pre-wrap">
                  {orderDetails.content || "No content provided yet."}
                </div>
              )}

              {orderDetails.status === "Published" && (
                <div className="mt-4">
                  <h3 className="font-medium mb-2">Published URL:</h3>
                  <a
                    href={orderDetails.publishedUrl || publishUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline break-all"
                  >
                    {orderDetails.publishedUrl || publishUrl}
                  </a>
                </div>
              )}
            </div>
          </CardContent>
          {(orderDetails.status === "Processing" || orderDetails.status === "Ready to publish") && (
            <CardFooter className="">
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
  );
}
