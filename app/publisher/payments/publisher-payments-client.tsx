"use client";

import type React from "react";
import { useState } from "react";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AnimatedCard } from "@/components/animated-layout";

export interface PublisherPayment {
  id: string;
  amount: number;
  date: string;
  rawDate: string;
  status: string;
  orderId: string;
  websiteName: string;
  invoiceNumber: string;
}

export default function PublisherPaymentsClient({
  payments,
}: {
  payments: PublisherPayment[];
}) {
  const [paymentFilters, setPaymentFilters] = useState({
    status: "",
    dateFrom: "",
    dateTo: "",
    search: "",
  });

  const handlePaymentFilterChange = (
    e: React.ChangeEvent<HTMLSelectElement | HTMLInputElement>
  ) => {
    const { name, value } = e.target;
    setPaymentFilters((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Apply filters
  const filteredPayments = payments.filter((payment) => {
    const searchLower = paymentFilters.search.toLowerCase();
    const matchesSearch =
      !paymentFilters.search ||
      payment.id.toLowerCase().includes(searchLower) ||
      payment.orderId.toLowerCase().includes(searchLower) ||
      payment.date.toLowerCase().includes(searchLower) ||
      payment.status.toLowerCase().includes(searchLower) ||
      payment.invoiceNumber.toLowerCase().includes(searchLower) ||
      payment.amount.toString().includes(searchLower);

    const matchesStatus =
      !paymentFilters.status || payment.status === paymentFilters.status;

    let matchesDateRange = true;

    if (paymentFilters.dateFrom) {
      const fromDate = new Date(paymentFilters.dateFrom);
      const paymentDate = new Date(payment.rawDate);
      if (paymentDate < fromDate) {
        matchesDateRange = false;
      }
    }

    if (paymentFilters.dateTo) {
      const toDate = new Date(paymentFilters.dateTo);
      // Add one day to toDate to include the whole day
      toDate.setDate(toDate.getDate() + 1);
      const paymentDate = new Date(payment.rawDate);
      if (paymentDate > toDate) {
        matchesDateRange = false;
      }
    }

    return matchesSearch && matchesStatus && matchesDateRange;
  });

  return (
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
                <option value="Completed">Completed</option>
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
                    className="grid grid-cols-6 p-4 items-center text-sm"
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
                    <div className="truncate pr-2" title={payment.orderId}>{payment.orderId.substring(0, 8)}...</div>
                    <div>{payment.date}</div>
                    <div>€{payment.amount}</div>
                    <div>
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          payment.status === "Paid"
                            ? "bg-green-100 text-green-800"
                            : payment.status === "Completed"
                            ? "bg-blue-100 text-blue-800"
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
  );
}
