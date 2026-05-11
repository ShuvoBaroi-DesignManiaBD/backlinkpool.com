"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useAuth } from "@/components/auth-provider"
import DashboardNav from "@/components/dashboard-nav"

// Mock data for orders
const mockOrders = [
  {
    id: "ORD-001",
    clientName: "Sarah's SEO Agency",
    publisherName: "Tech Insights Blog",
    status: "Processing",
    date: "2023-05-15",
    price: 50,
    contentStatus: "Writing in progress",
  },
  {
    id: "ORD-002",
    clientName: "Digital Marketing Pro",
    publisherName: "Health & Wellness Today",
    status: "Ready to Publish",
    date: "2023-05-12",
    price: 50,
    contentStatus: "Ready for review",
  },
  {
    id: "ORD-003",
    clientName: "SEO Masters",
    publisherName: "Finance Matters",
    status: "Published",
    date: "2023-05-10",
    price: 50,
    contentStatus: "Published",
  },
]

export default function AdminOrdersPage() {
  const { user } = useAuth()

  if (!user || user.role !== "admin") {
    return (
      <div className="flex h-screen items-center justify-center">
        <p>You don't have access to this page. Please login as an admin.</p>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen flex-col">
      <DashboardNav />

      <div className="container py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Orders</h1>
          <p className="text-muted-foreground">Manage backlink orders</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>All Orders</CardTitle>
            <CardDescription>Manage backlink orders</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border">
              <div className="grid grid-cols-7 bg-muted p-4 font-medium">
                <div>Order ID</div>
                <div>Client</div>
                <div>Publisher</div>
                <div>Date</div>
                <div>Price</div>
                <div>Status</div>
                <div>Actions</div>
              </div>
              <div className="divide-y">
                {mockOrders.map((order) => (
                  <div key={order.id} className="grid grid-cols-7 p-4 items-center">
                    <div>{order.id}</div>
                    <div>{order.clientName}</div>
                    <div>{order.publisherName}</div>
                    <div>{order.date}</div>
                    <div>€{order.price}</div>
                    <div>
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          order.status === "Published"
                            ? "bg-green-100 text-green-800"
                            : order.status === "Ready to Publish"
                              ? "bg-blue-100 text-blue-800"
                              : "bg-yellow-100 text-yellow-800"
                        }`}
                      >
                        {order.status}
                      </span>
                    </div>
                    <div>
                      <Button variant="outline" size="sm" asChild>
                        <Link href={`/admin/orders/${order.id}`}>Manage</Link>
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
  )
}

