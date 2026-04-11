"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { requestPayout } from "@/app/actions/payouts";
import { useAuth } from "@/components/auth-provider";
import { useRouter } from "next/navigation";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { 
  createStripeConnectAccount, 
  createStripeLoginLink, 
  getStripeOAuthUrl,
  saveManualStripeAccountId,
  removeStripeAccount
} from "@/app/actions/stripe-connect";
import { formatDistanceToNow } from "date-fns";
import { ExternalLink, CheckCircle2, AlertCircle, Key, User, Trash2 } from "lucide-react";
import Image from "next/image";

export default function PayoutClient({
  profile,
  payouts,
  stripeStatus,
}: {
  profile: any;
  payouts: any[];
  stripeStatus: any;
}) {
  const [isLoading, setIsLoading] = useState(false);
  const [isConnectLoading, setIsConnectLoading] = useState(false);
  const [isManualLoading, setIsManualLoading] = useState(false);
  const [amount, setAmount] = useState<string>("");
  const [manualAccountId, setManualAccountId] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isRemoveLoading, setIsRemoveLoading] = useState(false);
  const router = useRouter();
  const { user } = useAuth();

  const balance = profile?.balance || 0;
  const isConnected = stripeStatus?.isConnected;
  const detailsSubmitted = stripeStatus?.detailsSubmitted;
  const accountName = stripeStatus?.accountName;
  const iconUrl = stripeStatus?.iconUrl;

  const handleConnectStripe = async () => {
    setIsConnectLoading(true);
    try {
      // Use OAuth URL instead of creating a new express account silently
      const result = await getStripeOAuthUrl();
      if (result.error) {
        toast.error(result.error);
      } else if (result.url) {
        window.location.href = result.url;
      }
    } catch (error: any) {
      toast.error(error.message || "Failed to initiate Stripe connection.");
    } finally {
      setIsConnectLoading(false);
    }
  };

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsManualLoading(true);
    try {
      const result = await saveManualStripeAccountId(manualAccountId);
      if (result.error) {
        toast.error(result.error);
      } else {
        toast.success("Stripe account connected successfully!");
        setIsDialogOpen(false);
        router.refresh();
      }
    } catch (error: any) {
      toast.error(error.message || "An error occurred.");
    } finally {
      setIsManualLoading(false);
    }
  };

  const handleStripeDashboard = async () => {
    try {
      const result = await createStripeLoginLink();
      if (result.error) {
        toast.error(result.error);
      } else if (result.url) {
        window.open(result.url, "_blank");
      }
    } catch (error: any) {
      toast.error(error.message || "Failed to open Stripe dashboard.");
    }
  };

  const handleRemoveAccount = async () => {
    if (!confirm("Are you sure you want to remove your connected Stripe account?")) {
      return;
    }

    setIsRemoveLoading(true);
    try {
      const result = await removeStripeAccount();
      if (result.error) {
        toast.error(result.error);
      } else {
        toast.success("Stripe account removed successfully.");
        router.refresh();
      }
    } catch (error: any) {
      toast.error(error.message || "Failed to remove Stripe account.");
    } finally {
      setIsRemoveLoading(false);
    }
  };

  const handlePayoutRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    const payoutAmount = parseFloat(amount);

    if (!isConnected) {
      toast.error("Please connect your Stripe account first.");
      return;
    }

    if (isNaN(payoutAmount) || payoutAmount <= 0) {
      toast.error("Please enter a valid amount.");
      return;
    }

    if (payoutAmount > balance) {
      toast.error("Insufficient balance.");
      return;
    }

    setIsLoading(true);
    try {
      const result = await requestPayout(payoutAmount);

      if (result.error) {
        toast.error(result.error);
      } else {
        toast.success("Payout request submitted successfully!");
        setAmount("");
        router.refresh();
      }
    } catch (error: any) {
      toast.error(error.message || "An error occurred during payout.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Payouts</h2>
        <p className="text-muted-foreground">
          Withdraw your earnings to your Stripe account.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Available Balance</CardTitle>
            <CardDescription>Your current available balance</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold text-primary">
              €{Number(balance).toFixed(2)}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Stripe Connection</CardTitle>
            <CardDescription>
              Connect your Stripe account to receive payouts
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {!isConnected ? (
              <div className="rounded-lg border border-dashed p-4 flex flex-col items-center justify-center text-center space-y-3">
                <div className="rounded-full bg-slate-100 p-3 dark:bg-slate-800">
                  <AlertCircle className="h-6 w-6 text-slate-600 dark:text-slate-400" />
                </div>
                <div>
                  <h3 className="font-medium">Stripe Not Connected</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Connect your Stripe account to automatically receive your earnings.
                  </p>
                </div>
                
                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                  <DialogTrigger asChild>
                    <Button className="mt-2">Connect Stripe Account</Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                      <DialogTitle>Connect Stripe</DialogTitle>
                      <DialogDescription>
                        Choose how you want to connect your Stripe account to receive payouts.
                      </DialogDescription>
                    </DialogHeader>
                    
                    <div className="grid gap-6 py-4">
                      {/* Option 1: Automatic OAuth Flow */}
                      <div className="space-y-3">
                        <div className="flex items-center gap-2">
                          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10">
                            <span className="font-bold text-primary">1</span>
                          </div>
                          <h4 className="font-medium">Automatic Connection (Recommended)</h4>
                        </div>
                        <p className="text-sm text-muted-foreground ml-10">
                          Log in to your existing Stripe account or create a new one securely. We will automatically link your account.
                        </p>
                        <div className="ml-10">
                          <Button 
                            onClick={handleConnectStripe} 
                            disabled={isConnectLoading}
                            className="w-full sm:w-auto"
                          >
                            {isConnectLoading ? "Redirecting..." : "Log In with Stripe"}
                          </Button>
                        </div>
                      </div>

                      <div className="relative">
                        <div className="absolute inset-0 flex items-center">
                          <span className="w-full border-t" />
                        </div>
                        <div className="relative flex justify-center text-xs uppercase">
                          <span className="bg-background px-2 text-muted-foreground">Or</span>
                        </div>
                      </div>

                      {/* Option 2: Manual Account ID Input */}
                      <div className="space-y-3">
                        <div className="flex items-center gap-2">
                          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10">
                            <span className="font-bold text-primary">2</span>
                          </div>
                          <h4 className="font-medium">Manual Connection</h4>
                        </div>
                        <p className="text-sm text-muted-foreground ml-10">
                          Already know your Stripe Account ID? (e.g. <code>acct_12345...</code>). Enter it directly below.
                        </p>
                        
                        <form onSubmit={handleManualSubmit} className="ml-10 space-y-3">
                          <div className="space-y-1">
                            <Label htmlFor="manualAccountId" className="sr-only">Account ID</Label>
                            <div className="relative">
                              <Key className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                              <Input 
                                id="manualAccountId"
                                placeholder="acct_..." 
                                value={manualAccountId}
                                onChange={(e) => setManualAccountId(e.target.value)}
                                className="pl-9"
                                required
                              />
                            </div>
                          </div>
                          <Button 
                            type="submit" 
                            variant="secondary" 
                            disabled={isManualLoading || !manualAccountId.startsWith("acct_")}
                            className="w-full sm:w-auto"
                          >
                            {isManualLoading ? "Saving..." : "Save Account ID"}
                          </Button>
                        </form>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            ) : !detailsSubmitted ? (
              <div className="rounded-lg border border-dashed p-4 flex flex-col items-center justify-center text-center space-y-3 border-yellow-200 bg-yellow-50 dark:bg-yellow-950/20">
                <div className="rounded-full bg-yellow-100 p-3 dark:bg-yellow-900/50">
                  <AlertCircle className="h-6 w-6 text-yellow-600 dark:text-yellow-500" />
                </div>
                <div>
                  <h3 className="font-medium text-yellow-800 dark:text-yellow-400">Onboarding Incomplete</h3>
                  <p className="text-sm text-yellow-700/80 dark:text-yellow-500/80 mt-1">
                    Please provide the remaining required details to Stripe to enable payouts.
                  </p>
                </div>
                <Button 
                  onClick={handleConnectStripe} 
                  disabled={isConnectLoading}
                  variant="outline"
                  className="mt-2 border-yellow-300 text-yellow-800 hover:bg-yellow-100 dark:border-yellow-700 dark:text-yellow-400 dark:hover:bg-yellow-900/50"
                >
                  {isConnectLoading ? "Redirecting..." : "Complete Onboarding"}
                </Button>
              </div>
            ) : (
              <div className="rounded-lg border p-4 flex flex-col space-y-4">
                <div className="flex items-center space-x-3">
                  {iconUrl ? (
                    <div className="relative h-10 w-10 overflow-hidden rounded-full border">
                      <Image 
                        src={iconUrl} 
                        alt={accountName || "Stripe Account"} 
                        fill
                        className="object-cover"
                      />
                    </div>
                  ) : (
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800">
                      <User className="h-5 w-5 text-slate-500" />
                    </div>
                  )}
                  <div>
                    <h3 className="font-medium flex items-center gap-1.5">
                      {accountName || "Stripe Account"}
                      <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-500" />
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      Connected and ready for payouts.
                    </p>
                  </div>
                </div>
                <Button 
                  variant="outline" 
                  className="w-full justify-center text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/50"
                  onClick={handleRemoveAccount}
                  disabled={isRemoveLoading}
                >
                  {isRemoveLoading ? "Removing..." : "Remove Account"}
                  {!isRemoveLoading && <Trash2 className="h-4 w-4 ml-2" />}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Request Payout</CardTitle>
            <CardDescription>
              Transfer funds to your connected Stripe account
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handlePayoutRequest} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="amount">Amount (€)</Label>
                <Input
                  id="amount"
                  type="number"
                  step="0.01"
                  min="1"
                  max={balance}
                  placeholder="0.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  disabled={!isConnected || !detailsSubmitted}
                  required
                />
              </div>
              <Button 
                type="submit" 
                disabled={isLoading || balance <= 0 || !isConnected || !detailsSubmitted}
                className="w-full"
              >
                {isLoading ? "Processing..." : "Withdraw Funds"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Payout History</CardTitle>
          <CardDescription>Recent payout requests</CardDescription>
        </CardHeader>
        <CardContent>
          {payouts.length === 0 ? (
            <div className="text-center py-6 text-muted-foreground">
              No payout history found.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Transfer ID</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {payouts.map((payout) => (
                  <TableRow key={payout.id}>
                    <TableCell>
                      {formatDistanceToNow(new Date(payout.created_at), {
                        addSuffix: true,
                      })}
                    </TableCell>
                    <TableCell className="font-medium">
                      €{Number(payout.amount).toFixed(2)}
                    </TableCell>
                    <TableCell>
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          payout.status === "completed"
                            ? "bg-green-100 text-green-800"
                            : payout.status === "failed"
                            ? "bg-red-100 text-red-800"
                            : "bg-yellow-100 text-yellow-800"
                        }`}
                      >
                        {payout.status}
                      </span>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {payout.stripe_transfer_id || "-"}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
