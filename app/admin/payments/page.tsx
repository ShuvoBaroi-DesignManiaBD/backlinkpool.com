"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useAuth } from "@/components/auth-provider"

import { Loader2 } from "lucide-react"
import { format } from "date-fns"
import { createBClient } from "@/lib/supabase/client"

type Transaction = {
  id: string
  amount: number
  type: 'credit' | 'debit'
  status: string
  created_at: string
  description: string | null
  user: { full_name: string | null } | null
}

export default function AdminPaymentsPage() {
  const { user } = useAuth()
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createBClient()

  useEffect(() => {
    async function fetchTransactions() {
      try {
        const { data: transactionsData, error: transactionsError } = await supabase
          .from("transactions")
          .select("*")
          .order("created_at", { ascending: false })
        
        if (transactionsError) throw transactionsError
        
        // Fetch user profiles
        const userIds = [...new Set(transactionsData.map((t: any) => t.user_id).filter(Boolean))]
        let profilesMap: Record<string, any> = {}
        
        if (userIds.length > 0) {
          const { data: profilesData, error: profilesError } = await supabase
            .from("profiles")
            .select("id, full_name")
            .in("id", userIds)
            
          if (profilesError) console.error("Error fetching profiles:", profilesError)
            
          if (profilesData) {
            profilesMap = profilesData.reduce((acc, profile) => {
              acc[profile.id] = profile
              return acc
            }, {} as Record<string, any>)
          }
        }
        
        // Combine data
        const enrichedTransactions = transactionsData.map((transaction: any) => ({
          ...transaction,
          user: profilesMap[transaction.user_id] || { full_name: "Unknown" }
        }))
        
        setTransactions(enrichedTransactions)
      } catch (error) {
        console.error("Error fetching transactions:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchTransactions()
  }, [])

  if (!user || user.role !== "admin") {
    return (
      <div className="flex h-screen items-center justify-center">
        <p>You don't have access to this page. Please login as an admin.</p>
      </div>
    )
  }

  // Calculate stats
  const totalDeposits = transactions
    .filter(t => t.type === 'credit' && t.status === 'Completed')
    .reduce((sum, t) => sum + Number(t.amount), 0)
    
  const totalPayments = transactions
    .filter(t => t.type === 'debit' && t.status === 'Completed')
    .reduce((sum, t) => sum + Number(t.amount), 0)

  return (
    <div className="flex flex-col space-y-6">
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
            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-lg border p-4">
                <div className="text-sm text-muted-foreground">Total Deposits (Credits)</div>
                <div className="text-2xl font-bold">€{totalDeposits.toFixed(2)}</div>
              </div>
              <div className="rounded-lg border p-4">
                <div className="text-sm text-muted-foreground">Total Payments (Debits)</div>
                <div className="text-2xl font-bold">€{totalPayments.toFixed(2)}</div>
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
                <div className="col-span-1">ID</div>
                <div className="col-span-1">User</div>
                <div className="col-span-1">Type</div>
                <div className="col-span-1">Amount</div>
                <div className="col-span-1">Date</div>
                <div className="col-span-1">Status</div>
              </div>
              
              {loading ? (
                <div className="flex justify-center p-8">
                  <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                </div>
              ) : transactions.length === 0 ? (
                <div className="p-8 text-center text-muted-foreground">
                  No transactions found.
                </div>
              ) : (
                <div className="divide-y">
                  {transactions.map((transaction) => (
                    <div key={transaction.id} className="grid grid-cols-6 p-4 items-center">
                      <div className="text-sm truncate pr-2" title={transaction.id}>{transaction.id.substring(0, 8)}...</div>
                      <div className="text-sm">{transaction.user?.full_name || "Unknown"}</div>
                      <div className="text-sm capitalize">{transaction.type}</div>
                      <div className={`text-sm font-medium ${transaction.type === 'credit' ? 'text-green-600' : 'text-red-600'}`}>
                        {transaction.type === 'credit' ? '+' : '-'}€{Number(transaction.amount).toFixed(2)}
                      </div>
                      <div className="text-sm">{format(new Date(transaction.created_at), "yyyy-MM-dd")}</div>
                      <div>
                        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          transaction.status === 'Completed' ? 'bg-green-100 text-green-800' : 
                          transaction.status === 'Pending' ? 'bg-yellow-100 text-yellow-800' : 
                          'bg-red-100 text-red-800'
                        }`}>
                          {transaction.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
