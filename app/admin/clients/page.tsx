"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { useAuth } from "@/components/auth-provider"
import { createBClient } from "@/lib/supabase/client"
import { Loader2 } from "lucide-react"

type Client = {
  id: string
  full_name: string | null
  email: string | null
  company: string | null
  balance: number
  orders: { count: number }[]
}

export default function AdminClientsPage() {
  const { user } = useAuth()
  const [clients, setClients] = useState<Client[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createBClient()

  useEffect(() => {
    async function fetchClients() {
      try {
        // Fetch profiles with role 'client'
        const { data: clientsData, error: clientsError } = await supabase
          .from("profiles")
          .select("*")
          .eq("role", "client")
        
        if (clientsError) throw clientsError
        
        // Fetch order counts
        // Since we can't join easily without FK, we'll fetch orders for these clients and count in JS
        const clientIds = clientsData.map((c: any) => c.id)
        let ordersCount: Record<string, number> = {}
        
        if (clientIds.length > 0) {
          const { data: ordersData, error: ordersError } = await supabase
            .from("orders")
            .select("client_id")
            .in("client_id", clientIds)
            
          if (ordersError) console.error("Error fetching orders:", ordersError)
            
          if (ordersData) {
            ordersCount = ordersData.reduce((acc: Record<string, number>, order: any) => {
              acc[order.client_id] = (acc[order.client_id] || 0) + 1
              return acc
            }, {})
          }
        }
        
        // Combine data
        const enrichedClients = clientsData.map((client: any) => ({
          ...client,
          orders: [{ count: ordersCount[client.id] || 0 }]
        }))
        
        setClients(enrichedClients)
      } catch (error) {
        console.error("Error fetching clients:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchClients()
  }, [])

  if (!user || user.role !== "admin") {
    return (
      <div className="flex h-screen items-center justify-center">
        <p>You don't have access to this page. Please login as an admin.</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Clients</h1>
          <p className="text-muted-foreground">Manage SEO agencies and clients</p>
        </div>
        <Button asChild>
          <Link href="/admin/clients/new">Add Client</Link>
        </Button>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="rounded-md">
            <div className="grid grid-cols-6 bg-muted p-4 font-medium">
              <div className="col-span-1">Name</div>
              <div className="col-span-1">Company</div>
              <div className="col-span-1">Email</div>
              <div className="col-span-1">Orders</div>
              <div className="col-span-1">Balance</div>
              <div className="col-span-1">Actions</div>
            </div>
            
            {loading ? (
              <div className="flex justify-center p-8">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            ) : clients.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground">
                No clients found.
              </div>
            ) : (
              <div className="divide-y">
                {clients.map((client) => (
                  <div key={client.id} className="grid grid-cols-6 p-4 items-center">
                    <div className="font-medium">{client.full_name || "N/A"}</div>
                    <div className="text-sm text-muted-foreground">{client.company || "-"}</div>
                    <div className="text-sm truncate pr-2" title={client.email || ""}>{client.email || "-"}</div>
                    <div>
                      {/* Handle the count array structure */}
                      {Array.isArray(client.orders) && client.orders[0] 
                        ? client.orders[0].count 
                        : 0}
                    </div>
                    <div>€{client.balance?.toFixed(2) || "0.00"}</div>
                    <div>
                      <Button variant="outline" size="sm" asChild>
                        <Link href={`/admin/clients/${client.id}`}>Manage</Link>
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
