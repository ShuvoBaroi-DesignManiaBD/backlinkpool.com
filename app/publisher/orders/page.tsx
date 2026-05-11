"use client";

import type React from "react";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Search, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useAuth } from "@/components/auth-provider";
import DashboardNav from "@/components/dashboard-nav";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PageLayout } from "@/components/page-layout";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// Mock data for publisher orders
const mockWebsites = [
  {
    id: "WEB-001",
    name: "Tech Insights - Gadgets",
  },
  {
    id: "WEB-002",
    name: "Tech Insights - Software",
  },
  {
    id: "WEB-003",
    name: "Health Portal - Nutrition",
  },
];

const mockOrders = [
  {
    id: "ORD-001",
    clientId: "Digi46541",
    websiteId: "WEB-001",
    websiteName: "Tech Insights - Gadgets",
    status: "New",
    date: "15 Mar, 2023",
    deadline: "25 Mar, 2023",
    price: 50,
    contentStatus: "New order",
  },
  {
    id: "ORD-002",
    clientId: "Tech78932",
    websiteId: "WEB-001",
    websiteName: "Tech Insights - Gadgets",
    status: "Published",
    date: "12 Mar, 2023",
    deadline: "22 Mar, 2023",
    price: 50,
    contentStatus: "Published",
  },
  {
    id: "ORD-003",
    clientId: "SEO12345",
    websiteId: "WEB-001",
    websiteName: "Tech Insights - Gadgets",
    status: "Published",
    date: "10 Mar, 2023",
    deadline: "20 Mar, 2023",
    price: 50,
    contentStatus: "Published",
  },
  {
    id: "ORD-004",
    clientId: "Link98765",
    websiteId: "WEB-002",
    websiteName: "Tech Insights - Software",
    status: "Published",
    date: "05 Mar, 2023",
    deadline: "15 Mar, 2023",
    price: 50,
    contentStatus: "Published",
  },
  {
    id: "ORD-005",
    clientId: "Rej54321",
    websiteId: "WEB-003",
    websiteName: "Health Portal - Nutrition",
    status: "Rejected",
    date: "01 Mar, 2023",
    deadline: "11 Mar, 2023",
    price: 45,
    contentStatus: "Rejected",
  },
  {
    id: "ORD-006",
    clientId: "Dec98765",
    websiteId: "WEB-002",
    websiteName: "Tech Insights - Software",
    status: "Declined",
    date: "28 Feb, 2023",
    deadline: "10 Mar, 2023",
    price: 50,
    contentStatus: "Declined",
  },
];

export default function PublisherOrdersPage() {
  const { user } = useAuth();
  const [filters, setFilters] = useState({
    status: "",
    website: "",
    dateFrom: "",
    dateTo: "",
    search: "",
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [filteredOrders, setFilteredOrders] = useState(mockOrders);

  // Apply filters whenever they change
  useEffect(() => {
    const filtered = mockOrders.filter((order) => {
      const searchLower = filters.search.toLowerCase();
      const matchesSearch =
        !filters.search ||
        order.id.toLowerCase().includes(searchLower) ||
        order.clientId.toLowerCase().includes(searchLower) ||
        order.websiteName.toLowerCase().includes(searchLower) ||
        order.date.toLowerCase().includes(searchLower) ||
        order.deadline.toLowerCase().includes(searchLower) ||
        order.status.toLowerCase().includes(searchLower);

      // Status filter
      const matchesStatus = !filters.status || order.status === filters.status;

      // Website filter
      const matchesWebsite =
        !filters.website || order.websiteId === filters.website;

      // Date range filter
      let matchesDateRange = true;

      if (filters.dateFrom) {
        const fromDate = new Date(filters.dateFrom);
        const orderDate = new Date(
          order.date.replace(/(\d+) ([A-Za-z]+), (\d+)/, "$2 $1, $3")
        );
        if (orderDate < fromDate) {
          matchesDateRange = false;
        }
      }

      if (filters.dateTo) {
        const toDate = new Date(filters.dateTo);
        const orderDate = new Date(
          order.date.replace(/(\d+) ([A-Za-z]+), (\d+)/, "$2 $1, $3")
        );
        if (orderDate > toDate) {
          matchesDateRange = false;
        }
      }

      return (
        matchesSearch && matchesStatus && matchesWebsite && matchesDateRange
      );
    });

    setFilteredOrders(filtered);
    setCurrentPage(1); // Reset to first page when filters change
  }, [filters]);

  const handleFilterChange = (
    e: React.ChangeEvent<HTMLSelectElement | HTMLInputElement>
  ) => {
    const { name, value } = e.target;
    setFilters((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handlePageSizeChange = (value: string) => {
    setPageSize(Number(value));
    setCurrentPage(1); // Reset to first page when page size changes
  };

  const totalPages = Math.ceil(filteredOrders.length / pageSize);
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const currentOrders = filteredOrders.slice(startIndex, endIndex);

  const handlePreviousPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  if (!user || user.role !== "publisher") {
    return (
      <div className="flex h-screen items-center justify-center">
        <p>You don't have access to this page. Please login as a publisher.</p>
      </div>
    );
  }

  return (
    <PageLayout isHeader={false} className="-mt-4">
      <div>
        <Card>
          <CardHeader>
            <CardTitle>All Orders</CardTitle>
            <CardDescription>Manage your backlink orders</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="mb-6 grid grid-cols-1 md:grid-cols-5 gap-4">
              <div>
                <Label htmlFor="status-filter">Status</Label>
                <select
                  id="status-filter"
                  name="status"
                  className="w-full h-10 mt-1 rounded-md border border-input bg-background px-3"
                  value={filters.status}
                  onChange={handleFilterChange}
                >
                  <option value="">All Statuses</option>
                  <option value="New">New</option>
                  <option value="Published">Published</option>
                  <option value="Rejected">Rejected</option>
                  <option value="Declined">Declined</option>
                </select>
              </div>
              <div>
                <Label htmlFor="website-filter">Website</Label>
                <select
                  id="website-filter"
                  name="website"
                  className="w-full h-10 mt-1 rounded-md border border-input bg-background px-3"
                  value={filters.website}
                  onChange={handleFilterChange}
                >
                  <option value="">All Websites</option>
                  {mockWebsites.map((website) => (
                    <option key={website.id} value={website.id}>
                      {website.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <Label htmlFor="date-from">From Date</Label>
                <Input
                  id="date-from"
                  name="dateFrom"
                  type="date"
                  className="mt-1 h-10"
                  value={filters.dateFrom}
                  onChange={handleFilterChange}
                />
              </div>
              <div>
                <Label htmlFor="date-to">To Date</Label>
                <Input
                  id="date-to"
                  name="dateTo"
                  type="date"
                  className="mt-1 h-10"
                  value={filters.dateTo}
                  onChange={handleFilterChange}
                />
              </div>
              <div>
                <Label htmlFor="search-orders">Search</Label>
                <div className="relative mt-1">
                  <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="search-orders"
                    name="search"
                    placeholder="Search all columns..."
                    className="pl-8 h-10"
                    value={filters.search}
                    onChange={handleFilterChange}
                  />
                </div>
              </div>
            </div>

            <div className="rounded-md border">
              <div className="grid grid-cols-7 bg-muted p-4 font-medium">
                <div>Order ID</div>
                <div>Client</div>
                <div>Website</div>
                <div>Date</div>
                <div>Deadline</div>
                <div>Status</div>
                <div>Actions</div>
              </div>
              <div className="divide-y">
                {currentOrders.length > 0 ? (
                  currentOrders.map((order) => (
                    <div
                      key={order.id}
                      className="grid grid-cols-7 p-4 text-sm items-center"
                    >
                      <div>{order.id}</div>
                      <div>{order.clientId}</div>
                      <div>{order.websiteName}</div>
                      <div>{order.date}</div>
                      <div>{order.deadline}</div>
                      <div>
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                            order.status === "New"
                              ? "bg-blue-100 text-blue-800"
                              : order.status === "Published"
                              ? "bg-green-100 text-green-800"
                              : order.status === "Rejected"
                              ? "bg-red-100 text-red-800"
                              : order.status === "Declined"
                              ? "bg-orange-100 text-orange-800"
                              : ""
                          }`}
                        >
                          {order.status}
                        </span>
                      </div>
                      <div>
                        <Button variant="outline" size="sm" asChild>
                          <Link href={`/publisher/orders/${order.id}`}>
                            View Details
                          </Link>
                        </Button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-8 text-center text-muted-foreground">
                    No orders found matching your search.
                  </div>
                )}
              </div>
              <div className="flex items-center justify-between px-4 py-4 border-t">
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-muted-foreground">Show</span>
                  <Select
                    value={pageSize.toString()}
                    onValueChange={handlePageSizeChange}
                  >
                    <SelectTrigger className="h-8 w-[70px]">
                      <SelectValue placeholder={pageSize} />
                    </SelectTrigger>
                    <SelectContent side="top">
                      <SelectItem value="5">5</SelectItem>
                      <SelectItem value="10">10</SelectItem>
                      <SelectItem value="20">20</SelectItem>
                      <SelectItem value="50">50</SelectItem>
                    </SelectContent>
                  </Select>
                  <span className="text-sm text-muted-foreground">
                    per page
                  </span>
                </div>
                <div className="flex items-center space-x-6 lg:space-x-8">
                  <div className="text-sm text-muted-foreground">
                    Showing {startIndex + 1} to{" "}
                    {Math.min(endIndex, filteredOrders.length)} of{" "}
                    {filteredOrders.length} orders
                  </div>
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handlePreviousPage}
                      disabled={currentPage === 1}
                    >
                      <ChevronLeft className="h-4 w-4" />
                      Previous
                    </Button>
                    <div className="text-sm">
                      Page {currentPage} of {totalPages}
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleNextPage}
                      disabled={currentPage === totalPages}
                    >
                      Next
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </PageLayout>
  );
}
