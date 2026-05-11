"use client";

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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/components/auth-provider";
import DashboardNav from "@/components/dashboard-nav";

// Mock data for publishers
const mockPublishers = {
  "PUB-001": {
    id: "PUB-001",
    name: "Tech Insights Blog",
    status: "Approved",
    date: "2023-05-01",
    domainAuthority: 45,
    spamScore: 2,
    ordersCompleted: 2,
    website: "techblog.com",
    niche: "Technology",
    country: "USA",
    language: "English",
    pricePerLink: 50,
    description:
      "A technology blog covering the latest news, reviews, and insights in the tech industry.",
    ownerName: "John Publisher",
    ownerEmail: "publisher@example.com",
  },
  "PUB-002": {
    id: "PUB-002",
    name: "Health & Wellness Today",
    status: "Pending Review",
    date: "2023-05-14",
    domainAuthority: 38,
    spamScore: 1,
    ordersCompleted: 0,
    website: "healthwellnesstoday.com",
    niche: "Health",
    country: "UK",
    language: "English",
    pricePerLink: 45,
    description:
      "A health and wellness blog focused on nutrition, fitness, and mental wellbeing.",
    ownerName: "Emma Health",
    ownerEmail: "emma@healthwellnesstoday.com",
  },
};

export default function AdminPublisherDetailPage() {
  const { user } = useAuth();
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [isApproving, setIsApproving] = useState(false);

  const publisherId = params.id as string;
  const publisher = mockPublishers[publisherId as keyof typeof mockPublishers];

  if (!user || user.role !== "admin") {
    return (
      <div className="flex h-screen items-center justify-center">
        <p>You don't have access to this page. Please login as an admin.</p>
      </div>
    );
  }

  if (!publisher) {
    return (
      <div className="flex min-h-screen flex-col">
        <DashboardNav />
        <div className="container py-10">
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
      </div>
    );
  }

  const handleSaveChanges = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1500));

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

  return (
    <div className="flex min-h-screen flex-col">
      <DashboardNav />

      <div className="container py-10">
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
            <h1 className="text-3xl font-bold">{publisher.name}</h1>
            <p className="text-muted-foreground">Manage publisher details</p>
          </div>
          {publisher.status === "Pending Review" && (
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
                    <Input id="name" defaultValue={publisher.name} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="website">Website URL</Label>
                    <Input id="website" defaultValue={publisher.website} />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="niche">Niche</Label>
                    <Input id="niche" defaultValue={publisher.niche} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="pricePerLink">Price per Link (€)</Label>
                    <Input
                      id="pricePerLink"
                      type="number"
                      defaultValue={publisher.pricePerLink}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="country">Country</Label>
                    <Input id="country" defaultValue={publisher.country} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="language">Language</Label>
                    <Input id="language" defaultValue={publisher.language} />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="domainAuthority">Domain Authority</Label>
                    <Input
                      id="domainAuthority"
                      type="number"
                      defaultValue={publisher.domainAuthority}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="spamScore">Spam Score (%)</Label>
                    <Input
                      id="spamScore"
                      type="number"
                      defaultValue={publisher.spamScore}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Website Description</Label>
                  <Textarea
                    id="description"
                    defaultValue={publisher.description}
                    rows={3}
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
                <CardTitle>Owner Information</CardTitle>
                <CardDescription>
                  Contact details for the publisher
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="ownerName">Owner Name</Label>
                      <Input
                        id="ownerName"
                        defaultValue={publisher.ownerName}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="ownerEmail">Owner Email</Label>
                      <Input
                        id="ownerEmail"
                        type="email"
                        defaultValue={publisher.ownerEmail}
                      />
                    </div>
                  </div>
                </div>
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
                    <dt className="font-medium">Orders Completed:</dt>
                    <dd>{publisher.ordersCompleted}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="font-medium">Approval Date:</dt>
                    <dd>
                      {publisher.status === "Approved"
                        ? publisher.date
                        : "Pending"}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="font-medium">Status:</dt>
                    <dd>
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          publisher.status === "Approved"
                            ? "bg-green-100 text-green-800"
                            : "bg-yellow-100 text-yellow-800"
                        }`}
                      >
                        {publisher.status}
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
                  Suspend Publisher
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
