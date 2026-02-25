"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useAuth } from "@/components/auth-provider"
import { createBClient } from "@/lib/supabase/client"
import { format } from "date-fns"

export default function ClientOrdersPage() {
  const { user } = useAuth()
  const supabase = createBClient()
  const [orders, setOrders] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [filters, setFilters] = useState({
    status: "",
    dateFrom: "",
    dateTo: "",
    minPrice: "",
    maxPrice: "",
  })
  const [sortConfig, setSortConfig] = useState({
    key: "",
    direction: "",
  })
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(5)
  const pageSizeOptions = [5, 10, 20, 50]

  useEffect(() => {
    const fetchOrders = async () => {
      if (!user) return

      setIsLoading(true)
      try {
        const { data, error } = await supabase
          .from('orders')
          .select(`
            id,
            status,
            created_at,
            price,
            content_status,
            target_url,
            domains (
              domain
            )
          `)
          .eq('client_id', user.id)
          .order('created_at', { ascending: false })

        if (error) throw error

        const formattedOrders = data.map((order: any) => ({
          id: order.id,
          publisherName: order.domains?.domain || "Unknown Publisher",
          status: order.status,
          date: format(new Date(order.created_at), "dd-MM-yyyy"),
          rawDate: new Date(order.created_at), // Keep raw date for sorting/filtering
          price: order.price,
          contentStatus: order.content_status || "Pending",
          targetUrl: order.target_url
        }))

        setOrders(formattedOrders)
      } catch (error) {
        console.error("Error fetching orders:", error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchOrders()
  }, [user, supabase])

  if (!user || user.role !== "client") {
    return (
      <div className="flex h-screen items-center justify-center">
        <p>You don't have access to this page. Please login as a client.</p>
      </div>
    )
  }

  // Filter orders based on search and filters
  const filteredOrders = orders.filter((order) => {
    // Search term filter (order ID or publisher name)
    if (
      searchTerm &&
      !order.id.toLowerCase().includes(searchTerm.toLowerCase()) &&
      !order.publisherName.toLowerCase().includes(searchTerm.toLowerCase())
    ) {
      return false
    }

    // Status filter
    if (filters.status && order.status !== filters.status) {
      return false
    }

    // Date range filter
    if (filters.dateFrom || filters.dateTo) {
      const orderDate = order.rawDate
      
      if (filters.dateFrom) {
        const fromDate = new Date(filters.dateFrom)
        // Reset time to start of day for accurate comparison
        fromDate.setHours(0, 0, 0, 0)
        const orderDateOnly = new Date(orderDate)
        orderDateOnly.setHours(0, 0, 0, 0)
        
        if (orderDateOnly < fromDate) return false
      }
      
      if (filters.dateTo) {
        const toDate = new Date(filters.dateTo)
        // Set to end of day
        toDate.setHours(23, 59, 59, 999)
        
        if (orderDate > toDate) return false
      }
    }

    // Price range filter
    if (filters.minPrice && order.price < Number(filters.minPrice)) {
      return false
    }

    if (filters.maxPrice && order.price > Number(filters.maxPrice)) {
      return false
    }

    return true
  })

  // Sort orders
  const sortedOrders = [...filteredOrders].sort((a, b) => {
    if (!sortConfig.key) return 0
    
    let aValue = a[sortConfig?.key]
    let bValue = b[sortConfig?.key]
    
    // Special handling for date
    if (sortConfig.key === "date") {
      aValue = a.rawDate.getTime()
      bValue = b.rawDate.getTime()
    }
    
    if (aValue < bValue) {
      return sortConfig.direction === "asc" ? -1 : 1
    }
    if (aValue > bValue) {
      return sortConfig.direction === "asc" ? 1 : -1
    }
    return 0
  })

  // Handle sorting
  const requestSort = (key) => {
    let direction = "asc"
    if (sortConfig.key === key && sortConfig.direction === "asc") {
      direction = "desc"
    }
    setSortConfig({ key, direction })
  }

  // Pagination logic
  const totalItems = sortedOrders.length
  const totalPages = Math.ceil(totalItems / pageSize)
  const startIndex = (currentPage - 1) * pageSize
  const endIndex = Math.min(startIndex + pageSize, totalItems)
  const paginatedOrders = sortedOrders.slice(startIndex, endIndex)

  // Get sort indicator
  const getSortIndicator = (key) => {
    if (sortConfig.key !== key) return null
    return sortConfig.direction === "asc" ? " ↑" : " ↓"
  }

  return (
    <div className="flex min-h-screen flex-col">
      <div className="py-5">
        <Card>
          <CardHeader>
            <CardTitle>All Orders</CardTitle>
            <CardDescription>Track your backlink orders</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="w-full">
              <div className="flex flex-wrap items-end gap-3 justify-between">
                <div className="flex items-end gap-2 flex-grow" style={{ minWidth: "220px", maxWidth: "300px" }}>
                  <div className="w-full">
                    <Label htmlFor="search" className="mb-2 block">Search</Label>
                    <Input
                      id="search"
                      placeholder="Search..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                  <div>
                    <Button>
                      Search
                    </Button>
                  </div>
                </div>
                <div className="flex-grow" style={{ minWidth: "120px", maxWidth: "180px" }}>
                  <Label htmlFor="status" className="mb-2 block">Status</Label>
                  <select
                    id="status"
                    className="rounded-md border border-input bg-background px-3 py-2 h-10 w-full"
                    value={filters.status}
                    onChange={(e) =>
                      setFilters({ ...filters, status: e.target.value })
                    }
                  >
                    <option value="">All Statuses</option>
                    <option value="Processing">Processing</option>
                    <option value="Waiting for Review">Waiting for Review</option>
                    <option value="Ready to publish">Ready to publish</option>
                    <option value="Published">Published</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                </div>
                <div className="flex-grow" style={{ minWidth: "110px", maxWidth: "160px" }}>
                  <Label htmlFor="dateFrom" className="mb-2 block">From Date</Label>
                  <Input
                    id="dateFrom"
                    type="date"
                    className="w-full"
                    value={filters.dateFrom}
                    onChange={(e) =>
                      setFilters({ ...filters, dateFrom: e.target.value })
                    }
                  />
                </div>
                <div className="flex-grow" style={{ minWidth: "110px", maxWidth: "160px" }}>
                  <Label htmlFor="dateTo" className="mb-2 block">To Date</Label>
                  <Input
                    id="dateTo"
                    type="date"
                    className="w-full"
                    value={filters.dateTo}
                    onChange={(e) =>
                      setFilters({ ...filters, dateTo: e.target.value })
                    }
                  />
                </div>
                <div className="flex-grow" style={{ minWidth: "100px", maxWidth: "140px" }}>
                  <Label htmlFor="minPrice" className="mb-2 block">Min Price (€)</Label>
                  <Input
                    id="minPrice"
                    type="number"
                    placeholder="e.g. 30"
                    className="w-full"
                    value={filters.minPrice}
                    onChange={(e) =>
                      setFilters({ ...filters, minPrice: e.target.value })
                    }
                  />
                </div>
                <div className="flex-grow" style={{ minWidth: "100px", maxWidth: "140px" }}>
                  <Label htmlFor="maxPrice" className="mb-2 block">Max Price (€)</Label>
                  <Input
                    id="maxPrice"
                    type="number"
                    placeholder="e.g. 100"
                    className="w-full"
                    value={filters.maxPrice}
                    onChange={(e) =>
                      setFilters({ ...filters, maxPrice: e.target.value })
                    }
                  />
                </div>
                <div className="flex-grow" style={{ minWidth: "120px", maxWidth: "160px" }}>
                  <Label htmlFor="reset" className="mb-2 block opacity-0">Reset</Label>
                  <Button 
                    id="reset"
                    variant="outline" 
                    className="w-full"
                    onClick={() => {
                      setFilters({
                        status: "",
                        dateFrom: "",
                        dateTo: "",
                        minPrice: "",
                        maxPrice: "",
                      })
                      setSearchTerm("")
                      setCurrentPage(1)
                      setSortConfig({ key: "", direction: "" })
                    }}
                  >
                    Reset Filters
                  </Button>
                </div>
              </div>
            </div>

            <div className="mt-6 rounded-md border">
              <div className="grid grid-cols-9 bg-muted p-4 font-medium" style={{ gridTemplateColumns: "1fr 2fr 1fr 1fr 2fr 1fr 1fr" }}>
                <div className="cursor-pointer pr-2" onClick={() => requestSort("id")}>
                  Order ID{getSortIndicator("id")}
                </div>
                <div className="cursor-pointer pr-2" onClick={() => requestSort("publisherName")}>
                  Publisher{getSortIndicator("publisherName")}
                </div>
                <div className="cursor-pointer pr-2" onClick={() => requestSort("date")}>
                  Date{getSortIndicator("date")}
                </div>
                <div className="cursor-pointer" onClick={() => requestSort("price")}>
                  Price{getSortIndicator("price")}
                </div>
                <div className="cursor-pointer pr-2" onClick={() => requestSort("targetUrl")}>
                  Target URL{getSortIndicator("targetUrl")}
                </div>
                <div className="cursor-pointer pr-2" onClick={() => requestSort("status")}>
                  Status{getSortIndicator("status")}
                </div>
                <div className="pr-2">Actions</div>
              </div>
              <div className="divide-y">
                {paginatedOrders.map((order) => (
                  <div key={order.id} className="grid grid-cols-9 p-4 items-center" style={{ gridTemplateColumns: "1fr 2fr 1fr 1fr 2fr 1fr 1fr" }}>
                    <div className="pr-2 col-span-1">{order.id}</div>
                    <div className="pr-2 col-span-1">{order.publisherName}</div>
                    <div className="pr-2 col-span-1">{order.date}</div>
                    <div className="col-span-1">€{order.price}</div>
                    <div className="pr-5 truncate col-span-1">
                      <a href={order.targetUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline truncate">
                        {order.targetUrl}
                      </a>
                    </div>
                    <div className="pr-2 col-span-1">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          order.status === "Published" ? "bg-green-100 text-green-800" : 
                          order.status === "Ready to publish" ? "bg-blue-100 text-blue-800" : 
                          order.status === "Waiting for Review" ? "bg-purple-100 text-purple-800" : 
                          order.status === "Rejected" ? "bg-red-100 text-red-800" : 
                          "bg-yellow-100 text-yellow-800"
                        }`}
                      >
                        {order.status}
                      </span>
                    </div>
                    <div className="pr-2 col-span-1">
                      <Button variant="outline" size="sm" asChild>
                        <Link href={`/client/orders/${order.id}`}>View Details</Link>
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            {/* Pagination Controls */}
            <div className="mt-6 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Label htmlFor="pageSize">Page Size:</Label>
                <select
                  id="pageSize"
                  className="rounded-md border border-input bg-background px-3 py-1 text-sm"
                  value={pageSize}
                  onChange={(e) => {
                    setPageSize(Number(e.target.value))
                    setCurrentPage(1) // Reset to first page when changing page size
                  }}
                >
                  {pageSizeOptions.map((size) => (
                    <option key={size} value={size}>
                      {size}
                    </option>
                  ))}
                </select>
                <span className="text-sm text-muted-foreground">
                  Showing {startIndex + 1}-{endIndex} of {totalItems} items
                </span>
              </div>
              
              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(1)}
                  disabled={currentPage === 1}
                >
                  First
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(currentPage - 1)}
                  disabled={currentPage === 1}
                >
                  Previous
                </Button>
                <span className="text-sm">
                  Page {currentPage} of {totalPages || 1}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(currentPage + 1)}
                  disabled={currentPage >= totalPages}
                >
                  Next
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(totalPages)}
                  disabled={currentPage >= totalPages}
                >
                  Last
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

