/**
 * Client Dashboard Page Component
 *
 * This is the main dashboard for clients who want to buy backlinks.
 * It provides:
 * - Overview of account status and metrics
 * - Publisher discovery and filtering
 * - Order management
 * - Wallet and payment functionality
 *
 * The dashboard uses a tabbed interface to organize different sections
 * and includes mock data for demonstration purposes.
 *
 * @file app/client/dashboard/page.tsx
 * @author Backlink Market
 */

"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { 
  DollarSign, 
  Link as LinkIcon, 
  Package, 
  Search, 
  Users, 
  TrendingUp, 
  Globe, 
  Plus, 
  ArrowRight,
  CreditCard,
  ExternalLink,
  Layers
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/components/auth-provider";

export default function ClientDashboard() {
  const { user, supabase } = useAuth();
  const [projects, setProjects] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [subscriptionPlan, setSubscriptionPlan] = useState<string>("starter");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      if (!user) return;

      try {
        const [projectsResponse, ordersResponse, profileResponse] = await Promise.all([
          supabase
            .from("projects")
            .select("*")
            .order("created_at", { ascending: false }),
          supabase
            .from("orders")
            .select(`
              id,
              status,
              created_at,
              price,
              content_status,
              domains (
                domain
              )
            `)
            .eq("client_id", user.id)
            .order("created_at", { ascending: false }),
          supabase
             .from("profiles")
             .select("*")
             .eq("id", user.id)
             .single()
        ]);

        if (projectsResponse.data) {
          const mappedProjects = projectsResponse.data.map((p) => ({
            ...p,
            domainAuthority: p.domain_authority || 0,
            initialDomainAuthority: p.domain_authority || 0,
            spamScore: p.spam_score || 0,
            backlinksCount: p.backlinks_count || 0,
          }));
          setProjects(mappedProjects);
        }

        if (ordersResponse.data) {
          const mappedOrders = ordersResponse.data.map((o: any) => ({
            id: o.id,
            publisherName: o.domains?.domain || "Unknown Publisher",
            status: o.status,
            date: new Date(o.created_at).toLocaleDateString(),
            price: o.price,
            contentStatus: o.content_status || "Pending",
          }));
          setOrders(mappedOrders);
        }

        if (profileResponse.data) {
          setSubscriptionPlan(profileResponse.data.subscription_plan || "starter");
        }

      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [user, supabase]);

  // Access control - redirect if not a client
  if (!user || user.role !== "client") {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <p className="text-muted-foreground">You don't have access to this page. Please login as a client.</p>
      </div>
    );
  }

  // Calculate DA improvement percentage
  const calculateImprovement = (current: number, initial: number) => {
    if (initial === 0) return "0.0";
    const improvement = ((current - initial) / initial) * 100;
    return improvement.toFixed(1);
  };

  const PLAN_LIMITS: Record<string, number> = {
    starter: 3,
    professional: 10,
    enterprise: Infinity,
  };
  const projectLimit = PLAN_LIMITS[subscriptionPlan] || 3;
   const projectsUsed = projects.length;
   const isUnlimited = projectLimit === Infinity;
   const usagePercent = isUnlimited ? 0 : (projectsUsed / projectLimit) * 100;
   const isLimitReached = !isUnlimited && projectsUsed >= projectLimit;
 
   return (
     <div className="flex flex-col space-y-8 animate-in fade-in duration-500">
       <div className="flex items-center justify-between">
         <h1 className="text-3xl font-bold tracking-tight">Dashboard Overview</h1>
         {isLimitReached ? (
           <Button disabled>
             <Plus className="mr-2 h-4 w-4" /> Limit Reached
           </Button>
         ) : (
           <Button asChild>
             <Link href="/client/projects/new">
               <Plus className="mr-2 h-4 w-4" /> Add Project
             </Link>
           </Button>
         )}
       </div>
 
       {/* Metrics Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Subscription
            </CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold capitalize">
              {subscriptionPlan}
            </div>
            <div className="mt-2 space-y-2">
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Projects</span>
                <span>{projectsUsed} / {isUnlimited ? '∞' : projectLimit}</span>
              </div>
              {!isUnlimited && <Progress value={usagePercent} className="h-1.5" />}
            </div>
            <Button variant="link" className="px-0 h-auto mt-2 text-xs" asChild>
              <Link href="/client/subscription">Manage Plan</Link>
            </Button>
          </CardContent>
        </Card>
        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Account Balance
            </CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              €{(user as any)?.balance || 500}
            </div>
            <p className="text-xs text-muted-foreground">
              Available for orders
            </p>
          </CardContent>
        </Card>
        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Active Projects
            </CardTitle>
            <Layers className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {projects.length}
            </div>
            <p className="text-xs text-muted-foreground">
              Projects being tracked
            </p>
          </CardContent>
        </Card>
        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Active Orders
            </CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {orders.filter(o => o.status !== 'Published' && o.status !== 'Rejected').length}
            </div>
            <p className="text-xs text-muted-foreground">
              Orders in progress
            </p>
          </CardContent>
        </Card>
        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Published Links
            </CardTitle>
            <LinkIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {orders.filter(o => o.status === 'Published').length}
            </div>
            <p className="text-xs text-muted-foreground">
              Total links published
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Projects Overview Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold tracking-tight">My Projects</h2>
            <p className="text-sm text-muted-foreground">Track your domains' performance</p>
          </div>
          <Button asChild size="sm" variant="outline">
            <Link href="/client/projects">
              View All Projects <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
        
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {projects.slice(0, 3).map((project) => (
            <Card key={project.id} className="overflow-hidden hover:border-primary/50 transition-colors">
              <CardContent className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="font-semibold text-lg">{project.name}</h3>
                    <div className="flex items-center text-sm text-muted-foreground mt-1">
                      <Globe className="h-3.5 w-3.5 mr-1.5" />
                      {project.domain}
                    </div>
                  </div>
                  <div className={`flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                    Number(calculateImprovement(project.domainAuthority, project.initialDomainAuthority)) > 0 
                      ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' 
                      : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                  }`}>
                    <TrendingUp className="h-3 w-3 mr-1" />
                    {calculateImprovement(project.domainAuthority, project.initialDomainAuthority)}%
                  </div>
                </div>
                
                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between text-sm mb-1.5">
                      <span className="text-muted-foreground">Domain Authority</span>
                      <span className="font-medium">{project.domainAuthority}</span>
                    </div>
                    <div className="w-full bg-secondary rounded-full h-2">
                      <div 
                        className="bg-primary h-2 rounded-full transition-all duration-1000" 
                        style={{ width: `${project.domainAuthority}%` }}
                      ></div>
                    </div>
                  </div>
                  
                  <div className="flex justify-between text-sm pt-2 border-t">
                    <div className="text-muted-foreground">Backlinks</div>
                    <div className="font-medium">{project.backlinksCount}</div>
                  </div>
                  <div className="flex justify-between text-sm">
                    <div className="text-muted-foreground">Spam Score</div>
                    <div className="font-medium">{project.spamScore}/10</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
          
          {/* Add Project Card */}
          <Card className={`flex flex-col items-center justify-center p-6 border-dashed transition-colors bg-muted/5 ${isLimitReached ? 'opacity-50 cursor-not-allowed' : 'hover:border-primary/50 cursor-pointer'}`}>
            <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
              <Plus className="h-6 w-6 text-primary" />
            </div>
            <h3 className="font-semibold text-lg mb-2">Add New Project</h3>
            <p className="text-sm text-muted-foreground text-center mb-4">
              {isLimitReached ? "Plan Limit Reached" : "Start tracking a new domain"}
            </p>
            {isLimitReached ? (
              <Button variant="secondary" size="sm" disabled>
                Limit Reached
              </Button>
            ) : (
              <Button asChild variant="secondary" size="sm">
                <Link href="/client/projects/new">
                  Create Project
                </Link>
              </Button>
            )}
          </Card>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        {/* Recent Orders */}
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Recent Orders</CardTitle>
            <CardDescription>
              Latest updates on your backlink purchases
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Publisher</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Price</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={3} className="text-center py-4 text-muted-foreground">
                      Loading orders...
                    </TableCell>
                  </TableRow>
                ) : orders.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={3} className="text-center py-4 text-muted-foreground">
                      No orders found
                    </TableCell>
                  </TableRow>
                ) : (
                  orders.slice(0, 5).map((order) => (
                    <TableRow key={order.id}>
                      <TableCell>
                        <div className="font-medium">{order.publisherName}</div>
                        <div className="text-xs text-muted-foreground">
                          {order.id}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={order.status === "Published" ? "default" : "secondary"}>
                          {order.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right font-medium">
                        €{order.price}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
          <CardFooter>
            <Button asChild variant="ghost" className="w-full" size="sm">
              <Link href="/client/orders">
                View All Orders <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </CardFooter>
        </Card>

        {/* Quick Actions */}
        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>
              Common tasks you might want to do
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-2">
            <Button
              className="w-full justify-start h-auto py-3"
              variant="outline"
              asChild
            >
              <Link href="/client/publishers">
                <Search className="mr-3 h-5 w-5 text-primary" />
                <div className="text-left">
                  <div className="font-medium">Find Publishers</div>
                  <div className="text-xs text-muted-foreground">Browse high-quality sites</div>
                </div>
              </Link>
            </Button>
            <Button
              className="w-full justify-start h-auto py-3"
              variant="outline"
              asChild
            >
              <Link href="/client/wallet/add-funds">
                <CreditCard className="mr-3 h-5 w-5 text-primary" />
                <div className="text-left">
                  <div className="font-medium">Add Funds</div>
                  <div className="text-xs text-muted-foreground">Top up your wallet</div>
                </div>
              </Link>
            </Button>
            <Button
              className="w-full justify-start h-auto py-3"
              variant="outline"
              asChild
            >
              <Link href="/client/orders">
                <Package className="mr-3 h-5 w-5 text-primary" />
                <div className="text-left">
                  <div className="font-medium">Track Orders</div>
                  <div className="text-xs text-muted-foreground">Check order status</div>
                </div>
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
