"use client"

import { Button } from "@/components/ui/button"

import { Input } from "@/components/ui/input"

import { Label } from "@/components/ui/label"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useAuth } from "@/components/auth-provider"
import DashboardNav from "@/components/dashboard-nav"

// Mock data for writer payments
const mockPayments = [
  {
    id: "PAY-001",
    amount: 20,
    date: "2023-05-12",
    status: "Paid",
    assignmentId: "ASG-003",
  },
]

export default function WriterPaymentsPage() {
  const { user } = useAuth()

  if (!user || user.role !== "writer") {
    return (
      <div className="flex h-screen items-center justify-center">
        <p>You don't have access to this page. Please login as a writer.</p>
      </div>
    )
  }

  return (
        <div className="grid gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Payment Summary</CardTitle>
              <CardDescription>Overview of your earnings</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-3">
                <div className="rounded-lg border p-4">
                  <div className="text-sm text-muted-foreground">Total Earnings</div>
                  <div className="text-2xl font-bold">€20</div>
                </div>
                <div className="rounded-lg border p-4">
                  <div className="text-sm text-muted-foreground">This Month</div>
                  <div className="text-2xl font-bold">€0</div>
                </div>
                <div className="rounded-lg border p-4">
                  <div className="text-sm text-muted-foreground">Last Month</div>
                  <div className="text-2xl font-bold">€20</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Payment History</CardTitle>
              <CardDescription>View your payment history</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border">
                <div className="grid grid-cols-5 bg-muted p-4 font-medium">
                  <div>Payment ID</div>
                  <div>Assignment ID</div>
                  <div>Date</div>
                  <div>Amount</div>
                  <div>Status</div>
                </div>
                <div className="divide-y">
                  {mockPayments.map((payment) => (
                    <div key={payment.id} className="grid grid-cols-5 p-4 items-center">
                      <div>{payment.id}</div>
                      <div>{payment.assignmentId}</div>
                      <div>{payment.date}</div>
                      <div>€{payment.amount}</div>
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

          <Card>
            <CardHeader>
              <CardTitle>Payment Settings</CardTitle>
              <CardDescription>Manage your payment information</CardDescription>
            </CardHeader>
            <CardContent>
              <form className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="paymentMethod">Payment Method</Label>
                  <select
                    id="paymentMethod"
                    className="w-full rounded-md border border-input bg-background px-3 py-2"
                    defaultValue="paypal"
                  >
                    <option value="paypal">PayPal</option>
                    <option value="bankTransfer">Bank Transfer</option>
                    <option value="stripe">Stripe</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="paypalEmail">PayPal Email</Label>
                  <Input id="paypalEmail" type="email" defaultValue="writer@example.com" />
                </div>
                <Button>Save Payment Settings</Button>
              </form>
            </CardContent>
          </Card>
        </div>
  )
}

