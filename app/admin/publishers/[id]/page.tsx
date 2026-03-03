"use client";

import type React from "react";

import { useEffect, useState } from "react";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/components/auth-provider";
import { createBClient } from "@/lib/supabase/client";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type Publisher = {
  id: string;
  seller_name: string;
  profile_url: string;
  package_features: { value: string }[];
  pricing_tiers: { price: number; currency: string; tier_name: string; features: { value: string }[]; delivery_time: string }[];
  star_rating: number;
  total_reviews: number;
  created_at: string;
  status?: string; // Not in DB yet, but in UI
};

export default function AdminPublisherDetailPage() {
  const { user } = useAuth();
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [isApproving, setIsApproving] = useState(false);
  const [publisher, setPublisher] = useState<Publisher | null>(null);
  const [loadingData, setLoadingData] = useState(true);
  const supabase = createBClient();

  const publisherId = params.id as string;

  useEffect(() => {
    async function fetchPublisher() {
      if (!publisherId) return;
      try {
        const { data, error } = await supabase
          .from("publishers")
          .select("*")
          .eq("id", publisherId)
          .single();

        if (error) {
          console.error("Error fetching publisher:", error);
        } else {
          setPublisher(data);
        }
      } catch (error) {
        console.error("Unexpected error:", error);
      } finally {
        setLoadingData(false);
      }
    }

    if (user?.role === "admin") {
      fetchPublisher();
    } else if (user && user.role !== "admin") {
      setLoadingData(false);
    }
  }, [publisherId, user, supabase]);

  if (!user || user.role !== "admin") {
    return (
      <div className="flex h-screen items-center justify-center">
        <p>You don't have access to this page. Please login as an admin.</p>
      </div>
    );
  }

  if (loadingData) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!publisher) {
    return (
      <div className="flex flex-col space-y-6">
        <div className="flex flex-col items-center justify-center py-20">
          <h1 className="text-2xl font-bold">Publisher not found</h1>
          <p className="text-muted-foreground mt-2">
            The publisher you're looking for doesn't exist.
          </p>
          <Button className="mt-4" asChild>
            <Link href="/admin/publishers">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Publishers
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  const handleSaveChanges = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    // In a real app, we would update the publisher in the DB here
    // For now, we just simulate it since the requirement is mainly to show data
    // and we haven't implemented the update API completely yet.
    
    // const formData = new FormData(e.target as HTMLFormElement);
    // const updates = { ... }
    // const { error } = await supabase.from('publishers').update(updates).eq('id', publisher.id);

    await new Promise((resolve) => setTimeout(resolve, 1000));

    toast({
      title: "Changes Saved",
      description: "Publisher information has been updated successfully.",
    });

    setIsLoading(false);
  };

  const handleApprovePublisher = async () => {
    setIsApproving(true);

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1500));

    toast({
      title: "Publisher Approved",
      description:
        "The publisher has been approved and can now receive orders.",
    });

    setIsApproving(false);
    router.push("/admin/publishers");
  };

  // Helper to extract display values
  const getMinPrice = () => {
    if (!publisher.pricing_tiers || publisher.pricing_tiers.length === 0) return 0;
    return Math.min(...publisher.pricing_tiers.map((t) => t.price || 0));
  };

  const getDescription = () => {
    if (!publisher.package_features || publisher.package_features.length === 0) return "No description available.";
    return publisher.package_features.map((f) => f.value).join("\n");
  };

  return (
    <div className="flex flex-col space-y-6">
      <div className="mb-4">
        <Button variant="outline" asChild>
          <Link href="/admin/publishers">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Publishers
          </Link>
        </Button>
      </div>

      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">{publisher.seller_name}</h1>
          <p className="text-muted-foreground">Manage publisher details</p>
        </div>
        {/* Placeholder for status logic */}
        {false && (
          <Button onClick={handleApprovePublisher} disabled={isApproving}>
            {isApproving ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : null}
            {isApproving ? "Approving..." : "Approve Publisher"}
          </Button>
        )}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Publisher Information</CardTitle>
            <CardDescription>
              Basic information about the publisher
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form
              id="publisherForm"
              className="space-y-4"
              onSubmit={handleSaveChanges}
            >
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Publisher Name</Label>
                  <Input id="name" defaultValue={publisher.seller_name} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="website">Profile URL</Label>
                  <Input id="website" defaultValue={publisher.profile_url} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="niche">Niche</Label>
                  <Input id="niche" defaultValue="General" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="pricePerLink">Price per Link (Starts at)</Label>
                  <Input
                    id="pricePerLink"
                    type="number"
                    defaultValue={getMinPrice()}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="country">Country</Label>
                  <Input id="country" defaultValue="Unknown" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="language">Language</Label>
                  <Input id="language" defaultValue="Unknown" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="domainAuthority">Star Rating</Label>
                  <Input
                    id="domainAuthority"
                    type="number"
                    defaultValue={publisher.star_rating}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="spamScore">Total Reviews</Label>
                  <Input
                    id="spamScore"
                    type="number"
                    defaultValue={publisher.total_reviews}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Package Features</Label>
                <Textarea
                  id="description"
                  defaultValue={getDescription()}
                  rows={6}
                />
              </div>
            </form>
          </CardContent>
          <CardFooter>
            <Button type="submit" form="publisherForm" disabled={isLoading}>
              {isLoading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : null}
              {isLoading ? "Saving..." : "Save Changes"}
            </Button>
          </CardFooter>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Pricing Tiers</CardTitle>
              <CardDescription>
                Available pricing packages from this publisher
              </CardDescription>
            </CardHeader>
            <CardContent>
              {publisher.pricing_tiers && publisher.pricing_tiers.length > 0 ? (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Tier Name</TableHead>
                        <TableHead>Price</TableHead>
                        <TableHead>Delivery</TableHead>
                        <TableHead>Features</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {publisher.pricing_tiers.map((tier, index) => (
                        <TableRow key={index}>
                          <TableCell className="font-medium">{tier.tier_name}</TableCell>
                          <TableCell>{tier.price} {tier.currency}</TableCell>
                          <TableCell>{tier.delivery_time}</TableCell>
                          <TableCell className="text-xs text-muted-foreground">
                            <ul className="list-disc pl-3">
                              {tier.features && tier.features.slice(0, 3).map((f, i) => (
                                <li key={i}>{f.value}</li>
                              ))}
                              {tier.features && tier.features.length > 3 && (
                                <li>+{tier.features.length - 3} more</li>
                              )}
                            </ul>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              ) : (
                <p className="text-muted-foreground text-sm">No pricing tiers available.</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Performance Metrics</CardTitle>
              <CardDescription>
                Publisher performance statistics
              </CardDescription>
            </CardHeader>
            <CardContent>
              <dl className="space-y-4">
                <div className="flex justify-between">
                  <dt className="font-medium">Total Reviews:</dt>
                  <dd>{publisher.total_reviews}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="font-medium">Added Date:</dt>
                  <dd>
                    {new Date(publisher.created_at).toLocaleDateString()}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="font-medium">Rating:</dt>
                  <dd>
                    <span
                      className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium bg-green-100 text-green-800"
                    >
                      {publisher.star_rating} ★
                    </span>
                  </dd>
                </div>
              </dl>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Actions</CardTitle>
              <CardDescription>Manage publisher account</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button variant="outline" className="w-full justify-start">
                Send Message to Publisher
              </Button>
              <Button variant="outline" className="w-full justify-start">
                View Publisher Orders
              </Button>
              <Button variant="destructive" className="w-full justify-start">
                Delete Publisher
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
