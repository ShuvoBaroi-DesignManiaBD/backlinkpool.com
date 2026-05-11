"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useAuth } from "@/components/auth-provider"
import DashboardNav from "@/components/dashboard-nav"

// Mock data for payments
const mockPayments = [
  {
    id: "PAY-001",
    type: "Publisher Payment",
    recipient: "Tech Insights Blog",
    amount: 50,
    date: "2023-05-10",
    status: "Paid",
    orderId: "ORD-003",
  },
  {
    id: "PAY-002",
    type: "Writer Payment",
    recipient: "Alex Writer",
    amount: 20,
    date: "2023-05-12",
    status: "Paid",
    orderId: "ORD-003",
  },
  {
    id: "PAY-003",
    type: "Client Deposit",
    recipient: "Sarah's SEO Agency",
    amount: 500,
    date: "2023-05-15",
    status: "Completed",
    orderId: null,
  },
]

export default function AdminPaymentsPage() {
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
          <h1 className="text-3xl font-bold">Payments</h1>
          <p className="text-muted-foreground">Manage all payment transactions</p>
        </div>

        <div className="grid gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Payment Summary</CardTitle>
              <CardDescription>Overview of marketplace finances</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-3">
                <div className="rounded-lg border p-4">
                  <div className="text-sm text-muted-foreground">Total Revenue</div>
                  <div className="text-2xl font-bold">€500</div>
                </div>
                <div className="rounded-lg border p-4">
                  <div className="text-sm text-muted-foreground">Payments to Publishers</div>
                  <div className="text-2xl font-bold">€50</div>
                </div>
                <div className="rounded-lg border p-4">
                  <div className="text-sm text-muted-foreground">Payments to Writers</div>
                  <div className="text-2xl font-bold">€20</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>All Transactions</CardTitle>
              <CardDescription>Complete payment history</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border">
                <div className="grid grid-cols-6 bg-muted p-4 font-medium">
                  <div>ID</div>
                  <div>Type</div>
                  <div>Recipient</div>
                  <div>Amount</div>
                  <div>Date</div>
                  <div>Status</div>
                </div>
                <div className="divide-y">
                  {mockPayments.map((payment) => (
                    <div key={payment.id} className="grid grid-cols-6 p-4 items-center">
                      <div>{payment.id}</div>
                      <div>{payment.type}</div>
                      <div>{payment.recipient}</div>
                      <div>€{payment.amount}</div>
                      <div>{payment.date}</div>
                      <div>
                        <span className="inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-800">
                          {payment.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

