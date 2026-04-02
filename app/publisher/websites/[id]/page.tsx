"use client";

import type React from "react";

import { useState, useEffect } from "react";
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
import DashboardNav from "@/components/dashboard-nav";
import { PageLayout } from "@/components/page-layout";
import { mockWebsites } from "@/lib/mock-data";
import type { Website } from "@/lib/mock-data";
import { formatCompactNumber } from "@/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function WebsiteDetailsPage() {
  const { user } = useAuth();
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [website, setWebsite] = useState<Website | undefined>(
    mockWebsites.find((w) => w.id === params.id),
  );

  // Check if website is in pending status
  const isPending = website?.status === "Pending";

  useEffect(() => {
    if (!website) {
      // Website not found, redirect to websites list
      router.push("/publisher/websites");
    }
  }, [website, router]);

  if (!user || user.role !== "publisher") {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-4">
        <h1 className="text-2xl font-bold mb-4">Access Denied</h1>
        <p className="text-muted-foreground mb-4">
          You need to be logged in as a publisher to access this page.
        </p>
        <Button asChild>
          <a href="/login">Login</a>
        </Button>
      </div>
    );
  }

  if (!website) {
    return null; // Will redirect in useEffect
  }

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    // Don't allow changes if website is pending
    if (isPending) return;

    const { name, value } = e.target;
    setWebsite((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        [name]:
          name === "domainAuthority" || name === "pricePerLink"
            ? Number(value)
            : value,
      };
    });
  };

  const handleNicheChange = (value: string) => {
    // Don't allow changes if website is pending
    if (isPending) return;

    setWebsite((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        niche: value,
      };
    });
  };

  const handleStatusChange = async () => {
    // Only allow changing status from Active to Inactive
    if (website?.status !== "Active") return;

    setIsLoading(true);

    // Update website status to Inactive
    setWebsite((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        status: "Inactive",
      };
    });

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000));

    toast({
      title: "Status Updated",
      description: "Your website status has been changed to Inactive.",
    });

    setIsLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    // Don't allow submission if website is pending
    if (isPending) {
      e.preventDefault();
      toast({
        title: "Website Pending Review",
        description:
          "You cannot edit this website until it's approved by an admin.",
        variant: "destructive",
      });
      return;
    }

    e.preventDefault();
    setIsLoading(true);

    if (
      !website?.name ||
      !website?.url ||
      !website?.niche ||
      !website?.pricePerLink ||
      !website?.country ||
      !website?.language ||
      !website?.description
    ) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      setIsLoading(false);
      return;
    }

    await new Promise((resolve) => setTimeout(resolve, 1500));

    toast({
      title: "Website Updated",
      description: "Your website information has been updated successfully.",
    });

    setIsLoading(false);
    router.push("/publisher/websites");
  };

  return (
    <PageLayout isHeader={false} className="-mt-4">
      <div className="space-y-6">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Edit Website</h1>
          <p className="text-muted-foreground">
            {isPending
              ? "This website is pending admin approval and cannot be edited"
              : "Update your website information"}
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Website Details</CardTitle>
              <CardDescription>
                {isPending
                  ? "Website information (read-only until approved)"
                  : "View and edit your website information"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form
                id="editWebsiteForm"
                className="space-y-6"
                onSubmit={handleSubmit}
              >
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Website/Section Name</Label>
                    <Input
                      id="name"
                      name="name"
                      value={website?.name}
                      onChange={handleChange}
                      required
                      disabled={isPending}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="url">Website URL</Label>
                    <Input
                      id="url"
                      name="url"
                      value={website?.url}
                      onChange={handleChange}
                      required
                      disabled={isPending}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="niche">Niche</Label>
                    <Select
                      value={website?.niche}
                      onValueChange={handleNicheChange}
                      disabled={isPending}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select a niche" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Technology">Technology</SelectItem>
                        <SelectItem value="Health">Health</SelectItem>
                        <SelectItem value="Finance">Finance</SelectItem>
                        <SelectItem value="Travel">Travel</SelectItem>
                        <SelectItem value="Food">Food</SelectItem>
                        <SelectItem value="Fashion">Fashion</SelectItem>
                        <SelectItem value="Sports">Sports</SelectItem>
                        <SelectItem value="Entertainment">
                          Entertainment
                        </SelectItem>
                        <SelectItem value="Education">Education</SelectItem>
                        <SelectItem value="Business">Business</SelectItem>
                        <SelectItem value="Lifestyle">Lifestyle</SelectItem>
                        <SelectItem value="Other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="pricePerLink">Price per Link (€)</Label>
                    <Input
                      id="pricePerLink"
                      name="pricePerLink"
                      type="number"
                      value={website?.pricePerLink}
                      onChange={handleChange}
                      required
                      disabled={isPending}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="country">Country</Label>
                      <Input
                        id="country"
                        name="country"
                        value={website?.country}
                        onChange={handleChange}
                        required
                        disabled={isPending}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="language">Language</Label>
                      <Input
                        id="language"
                        name="language"
                        value={website?.language}
                        onChange={handleChange}
                        required
                        disabled={isPending}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="description">Website Description</Label>
                    <Textarea
                      id="description"
                      name="description"
                      rows={3}
                      value={website?.description}
                      onChange={handleChange}
                      required
                      disabled={isPending}
                    />
                  </div>
                </div>
                <div className="flex justify-end space-x-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => router.push("/publisher/websites")}
                  >
                    Cancel
                  </Button>
                  {website?.status === "Active" && (
                    <Button
                      type="button"
                      variant="destructive"
                      onClick={handleStatusChange}
                      disabled={isLoading}
                    >
                      Set Inactive
                    </Button>
                  )}
                  <Button type="submit" disabled={isLoading || isPending}>
                    {isLoading ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      "Save Changes"
                    )}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Website Statistics</CardTitle>
                <CardDescription>
                  Performance metrics for your website
                </CardDescription>
              </CardHeader>
              <CardContent>
                <dl className="space-y-4">
                  <div className="flex justify-between">
                    <dt className="font-medium">Domain Authority:</dt>
                    <dd>{website.domainAuthority}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="font-medium">Spam Score:</dt>
                    <dd>{website.spamScore}%</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="font-medium">Monthly Visitors:</dt>
                    <dd>{formatCompactNumber(website.monthlyVisitors || 0)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="font-medium">Backlinks:</dt>
                    <dd>{formatCompactNumber(website.backlinks || 0)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="font-medium">Orders Completed:</dt>
                    <dd>{website.ordersCompleted}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="font-medium">Status:</dt>
                    <dd>
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          website.status === "Active"
                            ? "bg-green-100 text-green-800"
                            : website.status === "Pending"
                              ? "bg-yellow-100 text-yellow-800"
                              : "bg-red-100 text-red-800"
                        }`}
                      >
                        {website.status}
                      </span>
                    </dd>
                  </div>
                </dl>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Recent Orders</CardTitle>
                <CardDescription>
                  Latest orders for this website
                </CardDescription>
              </CardHeader>
              <CardContent>
                {website.ordersCompleted > 0 ? (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">Order ORD-003</p>
                        <p className="text-sm text-muted-foreground">
                          10MAR2023
                        </p>
                      </div>
                      <span className="inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-800">
                        Published
                      </span>
                    </div>
                    {website.ordersCompleted > 1 && (
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium">Order ORD-004</p>
                          <p className="text-sm text-muted-foreground">
                            05MAR2023
                          </p>
                        </div>
                        <span className="inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-800">
                          Published
                        </span>
                      </div>
                    )}
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full"
                      asChild
                    >
                      <Link href="/publisher/orders">View All Orders</Link>
                    </Button>
                  </div>
                ) : (
                  <p className="text-center text-muted-foreground py-4">
                    No orders yet
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </PageLayout>
  );
}
