"use client"

import { useState } from "react"
import { Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import { useAuth } from "@/components/auth-provider"
import DashboardNav from "@/components/dashboard-nav"

// Mock transaction data
const mockTransactions = [
  {
    id: "TRX-001",
    date: "2023-05-15",
    description: "Added funds",
    amount: 500,
    type: "credit",
    status: "Completed",
  },
  {
    id: "TRX-002",
    date: "2023-05-10",
    description: "Order ORD-002",
    amount: 50,
    type: "debit",
    status: "Completed",
  },
]

export default function ClientWalletPage() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [isLoading, setIsLoading] = useState(false)
  const [customAmount, setCustomAmount] = useState("")

  if (!user || user.role !== "client") {
    return (
      <div className="flex h-screen items-center justify-center">
        <p>You don't have access to this page. Please login as a client.</p>
      </div>
    )
  }

  const handleAddFunds = async (amount: number) => {
    setIsLoading(true)

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1500))

    toast({
      title: "Funds Added",
      description: `€${amount} has been added to your account.`,
    })

    setIsLoading(false)
  }

  const handleAddCustomFunds = async () => {
    const amount = Number.parseFloat(customAmount)

    if (isNaN(amount) || amount <= 0) {
      toast({
        title: "Invalid Amount",
        description: "Please enter a valid amount greater than 0.",
        variant: "destructive",
      })
      return
    }

    await handleAddFunds(amount)
    setCustomAmount("")
  }

  return (
    <div className="flex min-h-screen flex-col">
      <div className="py-5">
        <div className="grid gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Account Balance</CardTitle>
              <CardDescription>Your current balance</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between p-4 border rounded-lg bg-muted/50">
                <div>
                  <h3 className="font-medium">Current Balance</h3>
                  <p className="text-sm text-muted-foreground">Available for orders</p>
                </div>
                <div className="text-3xl font-bold">€{user.balance || 500}</div>
              </div>

              <div className="space-y-2 mt-6">
                <h3 className="font-medium">Add Funds</h3>
                <div className="grid grid-cols-3 gap-4">
                  <Button
                    variant="outline"
                    className="h-20 text-lg"
                    onClick={() => handleAddFunds(50)}
                    disabled={isLoading}
                  >
                    €50
                  </Button>
                  <Button
                    variant="outline"
                    className="h-20 text-lg"
                    onClick={() => handleAddFunds(100)}
                    disabled={isLoading}
                  >
                    €100
                  </Button>
                  <Button
                    variant="outline"
                    className="h-20 text-lg"
                    onClick={() => handleAddFunds(200)}
                    disabled={isLoading}
                  >
                    €200
                  </Button>
                </div>
                <div className="flex items-end space-x-4 mt-4">
                  <div className="space-y-2 flex-1">
                    <Label htmlFor="customAmount">Custom Amount (€)</Label>
                    <Input
                      id="customAmount"
                      type="number"
                      placeholder="Enter amount"
                      value={customAmount}
                      onChange={(e) => setCustomAmount(e.target.value)}
                    />
                  </div>
                  <Button onClick={handleAddCustomFunds} disabled={isLoading}>
                    {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                    {isLoading ? "Processing..." : "Add Funds"}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Transaction History</CardTitle>
              <CardDescription>Your payment and order history</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border">
                <div className="grid grid-cols-4 bg-muted p-4 font-medium">
                  <div>Date</div>
                  <div>Description</div>
                  <div>Amount</div>
                  <div>Status</div>
                </div>
                <div className="divide-y">
                  {mockTransactions.map((transaction) => (
                    <div key={transaction.id} className="grid grid-cols-4 p-4 items-center">
                      <div>{transaction.date}</div>
                      <div>{transaction.description}</div>
                      <div className={transaction.type === "credit" ? "text-green-600" : "text-red-600"}>
                        {transaction.type === "credit" ? "+" : "-"}€{transaction.amount}
                      </div>
                      <div>
                        <span className="inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-800">
                          {transaction.status}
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

