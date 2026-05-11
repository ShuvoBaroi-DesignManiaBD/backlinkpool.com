"use client";

import type React from "react";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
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
import { PageLayout, PageHeader, PageContent } from "@/components/page-layout";
import { AnimatedCard } from "@/components/animated-layout";
import { staggerContainer, listItem } from "@/lib/animations";
import { motion } from "framer-motion";

// Mock data for publisher payments
const mockPayments = [
  {
    id: "PAY-001",
    amount: 50,
    date: "10 Mar, 2023",
    status: "Paid",
    orderId: "ORD-003",
    websiteName: "Tech Insights - Gadgets",
    invoiceNumber: "INV-2023-001",
  },
  {
    id: "PAY-002",
    amount: 50,
    date: "05 Mar, 2023",
    status: "Paid",
    orderId: "ORD-004",
    websiteName: "Tech Insights - Software",
    invoiceNumber: "INV-2023-002",
  },
  {
    id: "PAY-003",
    amount: 45,
    date: "28 Feb, 2023",
    status: "Paid",
    orderId: "ORD-005",
    websiteName: "Health Portal - Nutrition",
    invoiceNumber: "INV-2023-003",
  },
  {
    id: "PAY-004",
    amount: 55,
    date: "20 Feb, 2023",
    status: "Paid",
    orderId: "ORD-006",
    websiteName: "Tech Insights - Gadgets",
    invoiceNumber: "INV-2023-004",
  },
  {
    id: "PAY-005",
    amount: 50,
    date: "15 Feb, 2023",
    status: "Pending",
    orderId: "ORD-007",
    websiteName: "Tech Insights - Software",
    invoiceNumber: "INV-2023-005",
  },
  {
    id: "PAY-006",
    amount: 45,
    date: "10 Feb, 2023",
    status: "Pending",
    orderId: "ORD-008",
    websiteName: "Health Portal - Nutrition",
    invoiceNumber: "INV-2023-006",
  },
];

// Mock data for websites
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

export default function PublisherPaymentsPage() {
  const { user } = useAuth();
  const [paymentFilters, setPaymentFilters] = useState({
    status: "",
    dateFrom: "",
    dateTo: "",
    search: "",
  });
  const [filteredPayments, setFilteredPayments] = useState(mockPayments);
  const [hasAccess, setHasAccess] = useState(false);

  // Check user access
  useEffect(() => {
    if (user && user.role === "publisher") {
      setHasAccess(true);
    } else {
      setHasAccess(false);
    }
  }, [user]);

  const handlePaymentFilterChange = (
    e: React.ChangeEvent<HTMLSelectElement | HTMLInputElement>
  ) => {
    const { name, value } = e.target;
    setPaymentFilters((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Apply filters
    const filtered = mockPayments.filter((payment) => {
      const searchLower = value.toLowerCase();
      const matchesSearch =
        !value ||
        payment.id.toLowerCase().includes(searchLower) ||
        payment.orderId.toLowerCase().includes(searchLower) ||
        payment.date.toLowerCase().includes(searchLower) ||
        payment.status.toLowerCase().includes(searchLower) ||
        payment.invoiceNumber.toLowerCase().includes(searchLower) ||
        payment.amount.toString().includes(searchLower);

      return matchesSearch;
    });

    setFilteredPayments(filtered);
  };

  // Calculate total earnings from filtered payments
  const totalEarnings = filteredPayments.reduce((total, payment) => {
    if (payment.status === "Paid") {
      return total + payment.amount;
    }
    return total;
  }, 0);

  // Calculate pending earnings from filtered payments
  const pendingEarnings = filteredPayments.reduce((total, payment) => {
    if (payment.status === "Pending") {
      return total + payment.amount;
    }
    return total;
  }, 0);

  // Early return for access control
  if (!hasAccess) {
    return (
      <motion.div
        className="flex h-screen items-center justify-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <p>
          You don&apos;t have access to this page. Please login as a publisher.
        </p>
      </motion.div>
    );
  }

  return (
    <PageLayout isHeader={false} className="-mt-4">
      <PageContent>
        <AnimatedCard>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Payment History</CardTitle>
                <CardDescription>View your payment history</CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              <div className="mb-6 grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <Label htmlFor="payment-status">Status</Label>
                  <select
                    id="payment-status"
                    name="status"
                    className="w-full h-10 mt-1 rounded-md border border-input bg-background px-3"
                    value={paymentFilters.status}
                    onChange={handlePaymentFilterChange}
                  >
                    <option value="">All Statuses</option>
                    <option value="Paid">Paid</option>
                    <option value="Pending">Pending</option>
                  </select>
                </div>
                <div>
                  <Label htmlFor="payment-date-from">From Date</Label>
                  <Input
                    id="payment-date-from"
                    name="dateFrom"
                    type="date"
                    className="mt-1 h-10"
                    value={paymentFilters.dateFrom}
                    onChange={handlePaymentFilterChange}
                  />
                </div>
                <div>
                  <Label htmlFor="payment-date-to">To Date</Label>
                  <Input
                    id="payment-date-to"
                    name="dateTo"
                    type="date"
                    className="mt-1 h-10"
                    value={paymentFilters.dateTo}
                    onChange={handlePaymentFilterChange}
                  />
                </div>
                <div>
                  <Label htmlFor="payment-search">Search</Label>
                  <div className="relative mt-1">
                    <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="payment-search"
                      name="search"
                      placeholder="Search payments..."
                      className="pl-8 h-10"
                      value={paymentFilters.search}
                      onChange={handlePaymentFilterChange}
                    />
                  </div>
                </div>
              </div>

              <div className="rounded-md border">
                <div className="grid grid-cols-6 bg-muted p-4 font-medium">
                  <div>Payment ID</div>
                  <div>Invoice</div>
                  <div>Order ID</div>
                  <div>Date</div>
                  <div>Amount</div>
                  <div>Status</div>
                </div>
                <div className="divide-y">
                  {filteredPayments.length > 0 ? (
                    filteredPayments.map((payment) => (
                      <div
                        key={payment.id}
                        className="grid grid-cols-6 p-4 items-center"
                      >
                        <div>{payment.id}</div>
                        <div>
                          <Button variant="outline" size="sm" asChild>
                            <Link
                              href={`/publisher/invoices/${payment.invoiceNumber}`}
                            >
                              {payment.invoiceNumber}
                            </Link>
                          </Button>
                        </div>
                        <div>{payment.orderId}</div>
                        <div>{payment.date}</div>
                        <div>€{payment.amount}</div>
                        <div>
                          <span
                            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                              payment.status === "Paid"
                                ? "bg-green-100 text-green-800"
                                : "bg-yellow-100 text-yellow-800"
                            }`}
                          >
                            {payment.status}
                          </span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="p-8 text-center text-muted-foreground">
                      No payments found matching your filters.
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </AnimatedCard>
      </PageContent>
    </PageLayout>
  );
}
