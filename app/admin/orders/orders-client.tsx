"use client";

import { useState, useEffect, useTransition } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search, Loader2 } from "lucide-react";

type Order = {
  id: string;
  created_at: string;
  status: string;
  price: number;
  content_status: string | null;
  clientName: string;
  publisherName: string;
}

interface AdminOrdersClientProps {
  initialOrders: Order[];
  totalOrders: number;
  currentPage: number;
  itemsPerPage: number;
}

export default function AdminOrdersClient({ 
  initialOrders, 
  totalOrders,
  currentPage,
  itemsPerPage 
}: AdminOrdersClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [searchTerm, setSearchTerm] = useState(searchParams.get("search") || "");
  const [isPending, startTransition] = useTransition();

  // Update URL on search/filter
  const updateParams = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    // Reset page on filter change
    if (key !== "page") {
      params.set("page", "1");
    }
    
    startTransition(() => {
      router.push(`/admin/orders?${params.toString()}`);
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Published":
        return "bg-green-100 text-green-800";
      case "Ready to publish":
        return "bg-blue-100 text-blue-800";
      case "Waiting for Review":
        return "bg-yellow-100 text-yellow-800";
      case "Rejected":
        return "bg-red-100 text-red-800";
      case "Processing":
        return "bg-purple-100 text-purple-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const totalPages = Math.ceil(totalOrders / itemsPerPage);

  return (
    <div className="flex flex-col space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold">Orders</h1>
          <p className="text-muted-foreground">Manage and track all backlink orders</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <CardTitle>Orders List</CardTitle>
            <div className="flex flex-col gap-2 md:flex-row md:items-center">
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search order ID..."
                  className="pl-9 w-full md:w-[250px]"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      updateParams("search", searchTerm);
                    }
                  }}
                />
              </div>
              <Select 
                defaultValue={searchParams.get("status") || "all"} 
                onValueChange={(val) => updateParams("status", val === "all" ? "" : val)}
              >
                <SelectTrigger className="w-full md:w-[180px]">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="Processing">Processing</SelectItem>
                  <SelectItem value="Waiting for Review">Waiting for Review</SelectItem>
                  <SelectItem value="Ready to publish">Ready to Publish</SelectItem>
                  <SelectItem value="Published">Published</SelectItem>
                  <SelectItem value="Rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <CardDescription>
            Showing {initialOrders.length} of {totalOrders} orders
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <div className="grid grid-cols-7 bg-muted p-4 font-medium text-sm">
              <div className="col-span-1">Order ID</div>
              <div className="col-span-1">Client</div>
              <div className="col-span-1">Publisher</div>
              <div className="col-span-1">Date</div>
              <div className="col-span-1">Price</div>
              <div className="col-span-1">Status</div>
              <div className="col-span-1 text-right">Actions</div>
            </div>
            
            {isPending ? (
               <div className="p-8 text-center text-muted-foreground flex justify-center items-center">
                  <Loader2 className="h-6 w-6 animate-spin mr-2" />
                  Loading orders...
               </div>
            ) : initialOrders.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground">
                No orders found matching your criteria.
              </div>
            ) : (
              <div className="divide-y">
                {initialOrders.map((order) => (
                  <div key={order.id} className="grid grid-cols-7 p-4 items-center text-sm hover:bg-muted/5 transition-colors">
                    <div className="truncate pr-2 font-mono" title={order.id}>
                      {order.id.substring(0, 8)}
                    </div>
                    <div className="truncate pr-2" title={order.clientName}>
                      {order.clientName}
                    </div>
                    <div className="truncate pr-2" title={order.publisherName}>
                      {order.publisherName}
                    </div>
                    <div>{format(new Date(order.created_at), "MMM d, yyyy")}</div>
                    <div className="font-medium">€{order.price.toFixed(2)}</div>
                    <div>
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${getStatusColor(order.status)}`}
                      >
                        {order.status}
                      </span>
                    </div>
                    <div className="text-right">
                      <Button variant="ghost" size="sm" asChild>
                        <Link href={`/admin/orders/${order.id}`}>Manage</Link>
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-end space-x-2 py-4">
              <Button
                variant="outline"
                size="sm"
                onClick={() => updateParams("page", (currentPage - 1).toString())}
                disabled={currentPage <= 1 || isPending}
              >
                Previous
              </Button>
              <div className="text-sm font-medium">
                Page {currentPage} of {totalPages}
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => updateParams("page", (currentPage + 1).toString())}
                disabled={currentPage >= totalPages || isPending}
              >
                Next
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
