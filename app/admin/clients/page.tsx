"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useAuth } from "@/components/auth-provider"
import DashboardNav from "@/components/dashboard-nav"

// Mock data for clients
const mockClients = [
  {
    id: "CLI-001",
    name: "Sarah's SEO Agency",
    status: "Active",
    date: "2023-05-01",
    ordersPlaced: 2,
    totalSpent: 100,
  },
  {
    id: "CLI-002",
    name: "Digital Marketing Pro",
    status: "Active",
    date: "2023-05-05",
    ordersPlaced: 1,
    totalSpent: 50,
  },
]

export default function AdminClientsPage() {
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
          <h1 className="text-3xl font-bold">Clients</h1>
          <p className="text-muted-foreground">Manage SEO agencies and clients</p>
        </div>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>All Clients</CardTitle>
              <CardDescription>Manage SEO agencies and clients</CardDescription>
            </div>
            <Button asChild>
              <Link href="/admin/clients/new">Add Client</Link>
            </Button>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border">
              <div className="grid grid-cols-6 bg-muted p-4 font-medium">
                <div>ID</div>
                <div>Name</div>
                <div>Status</div>
                <div>Orders</div>
                <div>Total Spent</div>
                <div>Actions</div>
              </div>
              <div className="divide-y">
                {mockClients.map((client) => (
                  <div key={client.id} className="grid grid-cols-6 p-4 items-center">
                    <div>{client.id}</div>
                    <div>{client.name}</div>
                    <div>
                      <span className="inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-800">
                        {client.status}
                      </span>
                    </div>
                    <div>{client.ordersPlaced}</div>
                    <div>€{client.totalSpent}</div>
                    <div>
                      <Button variant="outline" size="sm" asChild>
                        <Link href={`/admin/clients/${client.id}`}>Manage</Link>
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

