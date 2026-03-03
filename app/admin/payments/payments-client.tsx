"use client";

import { useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { format } from "date-fns";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2 } from "lucide-react";

type Transaction = {
  id: string;
  amount: number;
  type: 'credit' | 'debit';
  status: string;
  created_at: string;
  description: string | null;
  userName: string;
}

interface AdminPaymentsClientProps {
  initialTransactions: Transaction[];
  totalTransactions: number;
  currentPage: number;
  itemsPerPage: number;
  totalUserBalance: number;
  totalSubscriptionRevenue: number;
}

export default function AdminPaymentsClient({ 
  initialTransactions,
  totalTransactions,
  currentPage,
  itemsPerPage,
  totalUserBalance,
  totalSubscriptionRevenue
}: AdminPaymentsClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  // Update URL on filter
  const updateParams = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    if (key !== "page") {
      params.set("page", "1");
    }
    
    startTransition(() => {
      router.push(`/admin/payments?${params.toString()}`);
    });
  };

  const totalPages = Math.ceil(totalTransactions / itemsPerPage);

  return (
    <div className="flex flex-col space-y-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Payments</h1>
        <p className="text-muted-foreground">Manage and track financial transactions</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total User Balance
            </CardTitle>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              className="h-4 w-4 text-muted-foreground"
            >
              <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
            </svg>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">€{totalUserBalance.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">
              Current total across all users
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Subscription Revenue
            </CardTitle>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              className="h-4 w-4 text-muted-foreground"
            >
              <rect width="20" height="14" x="2" y="5" rx="2" />
              <path d="M2 10h20" />
            </svg>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">€{totalSubscriptionRevenue.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">
              Total from subscriptions
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <CardTitle>Transactions History</CardTitle>
              <div className="flex items-center gap-2">
                <Select 
                  defaultValue={searchParams.get("type") || "all"} 
                  onValueChange={(val) => updateParams("type", val === "all" ? "" : val)}
                >
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Filter by type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="credit">Credits (Deposits)</SelectItem>
                    <SelectItem value="debit">Debits (Payments)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <CardDescription>
              Showing {initialTransactions.length} of {totalTransactions} transactions
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border">
              <div className="grid grid-cols-6 bg-muted p-4 font-medium text-sm">
                <div className="col-span-1">ID</div>
                <div className="col-span-1">User</div>
                <div className="col-span-1">Type</div>
                <div className="col-span-1">Amount</div>
                <div className="col-span-1">Date</div>
                <div className="col-span-1">Status</div>
              </div>
              
              {isPending ? (
                 <div className="p-8 text-center text-muted-foreground flex justify-center items-center">
                    <Loader2 className="h-6 w-6 animate-spin mr-2" />
                    Loading transactions...
                 </div>
              ) : initialTransactions.length === 0 ? (
                <div className="p-8 text-center text-muted-foreground">
                  No transactions found.
                </div>
              ) : (
                <div className="divide-y">
                  {initialTransactions.map((transaction) => (
                    <div key={transaction.id} className="grid grid-cols-6 p-4 items-center text-sm hover:bg-muted/5">
                      <div className="truncate pr-2 font-mono" title={transaction.id}>
                        {transaction.id.substring(0, 8)}
                      </div>
                      <div className="truncate pr-2">{transaction.userName}</div>
                      <div className="capitalize">
                        <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium border ${
                          transaction.type === 'credit' ? 'bg-green-50 text-green-700 border-green-200' : 'bg-red-50 text-red-700 border-red-200'
                        }`}>
                          {transaction.type}
                        </span>
                      </div>
                      <div className={`font-medium ${transaction.type === 'credit' ? 'text-green-600' : 'text-red-600'}`}>
                        {transaction.type === 'credit' ? '+' : '-'}€{Number(transaction.amount).toFixed(2)}
                      </div>
                      <div>{format(new Date(transaction.created_at), "MMM d, yyyy")}</div>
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
    </div>
  );
}
