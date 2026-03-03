"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Loader2 } from "lucide-react";

type Client = {
  id: string;
  full_name: string | null;
  email: string | null;
  company: string | null;
  balance: number;
  orderCount: number;
}

interface AdminClientsClientProps {
  clients: Client[];
}

export default function AdminClientsClient({ clients }: AdminClientsClientProps) {
  return (
    <div className="flex flex-col space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Clients</h1>
          <p className="text-muted-foreground">Manage SEO agencies and clients</p>
        </div>
        <Button asChild>
          <Link href="/admin/clients/new">Add Client</Link>
        </Button>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="rounded-md">
            <div className="grid grid-cols-6 bg-muted p-4 font-medium">
              <div className="col-span-1">Name</div>
              <div className="col-span-1">Company</div>
              <div className="col-span-1">Email</div>
              <div className="col-span-1">Orders</div>
              <div className="col-span-1">Balance</div>
              <div className="col-span-1">Actions</div>
            </div>
            
            {clients.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground">
                No clients found.
              </div>
            ) : (
              <div className="divide-y">
                {clients.map((client) => (
                  <div key={client.id} className="grid grid-cols-6 p-4 items-center">
                    <div className="font-medium">{client.full_name || "N/A"}</div>
                    <div className="text-sm text-muted-foreground">{client.company || "-"}</div>
                    <div className="text-sm truncate pr-2" title={client.email || ""}>{client.email || "-"}</div>
                    <div>
                      {client.orderCount}
                    </div>
                    <div>€{client.balance?.toFixed(2) || "0.00"}</div>
                    <div>
                      <Button variant="outline" size="sm" asChild>
                        <Link href={`/admin/clients/${client.id}`}>Manage</Link>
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
  );
}
