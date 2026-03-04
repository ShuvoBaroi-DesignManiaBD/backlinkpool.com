"use client";

import { useState, useTransition, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, Loader2, Save, Ban, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { updateClient, adjustBalance, updateClientStatus } from "@/app/actions/admin-clients";
import { useRouter } from "next/navigation";

interface ClientDetails {
  id: string;
  name: string;
  email: string;
  company: string;
  phone: string;
  country: string;
  balance: number;
  ordersPlaced: number;
  totalSpent: number;
  date: string;
  status: string;
}

interface AdminClientDetailsClientProps {
  client: ClientDetails;
}

export default function AdminClientDetailsClient({ client: initialClient }: AdminClientDetailsClientProps) {
  const { toast } = useToast();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [client, setClient] = useState(initialClient);

  // Form state for basic info
  const [formData, setFormData] = useState({
    name: client.name,
    company: client.company,
    phone: client.phone,
    country: client.country
  });

  // Update local state when server data changes
  useEffect(() => {
    setClient(initialClient);
    setFormData({
      name: initialClient.name,
      company: initialClient.company,
      phone: initialClient.phone,
      country: initialClient.country
    });
  }, [initialClient]);

  // Balance adjustment state
  const [adjustment, setAdjustment] = useState({
    amount: "",
    type: "add" as "add" | "subtract",
    reason: ""
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const handleSaveChanges = async (e: React.FormEvent) => {
    e.preventDefault();
    
    startTransition(async () => {
      try {
        const result = await updateClient(client.id, formData);
        
        if (result.error) throw new Error(result.error);

        toast({
          title: "Changes Saved",
          description: "Client information has been updated successfully.",
        });
        
        router.refresh();
      } catch (error: any) {
        toast({
          title: "Error",
          description: error.message || "Failed to update client.",
          variant: "destructive",
        });
      }
    });
  };

  const handleAdjustBalance = async () => {
    if (!adjustment.amount || isNaN(Number(adjustment.amount))) {
      toast({ title: "Invalid Amount", description: "Please enter a valid number.", variant: "destructive" });
      return;
    }

    startTransition(async () => {
      try {
        const result = await adjustBalance(client.id, Number(adjustment.amount), adjustment.type, adjustment.reason);
        
        if (result.error) throw new Error(result.error);

        toast({
          title: "Balance Updated",
          description: `Successfully ${adjustment.type === 'add' ? 'added' : 'subtracted'} €${adjustment.amount}.`,
        });

        setAdjustment({ amount: "", type: "add", reason: "" });
        router.refresh();
      } catch (error: any) {
        toast({
          title: "Error",
          description: error.message || "Failed to adjust balance.",
          variant: "destructive",
        });
      }
    });
  };

  const handleStatusChange = async (newStatus: 'active' | 'suspended' | 'blocked') => {
    startTransition(async () => {
      try {
        const result = await updateClientStatus(client.id, newStatus);
        
        if (result.error) throw new Error(result.error);

        toast({
          title: "Status Updated",
          description: `Client is now ${newStatus}.`,
        });
        
        router.refresh();
      } catch (error: any) {
        toast({
          title: "Error",
          description: error.message || "Failed to update status.",
          variant: "destructive",
        });
      }
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'suspended': return 'bg-yellow-100 text-yellow-800';
      case 'blocked': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="flex flex-col space-y-6">
      <div className="mb-4">
        <Button variant="outline" asChild>
          <Link href="/admin/clients">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Clients
          </Link>
        </Button>
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            {client.name}
            <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${getStatusColor(client.status)}`}>
              {client.status}
            </span>
          </h1>
          <p className="text-muted-foreground">Manage client details and account status</p>
        </div>
        <div className="flex gap-2">
          {client.status === 'active' ? (
            <Button variant="destructive" onClick={() => handleStatusChange('suspended')} disabled={isPending}>
              <Ban className="mr-2 h-4 w-4" />
              Suspend Account
            </Button>
          ) : (
            <Button variant="default" className="bg-green-600 hover:bg-green-700" onClick={() => handleStatusChange('active')} disabled={isPending}>
              <CheckCircle className="mr-2 h-4 w-4" />
              Activate Account
            </Button>
          )}
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Client Information</CardTitle>
            <CardDescription>Basic information about the client</CardDescription>
          </CardHeader>
          <CardContent>
            <form id="clientForm" className="space-y-4" onSubmit={handleSaveChanges}>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Client Name</Label>
                  <Input id="name" value={formData.name} onChange={handleInputChange} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="company">Company</Label>
                  <Input id="company" value={formData.company} onChange={handleInputChange} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" value={client.email} readOnly className="bg-muted cursor-not-allowed" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone</Label>
                  <Input id="phone" value={formData.phone} onChange={handleInputChange} />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="country">Country</Label>
                <Input id="country" value={formData.country} onChange={handleInputChange} />
              </div>
            </form>
          </CardContent>
          <CardFooter>
            <Button type="submit" form="clientForm" disabled={isPending}>
              {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
              {isPending ? "Saving..." : "Save Changes"}
            </Button>
          </CardFooter>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Account Information</CardTitle>
              <CardDescription>Client account details</CardDescription>
            </CardHeader>
            <CardContent>
              <dl className="space-y-4">
                <div className="flex justify-between items-center py-2 border-b">
                  <dt className="font-medium">Account Balance:</dt>
                  <dd className="text-xl font-bold text-primary">€{client.balance.toFixed(2)}</dd>
                </div>
                <div className="flex justify-between py-2 border-b">
                  <dt className="font-medium">Total Spent:</dt>
                  <dd>€{client.totalSpent.toFixed(2)}</dd>
                </div>
                <div className="flex justify-between py-2 border-b">
                  <dt className="font-medium">Orders Placed:</dt>
                  <dd>{client.ordersPlaced}</dd>
                </div>
                <div className="flex justify-between py-2">
                  <dt className="font-medium">Registration Date:</dt>
                  <dd>{client.date}</dd>
                </div>
              </dl>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Adjust Balance</CardTitle>
              <CardDescription>Manually add or remove funds</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="amount">Amount (€)</Label>
                  <Input 
                    id="amount" 
                    type="number" 
                    placeholder="0.00" 
                    value={adjustment.amount}
                    onChange={(e) => setAdjustment({...adjustment, amount: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="operation">Operation</Label>
                  <select
                    id="operation"
                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                    value={adjustment.type}
                    onChange={(e: any) => setAdjustment({...adjustment, type: e.target.value})}
                  >
                    <option value="add">Add Funds (Credit)</option>
                    <option value="subtract">Subtract Funds (Debit)</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="reason">Reason</Label>
                  <Input 
                    id="reason" 
                    placeholder="Reason for adjustment (e.g. Refund, Bonus)" 
                    value={adjustment.reason}
                    onChange={(e) => setAdjustment({...adjustment, reason: e.target.value})}
                  />
                </div>
                <Button className="w-full" onClick={handleAdjustBalance} disabled={isPending}>
                  {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                  Confirm Adjustment
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Actions</CardTitle>
              <CardDescription>Quick actions for this client</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button variant="outline" className="w-full justify-start" asChild>
                <Link href={`/admin/orders?client=${client.id}`}>View Client Orders</Link>
              </Button>
              <Button variant="outline" className="w-full justify-start" asChild>
                <a href={`mailto:${client.email}`}>Send Email</a>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
