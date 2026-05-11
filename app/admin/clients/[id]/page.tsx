"use client"

import type React from "react"

import { useState } from "react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { ArrowLeft, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import { useAuth } from "@/components/auth-provider"
import DashboardNav from "@/components/dashboard-nav"

// Mock data for clients
const mockClients = {
  "CLI-001": {
    id: "CLI-001",
    name: "Sarah's SEO Agency",
    status: "Active",
    date: "2023-05-01",
    ordersPlaced: 2,
    totalSpent: 100,
    company: "SEO Agency",
    email: "client@example.com",
    balance: 500,
    country: "USA",
    phone: "+1 555-123-4567",
  },
  "CLI-002": {
    id: "CLI-002",
    name: "Digital Marketing Pro",
    status: "Active",
    date: "2023-05-05",
    ordersPlaced: 1,
    totalSpent: 50,
    company: "Digital Marketing Pro LLC",
    email: "contact@digitalmarketingpro.com",
    balance: 200,
    country: "Canada",
    phone: "+1 555-987-6543",
  },
}

export default function AdminClientDetailPage() {
  const { user } = useAuth()
  const params = useParams()
  const router = useRouter()
  const { toast } = useToast()
  const [isLoading, setIsLoading] = useState(false)

  const clientId = params.id as string
  const client = mockClients[clientId as keyof typeof mockClients]

  if (!user || user.role !== "admin") {
    return (
      <div className="flex h-screen items-center justify-center">
        <p>You don't have access to this page. Please login as an admin.</p>
      </div>
    )
  }

  if (!client) {
    return (
      <div className="flex min-h-screen flex-col">
        <DashboardNav />
        <div className="container py-10">
          <div className="flex flex-col items-center justify-center py-20">
            <h1 className="text-2xl font-bold">Client not found</h1>
            <p className="text-muted-foreground mt-2">The client you're looking for doesn't exist.</p>
            <Button className="mt-4" asChild>
              <Link href="/admin/clients">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Clients
              </Link>
            </Button>
          </div>
        </div>
      </div>
    )
  }

  const handleSaveChanges = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1500))

    toast({
      title: "Changes Saved",
      description: "Client information has been updated successfully.",
    })

    setIsLoading(false)
  }

  return (
    <div className="flex min-h-screen flex-col">
      <DashboardNav />

      <div className="container py-10">
        <div className="mb-4">
          <Button variant="outline" asChild>
            <Link href="/admin/clients">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Clients
            </Link>
          </Button>
        </div>

        <div className="mb-8">
          <h1 className="text-3xl font-bold">{client.name}</h1>
          <p className="text-muted-foreground">Manage client details</p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Client Information</CardTitle>
              <CardDescription>Basic information about the client</CardDescription>
            </CardHeader>
            <CardContent>
              <form id="clientForm" className="space-y-4" onSubmit={handleSaveChanges}>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Client Name</Label>
                    <Input id="name" defaultValue={client.name} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="company">Company</Label>
                    <Input id="company" defaultValue={client.company} />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" type="email" defaultValue={client.email} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone</Label>
                    <Input id="phone" defaultValue={client.phone} />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="country">Country</Label>
                  <Input id="country" defaultValue={client.country} />
                </div>
              </form>
            </CardContent>
            <CardFooter>
              <Button type="submit" form="clientForm" disabled={isLoading}>
                {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                {isLoading ? "Saving..." : "Save Changes"}
              </Button>
            </CardFooter>
          </Card>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Account Information</CardTitle>
                <CardDescription>Client account details</CardDescription>
              </CardHeader>
              <CardContent>
                <dl className="space-y-4">
                  <div className="flex justify-between">
                    <dt className="font-medium">Account Balance:</dt>
                    <dd>€{client.balance}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="font-medium">Total Spent:</dt>
                    <dd>€{client.totalSpent}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="font-medium">Orders Placed:</dt>
                    <dd>{client.ordersPlaced}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="font-medium">Registration Date:</dt>
                    <dd>{client.date}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="font-medium">Status:</dt>
                    <dd>
                      <span className="inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-800">
                        {client.status}
                      </span>
                    </dd>
                  </div>
                </dl>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Adjust Balance</CardTitle>
                <CardDescription>Modify client account balance</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="amount">Amount (€)</Label>
                    <Input id="amount" type="number" placeholder="Enter amount" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="operation">Operation</Label>
                    <select
                      id="operation"
                      className="w-full rounded-md border border-input bg-background px-3 py-2"
                      defaultValue="add"
                    >
                      <option value="add">Add Funds</option>
                      <option value="subtract">Subtract Funds</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="reason">Reason</Label>
                    <Input id="reason" placeholder="Reason for adjustment" />
                  </div>
                  <Button className="w-full">Adjust Balance</Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Actions</CardTitle>
                <CardDescription>Manage client account</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button variant="outline" className="w-full justify-start" asChild>
                  <Link href={`/admin/orders?client=${client.id}`}>View Client Orders</Link>
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  Send Message to Client
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  Reset Password
                </Button>
                <Button variant="destructive" className="w-full justify-start">
                  Suspend Account
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}

