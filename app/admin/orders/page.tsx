"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useAuth } from "@/components/auth-provider"
import { createBClient } from "@/lib/supabase/client"
import { Loader2 } from "lucide-react"
import { format } from "date-fns"

type Order = {
  id: string
  created_at: string
  status: string
  price: number
  content_status: string | null
  client: { full_name: string | null } | null
  website: { name: string } | null
  publisher: { seller_name: string } | null
}

export default function AdminOrdersPage() {
  const { user } = useAuth()
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createBClient()

  useEffect(() => {
    async function fetchOrders() {
      try {
        // Fetch orders first
        const { data: ordersData, error: ordersError } = await supabase
          .from("orders")
          .select("*")
          .order("created_at", { ascending: false })
        
        if (ordersError) throw ordersError
        
        // Fetch related clients
        const clientIds = [...new Set(ordersData.map((o: any) => o.client_id).filter(Boolean))]
        let clientsMap: Record<string, any> = {}
        
        if (clientIds.length > 0) {
          const { data: clientsData, error: clientsError } = await supabase
            .from("profiles")
            .select("id, full_name")
            .in("id", clientIds)
            
          if (clientsError) console.error("Error fetching clients:", clientsError)
          
          if (clientsData) {
            clientsMap = clientsData.reduce((acc, client) => {
              acc[client.id] = client
              return acc
            }, {} as Record<string, any>)
          }
        }
        
        // Fetch related websites
        const websiteIds = [...new Set(ordersData.map((o: any) => o.website_id).filter(Boolean))]
        let websitesMap: Record<string, any> = {}
        
        if (websiteIds.length > 0) {
          const { data: websitesData, error: websitesError } = await supabase
            .from("websites")
            .select("id, name")
            .in("id", websiteIds)
            
          if (websitesError) console.error("Error fetching websites:", websitesError)
            
          if (websitesData) {
            websitesMap = websitesData.reduce((acc, site) => {
              acc[site.id] = site
              return acc
            }, {} as Record<string, any>)
          }
        }
        
        // Fetch related publishers
        const publisherIds = [...new Set(ordersData.map((o: any) => o.publisher_id).filter(Boolean))]
        let publishersMap: Record<string, any> = {}

        if (publisherIds.length > 0) {
          const { data: publishersData, error: publishersError } = await supabase
            .from("publishers")
            .select("id, seller_name")
            .in("id", publisherIds)

          if (publishersError) console.error("Error fetching publishers:", publishersError)

          if (publishersData) {
            publishersMap = publishersData.reduce((acc, pub) => {
              acc[pub.id] = { seller_name: pub.seller_name }
              return acc
            }, {} as Record<string, any>)
          }

          // Also check profiles for backward compatibility if needed, 
          // or if some IDs are profile IDs. But let's stick to publishers table first.
          // If any IDs were not found in publishers table, we might want to check profiles?
          // For simplicity and per instruction, let's assume they are in publishers table or we show "Unknown".
        }
        
        // Combine data
        const enrichedOrders = ordersData.map((order: any) => ({
          ...order,
          client: clientsMap[order.client_id] || { full_name: "Unknown" },
          website: websitesMap[order.website_id] || null,
          publisher: publishersMap[order.publisher_id] || null
        }))
        
        setOrders(enrichedOrders)
      } catch (error) {
        console.error("Error fetching orders:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchOrders()
  }, [])

  if (!user || user.role !== "admin") {
    return (
      <div className="flex h-screen items-center justify-center">
        <p>You don't have access to this page. Please login as an admin.</p>
      </div>
    )
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Published":
        return "bg-green-100 text-green-800"
      case "Ready to publish":
        return "bg-blue-100 text-blue-800"
      case "Waiting for Review":
        return "bg-yellow-100 text-yellow-800"
      case "Rejected":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  return (
    <div className="flex flex-col space-y-6">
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
              <div className="col-span-1">Order ID</div>
              <div className="col-span-1">Client</div>
              <div className="col-span-1">Publisher</div>
              <div className="col-span-1">Date</div>
              <div className="col-span-1">Price</div>
              <div className="col-span-1">Status</div>
              <div className="col-span-1">Actions</div>
            </div>
            
            {loading ? (
              <div className="flex justify-center p-8">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            ) : orders.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground">
                No orders found.
              </div>
            ) : (
              <div className="divide-y">
                {orders.map((order) => (
                  <div key={order.id} className="grid grid-cols-7 p-4 items-center">
                    <div className="text-sm truncate pr-2" title={order.id}>{order.id.substring(0, 8)}...</div>
                    <div className="text-sm">{order.client?.full_name || "Unknown"}</div>
                    <div className="text-sm">
                      {order.publisher?.seller_name || order.website?.name || "Unassigned"}
                    </div>
                    <div className="text-sm">{format(new Date(order.created_at), "yyyy-MM-dd")}</div>
                    <div className="text-sm">€{order.price}</div>
                    <div>
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${getStatusColor(order.status)}`}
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
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
