"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useAuth } from "@/components/auth-provider";
import DashboardNav from "@/components/dashboard-nav";

// Mock data for publishers
const mockPublishers = [
  {
    id: "PUB-001",
    name: "Tech Insights Blog",
    status: "Approved",
    date: "2023-05-01",
    domainAuthority: 45,
    ordersCompleted: 2,
  },
  {
    id: "PUB-002",
    name: "Health & Wellness Today",
    status: "Pending Review",
    date: "2023-05-14",
    domainAuthority: 38,
    ordersCompleted: 0,
  },
];

export default function AdminPublishersPage() {
  const { user } = useAuth();

  if (!user || user.role !== "admin") {
    return (
      <div className="flex h-screen items-center justify-center">
        <p>You don't have access to this page. Please login as an admin.</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      <DashboardNav />

      <div className="container py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Publishers</h1>
          <p className="text-muted-foreground">Manage website publishers</p>
        </div>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>All Publishers</CardTitle>
              <CardDescription>Manage website publishers</CardDescription>
            </div>
            <Button asChild>
              <Link href="/admin/publisher/new">Add Publisher</Link>
            </Button>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border">
              <div className="grid grid-cols-6 bg-muted p-4 font-medium">
                <div>ID</div>
                <div>Name</div>
                <div>Status</div>
                <div>DA</div>
                <div>Orders</div>
                <div>Actions</div>
              </div>
              <div className="divide-y">
                {mockPublishers.map((publisher) => (
                  <div
                    key={publisher.id}
                    className="grid grid-cols-6 p-4 items-center"
                  >
                    <div>{publisher.id}</div>
                    <div>{publisher.name}</div>
                    <div>
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          publisher.status === "Approved"
                            ? "bg-green-100 text-green-800"
                            : "bg-yellow-100 text-yellow-800"
                        }`}
                      >
                        {publisher.status}
                      </span>
                    </div>
                    <div>{publisher.domainAuthority}</div>
                    <div>{publisher.ordersCompleted}</div>
                    <div>
                      <Button variant="outline" size="sm" asChild>
                        <Link href={`/admin/publishers/${publisher.id}`}>
                          Manage
                        </Link>
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
