"use client";

import { useState, useEffect } from "react";
import { Loader2, RefreshCw, CreditCard } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/components/auth-provider";
import { loadStripe } from "@stripe/stripe-js";
import { Elements } from "@stripe/react-stripe-js";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import CheckoutForm from "./components/checkout-form";
import { createPaymentIntent } from "@/app/actions/stripe";
import { createBClient } from "@/lib/supabase/client";

const publishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
const stripePromise = publishableKey ? loadStripe(publishableKey) : null;

interface WalletClientProps {
  initialTransactions: any[];
}

export default function WalletClient({ initialTransactions }: WalletClientProps) {
  const { user, refreshUser } = useAuth();
  const { toast } = useToast();
  const supabase = createBClient();
  
  const [isLoading, setIsLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [customAmount, setCustomAmount] = useState("");
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [amountToPay, setAmountToPay] = useState<number>(0);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [transactions, setTransactions] = useState<any[]>(initialTransactions);

  // Subscribe to real-time changes
  useEffect(() => {
    if (user) {
      const transactionsChannel = supabase
        .channel('wallet-transactions')
        .on(
          'postgres_changes',
          {
            event: 'INSERT',
            schema: 'public',
            table: 'transactions',
            filter: `user_id=eq.${user.id}`,
          },
          (payload) => {
            console.log('New transaction received:', payload);
            setTransactions((prev) => [payload.new, ...prev]);
            refreshUser();
            toast({
              title: "Balance Updated",
              description: "New transaction received.",
            });
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(transactionsChannel);
      };
    }
  }, [user, supabase, refreshUser, toast]);

  const handleManualRefresh = async () => {
    setIsRefreshing(true);
    try {
      await refreshUser();
      // Re-fetch transactions (client-side fetch to refresh list)
      const { data } = await supabase
        .from("transactions")
        .select("*")
        .eq("user_id", user?.id)
        .order("created_at", { ascending: false });
      
      if (data) setTransactions(data);

      toast({
        title: "Updated",
        description: "Wallet balance and transactions refreshed.",
      });
    } catch (error) {
      console.error("Error refreshing wallet:", error);
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleAddFunds = async (amount: number) => {
    if (!publishableKey) {
       toast({
        title: "Configuration Error",
        description: "Payment system is not configured.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    setAmountToPay(amount);

    try {
      const response = await createPaymentIntent(amount);

      if (response.error) {
        throw new Error(response.error);
      }

      if (!response.clientSecret) {
        throw new Error("Failed to initialize payment");
      }

      setClientSecret(response.clientSecret);
      setIsPaymentModalOpen(true);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddCustomFunds = async () => {
    const amount = Number.parseFloat(customAmount);

    if (isNaN(amount) || amount <= 0) {
      toast({
        title: "Invalid Amount",
        description: "Please enter a valid amount greater than 0.",
        variant: "destructive",
      });
      return;
    }

    await handleAddFunds(amount);
    setCustomAmount("");
  };

  const handlePaymentSuccess = () => {
    setIsPaymentModalOpen(false);
    setClientSecret(null);
    handleManualRefresh();
  };

  if (!user) return null;

  return (
    <div className="flex min-h-screen flex-col">
      <div className="py-5">
        <div className="grid gap-6">
          <div className="grid gap-6 md:grid-cols-3">
            {/* Subscription Card */}
            <Card className="md:col-span-1 h-fit">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Subscription Plan
                </CardTitle>
                <CreditCard className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold capitalize">
                  {user.subscription_plan || "Starter"}
                </div>
                <div className="flex items-center mt-2 space-x-2">
                  <Badge variant={(user as any).subscription_status === 'active' ? 'default' : 'destructive'} className="capitalize">
                    {(user as any).subscription_status || "Active"}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground mt-4 mb-4">
                  Manage your billing and plan details.
                </p>
                <Button variant="outline" className="w-full" asChild>
                  <Link href="/client/subscription">Manage Subscription</Link>
                </Button>
              </CardContent>
            </Card>

            {/* Account Balance Card */}
            <Card className="md:col-span-2">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <div className="space-y-1">
                <CardTitle>Account Balance</CardTitle>
                <CardDescription>Your current balance</CardDescription>
              </div>
              <Button 
                variant="outline" 
                size="icon" 
                onClick={handleManualRefresh}
                disabled={isRefreshing}
                title="Refresh Balance"
              >
                <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
              </Button>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between p-4 border rounded-lg bg-muted/50">
                <div>
                  <h3 className="font-medium">Current Balance</h3>
                  <p className="text-sm text-muted-foreground">
                    Available for orders
                  </p>
                </div>
                <div className="text-3xl font-bold">
                  €{((user as any).balance || 0).toFixed(2)}
                </div>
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
                    {isLoading ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : null}
                    {isLoading ? "Processing..." : "Add Funds"}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
          </div>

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
                  {transactions.length > 0 ? (
                    transactions.map((transaction) => (
                      <div
                        key={transaction.id}
                        className="grid grid-cols-4 p-4 items-center"
                      >
                        <div>
                          {new Date(transaction.created_at).toLocaleDateString()}
                        </div>
                        <div>{transaction.description}</div>
                        <div
                          className={
                            transaction.type === "credit"
                              ? "text-green-600"
                              : "text-red-600"
                          }
                        >
                          {transaction.type === "credit" ? "+" : "-"}€
                          {transaction.amount}
                        </div>
                        <div>
                          <span
                            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                              transaction.status === "Completed"
                                ? "bg-green-100 text-green-800"
                                : transaction.status === "Pending"
                                ? "bg-yellow-100 text-yellow-800"
                                : "bg-red-100 text-red-800"
                            }`}
                          >
                            {transaction.status}
                          </span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="p-4 text-center text-muted-foreground">
                      No transactions found.
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <Dialog open={isPaymentModalOpen} onOpenChange={setIsPaymentModalOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Add Funds (€{amountToPay})</DialogTitle>
          </DialogHeader>
          {clientSecret && stripePromise && (
            <Elements
              stripe={stripePromise}
              options={{
                clientSecret,
                appearance: { theme: "stripe" },
              }}
            >
              <CheckoutForm
                amount={amountToPay}
                onSuccess={handlePaymentSuccess}
              />
            </Elements>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
