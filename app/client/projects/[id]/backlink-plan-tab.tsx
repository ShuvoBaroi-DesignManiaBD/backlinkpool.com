"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Loader2, Wand2, DollarSign, Target, TrendingUp, AlertTriangle, Calendar, CheckCircle, Trash2 } from "lucide-react";
import { generateLinkPlan, generateAndAddToCart } from "@/app/actions/backlinks-plan";
import { toast } from "sonner";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ShoppingCart } from "lucide-react";
import { useRouter } from "next/navigation";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { createPaymentIntent } from "@/app/actions/stripe";
import { getPublishers } from "@/app/actions/publishers";
import { loadStripe } from "@stripe/stripe-js";
import { Elements } from "@stripe/react-stripe-js";
import CheckoutForm from "@/app/client/wallet/components/checkout-form";
import { createOrder } from "@/app/actions/orders";

const publishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
const stripePromise = publishableKey ? loadStripe(publishableKey) : null;

interface BacklinkPlanTabProps {
  project: any;
  landingPages: any[];
  avgCompetitorDA?: number;
  avgCompetitorBacklinks?: number;
  avgCompetitorReferringDomains?: number;
  initialPlan?: any;
}

export default function BacklinkPlanTab({
  project,
  landingPages,
  avgCompetitorDA = 0,
  avgCompetitorBacklinks = 0,
  avgCompetitorReferringDomains = 0,
  initialPlan = null
}: BacklinkPlanTabProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("gap-analysis");
  const [budget, setBudget] = useState<string>("500");
  const [months, setMonths] = useState<string>("3");

  // States for Gap Analysis Plan
  const [loadingGap, setLoadingGap] = useState(false);
  const [gapPlan, setGapPlan] = useState<any | null>(initialPlan);
  const [addingToCart, setAddingToCart] = useState<number | null>(null);

  // Order All Flow States
  const [selectedMonths, setSelectedMonths] = useState<number[]>([]);
  const [isOrderAllOpen, setIsOrderAllOpen] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [orderDetails, setOrderDetails] = useState<any[]>([]);
  const [publishers, setPublishers] = useState<any[]>([]);
  const [loadingPublishers, setLoadingPublishers] = useState(false);
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [creatingOrders, setCreatingOrders] = useState(false);
  const [planLandingPages, setPlanLandingPages] = useState<string[]>([]);


  // const supabase = createClient();

  useEffect(() => {
    if (initialPlan) {
      setGapPlan(initialPlan);
      if (initialPlan?.landing_pages && Array.isArray(initialPlan.landing_pages)) {
        setPlanLandingPages(initialPlan.landing_pages || []);
        console.log("initialPlan:", initialPlan);
        // if (landingPages?.length > 0) {
        //   landingPages?.map(async (lp: any) => {
        //     const lp = await getLandingPage(lp);
        //     setPlanLandingPages(prev => [...prev, lp]);
        //   });
        // }
      }
    }
  }, [initialPlan, landingPages]);

  console.log("planLandingPages:", planLandingPages);
  const handleRemoveLandingPage = (id: string) => {
    setPlanLandingPages(prev => prev.filter(pId => pId !== id));
    setGapPlan((prev: any) => ({
      ...prev,
      landing_pages: prev.landing_pages ? prev.landing_pages.filter((pId: string) => pId !== id) : []
    }));
  };

  const handleAddLandingPage = (id: string) => {
    if (!planLandingPages.includes(id)) {
      setPlanLandingPages(prev => [...prev, id]);
      setGapPlan((prev: any) => ({
        ...prev,
        landing_pages: [...(prev.landing_pages || []), id]
      }));
    }
  };

  const handleSelectMonth = (index: number) => {
    setSelectedMonths(prev => {
      if (prev.includes(index)) {
        return prev.filter(i => i !== index);
      } else {
        return [...prev, index];
      }
    });
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked && gapPlan?.monthly_plan) {
      setSelectedMonths(gapPlan.monthly_plan.map((_: any, i: number) => i));
    } else {
      setSelectedMonths([]);
    }
  };

  const handleOpenOrderAll = () => {
    if (selectedMonths.length === 0) {
      toast.error("Please select at least one month to order.");
      return;
    }

    // Initialize order details
    const selected = selectedMonths.map(index => {
      const plan = gapPlan.monthly_plan[index];
      return {
        ...plan,
        originalIndex: index,
        targetUrl: project.domain || "", // Default to project domain
        anchorText: "",
        requirements: "",
        selectedPublisher: null
      };
    });
    setOrderDetails(selected);

    // Sync landing pages if available
    if (gapPlan?.landing_pages) {
      setPlanLandingPages(gapPlan.landing_pages);
    } else {
      setPlanLandingPages([]);
    }

    setCurrentStep(1);
    setIsOrderAllOpen(true);
  };

  const updateOrderDetail = (index: number, field: string, value: any) => {
    const newDetails = [...orderDetails];
    newDetails[index] = { ...newDetails[index], [field]: value };
    setOrderDetails(newDetails);
  };

  const removeOrder = (index: number) => {
    const newDetails = orderDetails.filter((_, i) => i !== index);
    if (newDetails.length === 0) {
      setIsOrderAllOpen(false);
      setSelectedMonths([]);
    } else {
      setOrderDetails(newDetails);
    }
  };

  const handleNextStep = async () => {
    if (currentStep === 1) {
      // Validate details
      const invalid = orderDetails.find(d => !d.targetUrl); // Anchor text might be optional depending on strategy, but usually required. Let's require URL at least.
      if (invalid) {
        toast.error("Please fill in Target URL for all orders.");
        return;
      }
      setCurrentStep(2);
    } else if (currentStep === 2) {
      // Move to Payment
      // Calculate total and init payment
      const total = orderDetails.reduce((sum, item) => sum + (item.cost || 0), 0);
      try {
        const res = await createPaymentIntent(total);
        if (res.error) throw new Error(res.error);
        setClientSecret(res.clientSecret);
        setCurrentStep(3);
      } catch (err: any) {
        toast.error(err.message);
      }
    }
  };

  const onPaymentSuccess = () => {
    setCurrentStep(4);
    loadPublishers();
  };

  const loadPublishers = async () => {
    setLoadingPublishers(true);
    try {
      const pubs = await getPublishers({ fetchAllFromDB: true, topN: 100 });
      setPublishers(pubs);
    } catch (e) {
      console.error(e);
      toast.error("Failed to load publishers");
    } finally {
      setLoadingPublishers(false);
    }
  };

  const handleFinalizeOrders = async () => {
    setCreatingOrders(true);
    try {
      for (const item of orderDetails) {
        const payload = {
          projectId: project.id,
          price: item.cost,
          targetUrl: item.targetUrl,
          anchorText: item.anchorText || "N/A",
          type: "article-posting",
          contentType: "client-provided",
          requirements: item.requirements,
          domain: item.selectedPublisher?.domain,
          backlinksCount: item.links_count,
          guestPostsCount: item.guest_posts_count
        };
        const res = await createOrder(payload);
        if (res.error) throw new Error(res.error);
      }
      toast.success("All orders created successfully!");
      setIsOrderAllOpen(false);
      setSelectedMonths([]);
      router.refresh();
    } catch (e: any) {
      toast.error(`Error creating orders: ${e.message}`);
    } finally {
      setCreatingOrders(false);
    }
  };

  const handleGenerateGapAnalysis = async () => {
    setLoadingGap(true);
    try {
      const formData = new FormData();
      formData.append("project_id", project.id);
      formData.append("domain", project.domain);
      formData.append("budget", budget);
      formData.append("months", months);

      // Add competitor stats
      formData.append('DA', project.domain_authority || 0);
      formData.append("backlinks", project.backlinksCount || 0);
      formData.append("competitors_average_backlinks", avgCompetitorBacklinks.toString());
      formData.append("competitors_average_DA", avgCompetitorDA.toString());
      formData.append("competitors_average_referring_domains", avgCompetitorReferringDomains.toString());

      const result = await generateLinkPlan(formData);

      if (result.error) {
        toast.error(result.error);
      } else {
        setGapPlan(result.plan);
        toast.success("Gap analysis plan generated!");
      }
    } catch (error) {
      console.error(error);
      toast.error("Failed to generate gap analysis");
    } finally {
      setLoadingGap(false);
    }
  };

  const handleConfirmOrder = async (monthData: any, index: number) => {
    setAddingToCart(index);
    try {
      const params = new URLSearchParams();
      params.set("domain", `${project.domain} - Month ${monthData.month}`);
      if (gapPlan?.id) {
        params.set("plan", gapPlan.id);
      }
      // params.set("price", monthData.cost.toString());
      if (monthData.month) params.set("month", monthData.month.toString());
      params.set("type", "article-posting");
      params.set("projectId", project.id);

      router.push(`/client/orders/create?${params.toString()}`);
    } catch (error) {
      console.error(error);
      toast.error("Failed to navigate to order page");
      setAddingToCart(null);
    }
  };

  console.log("Landing pages",landingPages,planLandingPages);
  console.log("initialPlan:", initialPlan, landingPages);
  
  return (
    <div className="space-y-6">

      {/* Tab 1: Competitor Gap Analysis */}
      <div className="space-y-6">
        {/* <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-primary" />
                Competitor Gap Analysis
              </CardTitle>
              <CardDescription>
                Compare your domain against competitors to identify link building opportunities and set targets.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col md:flex-row gap-4 items-end">
                <div className="space-y-2 flex-1">
                  <Label htmlFor="budget">Total Budget ($)</Label>
                  <div className="relative">
                    <DollarSign className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="budget"
                      type="number"
                      value={budget}
                      onChange={(e) => setBudget(e.target.value)}
                      className="pl-9"
                    />
                  </div>
                </div>
                <div className="space-y-2 flex-1">
                  <Label htmlFor="months">Duration (Months)</Label>
                  <Select value={months} onValueChange={setMonths}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select duration" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">1 Month</SelectItem>
                      <SelectItem value="3">3 Months</SelectItem>
                      <SelectItem value="6">6 Months</SelectItem>
                      <SelectItem value="12">12 Months</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Button onClick={handleGenerateGapAnalysis} disabled={loadingGap} className="w-full md:w-auto">
                  {loadingGap ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    "Run Gap Analysis"
                  )}
                </Button>
              </div>
            </CardContent>
          </Card> */}

        {gapPlan && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Summary Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card>
                <CardContent className="pt-6">
                  <div className="text-sm font-medium text-muted-foreground">Total Links Possible</div>
                  <div className="text-2xl font-bold">{gapPlan.overview?.total_links_possible || 0}</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <div className="text-sm font-medium text-muted-foreground">Total Cost</div>
                  <div className="text-2xl font-bold">${gapPlan.overview?.total_cost || 0}</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <div className="text-sm font-medium text-muted-foreground">Domain Gap</div>
                  <div className="text-2xl font-bold text-amber-600">{gapPlan.overview?.domain_gap || 0}</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <div className="text-sm font-medium text-muted-foreground">Strategy</div>
                  <div className="text-sm text-muted-foreground mt-1 line-clamp-3" title={gapPlan.overview?.strategy_summary}>
                    {gapPlan.overview?.strategy_summary || "N/A"}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Monthly Plan */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Monthly Schedule</CardTitle>
                <Button onClick={handleOpenOrderAll} disabled={selectedMonths.length === 0}>
                  Order All ({selectedMonths.length})
                </Button>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[50px]">
                        <Checkbox
                          checked={gapPlan.monthly_plan && selectedMonths.length === gapPlan.monthly_plan.length}
                          onCheckedChange={handleSelectAll}
                        />
                      </TableHead>
                      <TableHead>Month</TableHead>
                      <TableHead>Links</TableHead>
                      <TableHead>Guest posts</TableHead>
                      <TableHead>Cost</TableHead>
                      <TableHead>Strategy</TableHead>
                      <TableHead>Expected Outcome</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {gapPlan.monthly_plan?.map((m: any, i: number) => (
                      <TableRow key={i}>
                        <TableCell>
                          <Checkbox
                            checked={selectedMonths.includes(i)}
                            onCheckedChange={() => handleSelectMonth(i)}
                          />
                        </TableCell>
                        <TableCell className="font-bold">Month {m.month}</TableCell>
                        <TableCell>{m.links_count}</TableCell>
                        <TableCell>{m.guest_posts_count}</TableCell>
                        <TableCell>${m.cost}</TableCell>
                        <TableCell>{m.focus_strategy}</TableCell>
                        <TableCell className="text-muted-foreground text-sm">{m.expected_outcome}</TableCell>
                        <TableCell className="text-right">
                          <Button
                            size="sm"
                            onClick={() => handleConfirmOrder(m, i)}
                            disabled={addingToCart === i}
                            className="gap-2"
                          >
                            {addingToCart === i ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <ShoppingCart className="h-4 w-4" />
                            )}
                            {addingToCart === i ? "Processing..." : "Order now"}
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            {/* Strategic Advice */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Key Recommendations</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {gapPlan.key_recommendations?.map((item: string, i: number) => (
                    <li key={i} className="flex items-start gap-2 text-sm">
                      <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>
        )}
      </div>

      {/* Tab 2: Orders to confirm */}
      {/* <TabsContent value="orders-confirm" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Confirm Orders</CardTitle>
              <CardDescription>
                Review the generated plan and confirm orders for each month. This will generate specific link building tasks and add them to your cart.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {gapPlan ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Month</TableHead>
                      <TableHead>Items</TableHead>
                      <TableHead>Guest posts</TableHead>
                      <TableHead>Estimated Cost</TableHead>
                      <TableHead>Strategy</TableHead>
                      <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {gapPlan.monthly_plan?.map((m: any, i: number) => (
                      <TableRow key={i}>
                        <TableCell className="font-bold">Month {m.month}</TableCell>
                        <TableCell>{m.links_count} Links</TableCell>
                        <TableCell>{m.guest_posts_count || 0} Guest posts</TableCell>
                        <TableCell>${m.cost}</TableCell>
                        <TableCell className="max-w-[200px] truncate" title={m.focus_strategy}>{m.focus_strategy}</TableCell>
                        <TableCell className="text-right">
                          <Button
                            size="sm"
                            onClick={() => handleConfirmOrder(m, i)}
                            disabled={addingToCart === i}
                            className="gap-2"
                          >
                            {addingToCart === i ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <ShoppingCart className="h-4 w-4" />
                            )}
                            {addingToCart === i ? "Adding..." : "Add to Cart"}
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  No plan generated yet. Please run the Competitor Gap Analysis first.
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent> */}

      <Dialog open={isOrderAllOpen} onOpenChange={setIsOrderAllOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            {/* Steps Indicator */}
            <div className="flex justify-between items-center mb-6 px-4">
              {["Order Details", "Landing Pages", "Payment", "Publisher"].map((step, index) => {
                const stepNum = index + 1;
                const isActive = currentStep === stepNum;
                const isCompleted = currentStep > stepNum;

                return (
                  <div key={index} className="flex flex-col items-center relative z-10">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors duration-200 
                        ${isActive ? "bg-primary/70 text-primary-foreground ring-2 ring-primary ring-offset-2" :
                          isCompleted ? "bg-green-700 text-primary-foreground" : "bg-muted text-muted-foreground border border-input"}`}
                    >
                      {isCompleted ? <CheckCircle className="h-4 w-4" /> : stepNum}
                    </div>
                    <span className={`text-xs mt-2 font-medium ${isActive ? "text-foreground" : "text-muted-foreground"}`}>
                      {step}
                    </span>
                    {/* Connector Line */}
                    {index < 3 && (
                      <div className="absolute top-4 left-full w-[calc(100vw/6)] h-[2px] -translate-y-1/2 -z-10 bg-muted" />
                    )}
                  </div>
                );
              })}
            </div>

            <DialogTitle>
              {currentStep === 1 && "Step 1: Order Details"}
              {currentStep === 2 && "Step 2: Selected Landing Pages"}
              {currentStep === 3 && "Step 3: Payment"}
              {currentStep === 4 && "Step 4: Choose Publisher"}
            </DialogTitle>
            <DialogDescription>
              {currentStep === 1 && "Review and edit your selected orders."}
              {currentStep === 2 && "Review the landing pages selected for this plan."}
              {currentStep === 3 && "Complete your payment securely."}
              {currentStep === 4 && "Select publishers for your orders."}
            </DialogDescription>
          </DialogHeader>

          <div className="py-4">
            {/* Step 1: Order Details */}
            {currentStep === 1 && (
              <div className="space-y-4">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Month</TableHead>
                      <TableHead>Links</TableHead>
                      <TableHead>Guest Posts</TableHead>
                      <TableHead>Cost</TableHead>
                      <TableHead>Target URL</TableHead>
                      <TableHead>Anchor Text</TableHead>
                      <TableHead></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {orderDetails.map((item, i) => (
                      <TableRow key={i}>
                        <TableCell>Month {item.month}</TableCell>
                        <TableCell>{item.links_count}</TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            value={item.guest_posts_count || 0}
                            onChange={(e) => updateOrderDetail(i, 'guest_posts_count', parseInt(e.target.value) || 0)}
                            className="w-16"
                          />
                        </TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            value={item.cost}
                            onChange={(e) => updateOrderDetail(i, 'cost', parseFloat(e.target.value))}
                            className="w-20"
                          />
                        </TableCell>
                        <TableCell>
                          <Input
                            placeholder="https://..."
                            value={item.targetUrl}
                            onChange={(e) => updateOrderDetail(i, 'targetUrl', e.target.value)}
                          />
                        </TableCell>
                        <TableCell>
                          <Input
                            placeholder="Keywords..."
                            value={item.anchorText}
                            onChange={(e) => updateOrderDetail(i, 'anchorText', e.target.value)}
                          />
                        </TableCell>
                        <TableCell>
                          <Button variant="ghost" size="icon" onClick={() => removeOrder(i)}>
                            <Trash2 className="h-4 w-4 text-red-500" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                <div className="flex justify-end pt-4">
                  <div className="text-xl font-bold">
                    Total: ${orderDetails.reduce((sum, item) => sum + (item.cost || 0), 0).toFixed(2)}
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Landing Pages */}
            {currentStep === 2 && (
              <div className="space-y-4">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Page URL</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {planLandingPages?.length > 0 ? landingPages?.filter(p => planLandingPages.includes(p.id)).map(p => (
                      <TableRow key={p.id}>
                        <TableCell className="font-medium truncate max-w-[300px]" title={p.url}>
                          {p.url}
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary">Selected</Badge>
                        </TableCell>
                        <TableCell>
                          <Button variant="ghost" size="icon" onClick={() => handleRemoveLandingPage(page.id)}>
                            <Trash2 className="h-4 w-4 text-red-500" />
                          </Button>
                        </TableCell>
                      </TableRow>)):(<TableRow>
                      <TableCell colSpan={3} className="text-center text-muted-foreground py-8">
                        No specific landing pages were selected for this plan.
                      </TableCell>
                    </TableRow>
                  )}
                  </TableBody>
                </Table>

                {/* Add Landing Page Section */}
                <div className="flex items-center gap-2 pt-4 border-t">
                  <Select onValueChange={(val) => handleAddLandingPage(val)}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Add existing landing page..." />
                    </SelectTrigger>
                    <SelectContent>
                      {landingPages?.filter(p => !planLandingPages.includes(p.id)).map((p) => (
                          <SelectItem key={p.id} value={p.id}>
                            {p.url} ({p.name || "Untitled"})
                          </SelectItem>
                        ))}
                      {landingPages?.filter(p => !planLandingPages.includes(p.id)).length === 0 && (
                        <div className="p-2 text-sm text-muted-foreground text-center">No more pages to add</div>
                      )}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}

            {/* Step 3: Payment */}
            {currentStep === 3 && clientSecret && stripePromise && (
              <div className="space-y-4">
                <Elements
                  stripe={stripePromise}
                  options={{
                    clientSecret,
                    appearance: { theme: "stripe" },
                  }}
                >
                  <CheckoutForm
                    amount={orderDetails.reduce((sum, item) => sum + (item.cost || 0), 0)}
                    onSuccess={onPaymentSuccess}
                  />
                </Elements>
              </div>
            )}

            {/* Step 4: Publisher */}
            {currentStep === 4 && (
              <div className="space-y-6">
                {loadingPublishers ? (
                  <div className="flex justify-center py-8">
                    <Loader2 className="h-8 w-8 animate-spin" />
                  </div>
                ) : (
                  <>
                    <div className="flex items-end gap-4 border-b pb-4">
                      <div className="flex-1 space-y-2">
                        <Label>Select Publisher for All</Label>
                        <Select onValueChange={(val) => {
                          const pub = publishers.find(p => p.domain === val);
                          const newDetails = orderDetails.map(d => ({ ...d, selectedPublisher: pub }));
                          setOrderDetails(newDetails);
                        }}>
                          <SelectTrigger>
                            <SelectValue placeholder="Choose for all..." />
                          </SelectTrigger>
                          <SelectContent>
                            {publishers.map((p, idx) => (
                              <SelectItem key={idx} value={p.domain}>
                                {p.domain}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="space-y-6">
                      {orderDetails.map((item, i) => (
                        <Card key={i}>
                          <CardHeader className="py-3">
                            <CardTitle className="text-base">Month {item.month} - Select Publisher</CardTitle>
                          </CardHeader>
                          <CardContent className="py-3">
                            <div className="space-y-2">
                              <Label>Select Publisher (Domain)</Label>
                              <Select
                                value={item.selectedPublisher?.domain || ""}
                                onValueChange={(val) => {
                                  const pub = publishers.find(p => p.domain === val);
                                  updateOrderDetail(i, 'selectedPublisher', pub);
                                }}
                              >
                                <SelectTrigger>
                                  <SelectValue placeholder="Choose a publisher..." />
                                </SelectTrigger>
                                <SelectContent>
                                  {publishers.map((p, idx) => (
                                    <SelectItem key={idx} value={p.domain}>
                                      {p.domain} (DA: {p.rank || 'N/A'}, Spam: {p.spam_score || 'N/A'})
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              {item.selectedPublisher && (
                                <div className="text-xs text-muted-foreground mt-1">
                                  Selected: {item.selectedPublisher.domain}
                                </div>
                              )}
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </>
                )}
              </div>
            )}
          </div>

          <DialogFooter>
            {currentStep === 1 && (
              <Button onClick={handleNextStep}>Next: Landing Pages</Button>
            )}
            {currentStep === 2 && (
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setCurrentStep(1)}>Back</Button>
                <Button onClick={handleNextStep}>Next: Payment</Button>
              </div>
            )}
            {currentStep === 3 && (
              <Button variant="outline" onClick={() => setCurrentStep(2)}>Back</Button>
            )}
            {currentStep === 4 && (
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setCurrentStep(3)}>Back</Button>
                <Button onClick={handleFinalizeOrders} disabled={creatingOrders}>
                  {creatingOrders && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Confirm Orders
                </Button>
              </div>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>

  );
}
