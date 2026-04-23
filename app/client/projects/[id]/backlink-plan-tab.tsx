"use client";

import React, { useState, useEffect } from "react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import {
  Loader2,
  Wand2,
  DollarSign,
  Target,
  TrendingUp,
  AlertTriangle,
  Calendar,
  CheckCircle,
  Trash2,
  Info,
  PenTool,
  Eye,
  Maximize2,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import {
  generateLinkPlan,
  generateAndAddToCart,
} from "@/app/actions/backlinks-plan";
import { toast } from "sonner";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { ShoppingCart } from "lucide-react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/auth-provider";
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
import { loadStripe } from "@stripe/stripe-js";
import { Elements } from "@stripe/react-stripe-js";
import CheckoutForm from "@/app/client/wallet/components/checkout-form";
import { createOrder, saveOrderContentDetails } from "@/app/actions/orders";
import { generateAIContent } from "@/app/actions/ai";
import OrderDetailsClient from "@/app/client/orders/[id]/order-details-client";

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
  initialPlan = null,
}: BacklinkPlanTabProps) {
  const router = useRouter();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("gap-analysis");
  const [budget, setBudget] = useState<string>("500");
  const [months, setMonths] = useState<string>("3");

  // States for Gap Analysis Plan
  const [loadingGap, setLoadingGap] = useState(false);
  const [gapPlan, setGapPlan] = useState<any | null>(initialPlan);
  const [addingToCart, setAddingToCart] = useState<number | null>(null);

  // Order All Flow States
  const [selectedMonths, setSelectedMonths] = useState<number[]>([]);
  const [expandedRows, setExpandedRows] = useState<number[]>([]);
  const [isOrderAllOpen, setIsOrderAllOpen] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [orderDetails, setOrderDetails] = useState<any[]>([]);
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [creatingOrders, setCreatingOrders] = useState(false);
  const [isSavingContent, setIsSavingContent] = useState(false);
  const [planLandingPages, setPlanLandingPages] = useState<string[]>([]);

  // const supabase = createClient();

  useEffect(() => {
    if (initialPlan) {
      setGapPlan(initialPlan);
      if (
        initialPlan?.landing_pages &&
        Array.isArray(initialPlan.landing_pages)
      ) {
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
    setPlanLandingPages((prev) => prev.filter((pId) => pId !== id));
    setGapPlan((prev: any) => ({
      ...prev,
      landing_pages: prev.landing_pages
        ? prev.landing_pages.filter((pId: string) => pId !== id)
        : [],
    }));
  };

  const handleAddLandingPage = (id: string) => {
    if (!planLandingPages.includes(id)) {
      setPlanLandingPages((prev) => [...prev, id]);
      setGapPlan((prev: any) => ({
        ...prev,
        landing_pages: [...(prev.landing_pages || []), id],
      }));
    }
  };

  const handleSelectMonth = (index: number) => {
    setSelectedMonths((prev) => {
      if (prev.includes(index)) {
        return prev.filter((i) => i !== index);
      } else {
        return [...prev, index];
      }
    });
  };

  const toggleExpandRow = (index: number) => {
    setExpandedRows((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index],
    );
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
    const selected = selectedMonths.map((index) => {
      const plan = gapPlan.monthly_plan[index];
      return {
        ...plan,
        originalIndex: index,
        targetUrl: project.domain || "", // Default to project domain
        anchorText: "",
        requirements: "",
        selectedPublisher: null,
        contentType: "client-provided",
        content: "",
        aiPrompt: "",
        aiTitle: "",
        aiKeywords: "",
        isGenerating: false,
        isPreviewMode: false,
        isFullScreenPreview: false,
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
      const invalid = orderDetails.find((d) => !d.targetUrl); // Anchor text might be optional depending on strategy, but usually required. Let's require URL at least.
      if (invalid) {
        toast.error("Please fill in Target URL for all orders.");
        return;
      }

      // Calculate total and init payment
      const total = orderDetails.reduce(
        (sum, item) => sum + (item.cost || 0),
        0,
      );
      try {
        const res = await createPaymentIntent(total);
        if (res.error) throw new Error(res.error);
        setClientSecret(res.clientSecret);
        setCurrentStep(2);
      } catch (err: any) {
        toast.error(err.message);
      }
    }
  };

  const onPaymentSuccess = async () => {
    await handleFinalizeOrders();
  };

  const handleGenerateContent = async (index: number) => {
    const item = orderDetails[index];
    if (!item.aiPrompt) {
      toast.error("Please enter a prompt");
      return;
    }

    updateOrderDetail(index, "isGenerating", true);
    try {
      const data = await generateAIContent(item.aiPrompt);

      if (data.error) {
        toast.error(data.error);
      } else {
        const newDetails = [...orderDetails];
        newDetails[index] = {
          ...newDetails[index],
          aiTitle: data.title,
          aiKeywords: data.keywords,
          content: data.content,
          contentType: "ai-generated",
          isGenerating: false,
        };
        setOrderDetails(newDetails);
        toast.success("Content generated successfully!");
      }
    } catch (error) {
      console.error("Error generating content:", error);
      toast.error("Failed to generate content");
      updateOrderDetail(index, "isGenerating", false);
    }
  };

  const handleSaveAllContent = async () => {
    setIsSavingContent(true);
    try {
      for (const item of orderDetails) {
        if (!item.id) continue;

        const res = await saveOrderContentDetails(item.id, {
          content: item.content,
          contentType: item.contentType,
          aiPrompt: item.aiPrompt,
          aiTitle: item.aiTitle,
          aiKeywords: item.aiKeywords,
        });
        if (res?.error) throw new Error(res.error);
      }
      toast.success("Content saved successfully!");
      setIsOrderAllOpen(false);
      setSelectedMonths([]);
      router.refresh();
    } catch (e: any) {
      toast.error(`Error saving content: ${e.message}`);
    } finally {
      setIsSavingContent(false);
    }
  };

  const handleFinalizeOrders = async () => {
    setCreatingOrders(true);
    try {
      const createdOrders = [];
      for (const item of orderDetails) {
        const payload = {
          projectId: project.id,
          price: item.cost,
          targetUrl: item.targetUrl,
          anchorText: item.anchorText || "N/A",
          type: "article-posting",
          contentType: "client-provided",
          requirements: item.requirements,
          domain: undefined, // Publisher selection removed
          backlinksCount: item.links_count,
          guestPostsCount: item.guest_posts_count,
        };
        const res = await createOrder(payload);
        if (res.error) throw new Error(res.error);

        // We need the order details to pass to OrderDetailsClient
        // Since createOrder just returns { success: true, orderId: orderData.id }
        // We push a mock/basic object or fetch it from DB.
        createdOrders.push({
          id: res.orderId,
          publisherName: "Unknown Publisher",
          status: "Processing",
          date: new Date()
            .toLocaleDateString("en-GB", {
              day: "2-digit",
              month: "2-digit",
              year: "numeric",
            })
            .replace(/\//g, "-"),
          price: item.cost,
          contentStatus: "Pending",
          contentType: "client-provided",
          targetKeyword: "N/A",
          targetUrl: item.targetUrl,
          anchorText: item.anchorText || "N/A",
          contentReview: false,
          writerType: "human",
          writerCost: 0,
          content: "",
          publishedUrl: null,
          month: item.month,
        });
      }
      toast.success("All orders created successfully!");
      setOrderDetails(createdOrders); // Overwrite orderDetails with the created orders
      setCurrentStep(3); // Go to Content step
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
      formData.append("DA", project.domain_authority || 0);
      formData.append("backlinks", project.backlinksCount || 0);
      formData.append(
        "competitors_average_backlinks",
        avgCompetitorBacklinks.toString(),
      );
      formData.append("competitors_average_DA", avgCompetitorDA.toString());
      formData.append(
        "competitors_average_referring_domains",
        avgCompetitorReferringDomains.toString(),
      );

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
      let totalPostsCount = 0;
      let calculatedPrice = 0;
      if (gapPlan?.publishers) {
        const pubs = Array.isArray(gapPlan.publishers)
          ? gapPlan.publishers
          : [gapPlan.publishers];
        pubs.forEach((pub: any) => {
          const posts = pub.selected_package?.guest_posts
            ? parseInt(pub.selected_package.guest_posts)
            : 1;
          totalPostsCount += posts;

          const pubPrice =
            pub.post_price || pub.price || pub.selected_package?.price || 0;
          calculatedPrice +=
            parseFloat(pubPrice.toString().replace(/[^0-9.]/g, "")) || 0;
        });
      }

      if (totalPostsCount === 0) {
        totalPostsCount = monthData.guest_posts_count || 1;
      }

      const params = new URLSearchParams();
      params.set("domain", `${project.domain}`);
      if (gapPlan?.id && monthData.month) {
        params.set("plan", gapPlan.id);
        params.set("projectId", project.id);
        params.set("month", monthData.month.toString());
        params.set("delivery_time", "30days");
        params.set("order_type", "plan");
      } else {
        params.set("type", "article-posting");
        params.set("projectId", project.id);
        params.set("posts", totalPostsCount.toString());
        if (calculatedPrice > 0) {
          params.set("price", calculatedPrice.toString());
        }
      }

      params.set("post_type", "article-posting");

      router.push(`/client/orders/create?${params.toString()}`);
    } catch (error) {
      console.error(error);
      toast.error("Failed to navigate to order page");
      setAddingToCart(null);
    }
  };

  console.log("Landing pages", landingPages, planLandingPages);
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
                  <div className="text-sm font-medium text-muted-foreground">
                    Total Links Possible
                  </div>
                  <div className="text-2xl font-bold">
                    {gapPlan.overview?.total_links_possible || 0}
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <div className="text-sm font-medium text-muted-foreground">
                    Total Cost
                  </div>
                  <div className="text-2xl font-bold">
                    ${gapPlan.overview?.total_cost || 0}
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <div className="text-sm font-medium text-muted-foreground">
                    Domain Gap
                  </div>
                  <div className="text-2xl font-bold text-amber-600">
                    {gapPlan.overview?.domain_gap || 0}
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <div className="text-sm font-medium text-muted-foreground">
                    Strategy
                  </div>
                  <div
                    className="text-sm text-muted-foreground mt-1 line-clamp-3"
                    title={gapPlan.overview?.strategy_summary}
                  >
                    {gapPlan.overview?.strategy_summary || "N/A"}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Monthly Plan */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Monthly Schedule</CardTitle>
                <Button
                  onClick={handleOpenOrderAll}
                  disabled={selectedMonths.length === 0}
                >
                  Order All ({selectedMonths.length})
                </Button>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[50px]">
                        <Checkbox
                          checked={
                            gapPlan.monthly_plan &&
                            selectedMonths.length ===
                              gapPlan.monthly_plan.length
                          }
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
                      <React.Fragment key={i}>
                        <TableRow
                          className="cursor-pointer hover:bg-muted/50"
                          onClick={() => toggleExpandRow(i)}
                        >
                          <TableCell onClick={(e) => e.stopPropagation()}>
                            <Checkbox
                              checked={selectedMonths.includes(i)}
                              onCheckedChange={() => handleSelectMonth(i)}
                            />
                          </TableCell>
                          <TableCell>
                            <div className="font-bold flex items-center gap-2">
                              <Button
                                variant="ghost"
                                size="sm"
                                className="p-0 h-6 w-6"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleExpandRow(i);
                                }}
                              >
                                {expandedRows.includes(i) ? (
                                  <ChevronUp className="h-4 w-4" />
                                ) : (
                                  <ChevronDown className="h-4 w-4" />
                                )}
                              </Button>
                              Month {m.month}
                            </div>
                          </TableCell>
                          <TableCell>{m.links_count}</TableCell>
                          <TableCell>{m.guest_posts_count}</TableCell>
                          <TableCell>${m.cost}</TableCell>
                          <TableCell>{m.focus_strategy}</TableCell>
                          <TableCell className="text-muted-foreground text-sm">
                            {m.expected_outcome}
                          </TableCell>
                          <TableCell
                            className="text-right"
                            onClick={(e) => e.stopPropagation()}
                          >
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
                              {addingToCart === i
                                ? "Processing..."
                                : "Order now"}
                            </Button>
                          </TableCell>
                        </TableRow>
                        {expandedRows.includes(i) && (
                          <TableRow>
                            <TableCell colSpan={8} className="p-0 border-b-0">
                              <div className="bg-muted/20 p-4 space-y-4">
                                {/* Publisher Info from Plan */}
                                {gapPlan.publishers && (
                                  <div>
                                    <h4 className="font-semibold text-sm mb-3">
                                      Selected Publishers
                                    </h4>
                                    <div className="border rounded-md bg-background overflow-hidden">
                                      <Table size="sm">
                                        <TableHeader>
                                          <TableRow className="bg-muted/50">
                                            <TableHead>Domain</TableHead>
                                            <TableHead>
                                              Metrics (DA / ETV / SS)
                                            </TableHead>
                                            <TableHead>Package</TableHead>
                                            <TableHead className="text-right">
                                              Price
                                            </TableHead>
                                          </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                          {(Array.isArray(gapPlan.publishers)
                                            ? gapPlan.publishers
                                            : [gapPlan.publishers]
                                          ).map((pub: any, pubIdx: number) => (
                                            <TableRow key={pubIdx}>
                                              <TableCell className="font-medium text-blue-600">
                                                <a
                                                  href={`https://${pub.domain || pub.profile_url || ""}`}
                                                  target="_blank"
                                                  rel="noopener noreferrer"
                                                  className="hover:underline"
                                                >
                                                  {pub.domain ||
                                                    pub.profile_url ||
                                                    pub.seller_name ||
                                                    pub.name ||
                                                    "Unknown"}
                                                </a>
                                              </TableCell>
                                              <TableCell>
                                                <span className="text-xs">
                                                  DA:{" "}
                                                  <span className="font-medium">
                                                    {pub.rank ||
                                                      pub.domainAuthority ||
                                                      0}
                                                  </span>{" "}
                                                  | ETV:{" "}
                                                  <span className="font-medium">
                                                    {pub.organic_etv ||
                                                      pub.organicEtv ||
                                                      0}
                                                  </span>{" "}
                                                  | SS:{" "}
                                                  <span className="font-medium">
                                                    {pub.spam_score ||
                                                      pub.spamScore ||
                                                      0}
                                                  </span>
                                                </span>
                                              </TableCell>
                                              <TableCell>
                                                {pub.selected_package ? (
                                                  <div className="flex flex-col gap-1">
                                                    <span className="font-medium">
                                                      {pub.selected_package
                                                        .tier_name ||
                                                        pub.selected_package
                                                          .name}
                                                    </span>
                                                    {pub.selected_package
                                                      .guest_posts && (
                                                      <span className="text-xs text-muted-foreground">
                                                        {
                                                          pub.selected_package
                                                            .guest_posts
                                                        }{" "}
                                                        Posts Included
                                                      </span>
                                                    )}
                                                  </div>
                                                ) : (
                                                  <span className="text-muted-foreground">
                                                    Standard Guest Post
                                                  </span>
                                                )}
                                              </TableCell>
                                              <TableCell className="text-right">
                                                $
                                                {pub.post_price ||
                                                  pub.selected_package?.price ||
                                                  0}
                                              </TableCell>
                                            </TableRow>
                                          ))}
                                        </TableBody>
                                      </Table>
                                    </div>
                                  </div>
                                )}

                                {/* Recommended Domains if available */}
                                {m.landing_allocations &&
                                  m.landing_allocations.length > 0 &&
                                  m.landing_allocations.some(
                                    (la: any) => la.recommended?.length > 0,
                                  ) && (
                                    <div>
                                      <h4 className="font-semibold text-sm mb-3">
                                        AI Recommended Domains
                                      </h4>
                                      <div className="space-y-4">
                                        {m.landing_allocations.map(
                                          (la: any, laIdx: number) => {
                                            if (
                                              !la.recommended ||
                                              la.recommended.length === 0
                                            )
                                              return null;
                                            return (
                                              <div
                                                key={laIdx}
                                                className="space-y-2"
                                              >
                                                <div className="text-xs font-medium text-muted-foreground">
                                                  Target:{" "}
                                                  <span className="text-foreground">
                                                    {la.landing_url}
                                                  </span>
                                                </div>
                                                <div className="border rounded-md bg-background overflow-hidden">
                                                  <Table size="sm">
                                                    <TableHeader>
                                                      <TableRow className="bg-muted/50">
                                                        <TableHead>
                                                          Domain
                                                        </TableHead>
                                                        <TableHead>
                                                          DA
                                                        </TableHead>
                                                        <TableHead>
                                                          Expected Price
                                                        </TableHead>
                                                      </TableRow>
                                                    </TableHeader>
                                                    <TableBody>
                                                      {la.recommended.map(
                                                        (
                                                          rec: any,
                                                          recIdx: number,
                                                        ) => (
                                                          <TableRow
                                                            key={recIdx}
                                                          >
                                                            <TableCell className="font-medium text-blue-600">
                                                              <a
                                                                href={
                                                                  rec.url_from ||
                                                                  `https://${rec.domain_from}`
                                                                }
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                className="hover:underline"
                                                              >
                                                                {rec.domain_from ||
                                                                  "Unknown"}
                                                              </a>
                                                            </TableCell>
                                                            <TableCell>
                                                              {rec.domain_from_rank ||
                                                                "N/A"}
                                                            </TableCell>
                                                            <TableCell>
                                                              ${rec.price || 0}
                                                            </TableCell>
                                                          </TableRow>
                                                        ),
                                                      )}
                                                    </TableBody>
                                                  </Table>
                                                </div>
                                              </div>
                                            );
                                          },
                                        )}
                                      </div>
                                    </div>
                                  )}
                              </div>
                            </TableCell>
                          </TableRow>
                        )}
                      </React.Fragment>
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
                  {gapPlan.key_recommendations?.map(
                    (item: string, i: number) => (
                      <li key={i} className="flex items-start gap-2 text-sm">
                        <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                        <span>{item}</span>
                      </li>
                    ),
                  )}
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
              {["Order Details", "Payment", "Content"].map((step, index) => {
                const stepNum = index + 1;
                const isActive = currentStep === stepNum;
                const isCompleted = currentStep > stepNum;

                return (
                  <div
                    key={index}
                    className="flex flex-col items-center relative z-10"
                  >
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors duration-200 
                        ${
                          isActive
                            ? "bg-primary/70 text-primary-foreground ring-2 ring-primary ring-offset-2"
                            : isCompleted
                              ? "bg-green-700 text-primary-foreground"
                              : "bg-muted text-muted-foreground border border-input"
                        }`}
                    >
                      {isCompleted ? (
                        <CheckCircle className="h-4 w-4" />
                      ) : (
                        stepNum
                      )}
                    </div>
                    <span
                      className={`text-xs mt-2 font-medium ${isActive ? "text-foreground" : "text-muted-foreground"}`}
                    >
                      {step}
                    </span>
                    {/* Connector Line */}
                    {index < 2 && (
                      <div className="absolute top-4 left-full w-[calc((100vw-32px)/4)] h-[2px] -translate-y-1/2 -z-10 bg-muted" />
                    )}
                  </div>
                );
              })}
            </div>

            <DialogTitle>
              {currentStep === 1 && "Step 1: Order Details"}
              {currentStep === 2 && "Step 2: Payment"}
              {currentStep === 3 && "Step 3: Content"}
            </DialogTitle>
            <DialogDescription>
              {currentStep === 1 && "Review and edit your selected orders."}
              {currentStep === 2 && "Complete your payment securely."}
              {currentStep === 3 &&
                "Review and provide content for your orders."}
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
                            onChange={(e) =>
                              updateOrderDetail(
                                i,
                                "guest_posts_count",
                                parseInt(e.target.value) || 0,
                              )
                            }
                            className="w-16"
                          />
                        </TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            value={item.cost}
                            onChange={(e) =>
                              updateOrderDetail(
                                i,
                                "cost",
                                parseFloat(e.target.value),
                              )
                            }
                            className="w-20"
                          />
                        </TableCell>
                        <TableCell>
                          <Input
                            placeholder="https://..."
                            value={item.targetUrl}
                            onChange={(e) =>
                              updateOrderDetail(i, "targetUrl", e.target.value)
                            }
                          />
                        </TableCell>
                        <TableCell>
                          <Input
                            placeholder="Keywords..."
                            value={item.anchorText}
                            onChange={(e) =>
                              updateOrderDetail(i, "anchorText", e.target.value)
                            }
                          />
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => removeOrder(i)}
                          >
                            <Trash2 className="h-4 w-4 text-red-500" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                <div className="flex justify-end pt-4">
                  <div className="text-xl font-bold">
                    Total: $
                    {orderDetails
                      .reduce((sum, item) => sum + (item.cost || 0), 0)
                      .toFixed(2)}
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Payment */}
            {currentStep === 2 && (
              <div className="space-y-6">
                {(() => {
                  const total = orderDetails.reduce(
                    (sum, item) => sum + (item.cost || 0),
                    0,
                  );
                  const balance = user ? (user as any).balance || 0 : 0;
                  const hasEnoughBalance = balance >= total;

                  return (
                    <>
                      <div className="bg-muted/50 p-4 rounded-lg space-y-2 border">
                        <div className="flex justify-between text-lg font-bold">
                          <span>Total Amount:</span>
                          <span>${total.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span>Your Balance:</span>
                          <span
                            className={
                              hasEnoughBalance
                                ? "text-green-600 font-bold"
                                : "text-red-600 font-bold"
                            }
                          >
                            ${balance.toFixed(2)}
                          </span>
                        </div>
                        {!hasEnoughBalance && (
                          <div className="text-xs text-red-600 flex items-center gap-1">
                            <AlertTriangle className="h-3 w-3" />
                            Insufficient funds to pay fully with balance.
                          </div>
                        )}
                        {hasEnoughBalance && (
                          <Button
                            className="w-full mt-4"
                            size="lg"
                            onClick={handleFinalizeOrders}
                            disabled={creatingOrders}
                          >
                            {creatingOrders
                              ? "Processing..."
                              : `Pay $${total.toFixed(2)} from Balance`}
                          </Button>
                        )}
                      </div>

                      {!hasEnoughBalance && clientSecret && stripePromise && (
                        <div className="space-y-4">
                          <h3 className="font-medium text-sm">Pay with Card</h3>
                          <Elements
                            stripe={stripePromise}
                            options={{
                              clientSecret,
                              appearance: { theme: "stripe" },
                            }}
                          >
                            <CheckoutForm
                              amount={total}
                              onSuccess={onPaymentSuccess}
                            />
                          </Elements>
                        </div>
                      )}
                    </>
                  );
                })()}

                {creatingOrders && (
                  <div className="flex items-center justify-center py-8 flex-col gap-4">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    <p>Finalizing your orders...</p>
                  </div>
                )}
              </div>
            )}

            {/* Step 3: Content */}
            {currentStep === 3 && (
              <div className="space-y-6">
                {orderDetails.map((contentItem, index) => (
                  <Card key={index} className="mb-6">
                    <CardHeader>
                      <CardTitle>Month {contentItem.month} - Content</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <Tabs
                        defaultValue={
                          contentItem.contentType === "ai-generated"
                            ? "writing-placement"
                            : "content-placement"
                        }
                        className="w-full"
                        onValueChange={(val) =>
                          updateOrderDetail(
                            index,
                            "contentType",
                            val === "content-placement"
                              ? "client-provided"
                              : "ai-generated",
                          )
                        }
                      >
                        <TabsList className="grid w-full grid-cols-2">
                          <TabsTrigger value="content-placement">
                            Content placement
                          </TabsTrigger>
                          <TabsTrigger value="writing-placement">
                            Writing & placement
                          </TabsTrigger>
                        </TabsList>
                        <TabsContent
                          value="content-placement"
                          className="mt-4 space-y-4"
                        >
                          <Alert className="bg-blue-50 text-blue-800 border-blue-200">
                            <Info className="h-4 w-4" />
                            <AlertDescription>
                              You provide the article. We place it.
                            </AlertDescription>
                          </Alert>
                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <Label>Article Content</Label>
                              <div className="flex items-center gap-1">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-8 w-8 p-0"
                                  onClick={() =>
                                    updateOrderDetail(
                                      index,
                                      "isPreviewMode",
                                      !contentItem.isPreviewMode,
                                    )
                                  }
                                  title={
                                    contentItem.isPreviewMode
                                      ? "Edit Mode"
                                      : "Preview Mode"
                                  }
                                >
                                  {contentItem.isPreviewMode ? (
                                    <PenTool className="h-4 w-4" />
                                  ) : (
                                    <Eye className="h-4 w-4" />
                                  )}
                                </Button>
                                <Dialog
                                  open={contentItem.isFullScreenPreview}
                                  onOpenChange={(open) =>
                                    updateOrderDetail(
                                      index,
                                      "isFullScreenPreview",
                                      open,
                                    )
                                  }
                                >
                                  <DialogTrigger asChild>
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      className="h-8 w-8 p-0"
                                      title="Full Screen Preview"
                                    >
                                      <Maximize2 className="h-4 w-4" />
                                    </Button>
                                  </DialogTrigger>
                                  <DialogContent className="max-w-4xl h-[80vh] flex flex-col">
                                    <DialogHeader>
                                      <DialogTitle>Content Preview</DialogTitle>
                                    </DialogHeader>
                                    <div className="flex-1 overflow-auto border rounded-md p-4 article-content max-w-none">
                                      <div
                                        dangerouslySetInnerHTML={{
                                          __html: contentItem.content,
                                        }}
                                      />
                                    </div>
                                  </DialogContent>
                                </Dialog>
                              </div>
                            </div>
                            {contentItem.isPreviewMode ? (
                              <div
                                className="min-h-[300px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 overflow-auto article-content max-w-none"
                                dangerouslySetInnerHTML={{
                                  __html: contentItem.content,
                                }}
                              />
                            ) : (
                              <Textarea
                                placeholder="Paste your article content here (HTML supported)..."
                                className="min-h-[300px] font-mono text-sm"
                                value={contentItem.content}
                                onChange={(e) =>
                                  updateOrderDetail(
                                    index,
                                    "content",
                                    e.target.value,
                                  )
                                }
                              />
                            )}
                            <div className="flex justify-between text-xs text-muted-foreground">
                              <span>HTML supported</span>
                              <span>{contentItem.content.length} chars</span>
                            </div>
                          </div>
                        </TabsContent>
                        <TabsContent
                          value="writing-placement"
                          className="mt-4 space-y-6"
                        >
                          <RadioGroup
                            defaultValue="ai-generated"
                            value={contentItem.contentType}
                            onValueChange={(val) =>
                              updateOrderDetail(index, "contentType", val)
                            }
                          >
                            <div
                              className={`flex flex-col border rounded-lg cursor-pointer hover:bg-muted/50 transition-colors ${contentItem.contentType === "ai-generated" ? "border-primary bg-primary/5" : ""}`}
                            >
                              <div className="flex items-center space-x-2 p-4">
                                <RadioGroupItem
                                  value="ai-generated"
                                  id={`ai-generated-${index}`}
                                />
                                <Label
                                  htmlFor={`ai-generated-${index}`}
                                  className="flex-1 cursor-pointer"
                                >
                                  <div className="flex items-center gap-2">
                                    <Wand2 className="h-4 w-4 text-purple-500" />
                                    <span className="font-semibold">
                                      AI Content Generation
                                    </span>
                                  </div>
                                  <span className="text-sm text-muted-foreground block mt-1">
                                    Generate high-quality content instantly
                                    using AI.
                                  </span>
                                </Label>
                                <Badge
                                  variant="secondary"
                                  className="bg-purple-100 text-purple-700 hover:bg-purple-200"
                                >
                                  New
                                </Badge>
                              </div>

                              {contentItem.contentType === "ai-generated" && (
                                <div className="p-4 pt-0 space-y-4 border-t mt-2 bg-white/50">
                                  <div className="space-y-2 pt-4">
                                    <Label htmlFor={`ai-prompt-${index}`}>
                                      Prompt
                                    </Label>
                                    <div className="flex gap-2">
                                      <Input
                                        id={`ai-prompt-${index}`}
                                        placeholder="e.g. Write an article about the benefits of SEO for small businesses"
                                        value={contentItem.aiPrompt}
                                        onChange={(e) =>
                                          updateOrderDetail(
                                            index,
                                            "aiPrompt",
                                            e.target.value,
                                          )
                                        }
                                      />
                                      <Button
                                        type="button"
                                        onClick={() =>
                                          handleGenerateContent(index)
                                        }
                                        disabled={
                                          contentItem.isGenerating ||
                                          !contentItem.aiPrompt
                                        }
                                      >
                                        {contentItem.isGenerating ? (
                                          <>
                                            <Wand2 className="mr-2 h-4 w-4 animate-spin" />
                                            Generating...
                                          </>
                                        ) : (
                                          <>
                                            <Wand2 className="mr-2 h-4 w-4" />
                                            Generate
                                          </>
                                        )}
                                      </Button>
                                    </div>
                                  </div>

                                  {(contentItem.aiTitle ||
                                    contentItem.content) && (
                                    <div className="space-y-4 animate-in fade-in slide-in-from-top-2">
                                      <div className="space-y-2">
                                        <Label htmlFor={`ai-title-${index}`}>
                                          Article Title
                                        </Label>
                                        <Input
                                          id={`ai-title-${index}`}
                                          value={contentItem.aiTitle}
                                          onChange={(e) =>
                                            updateOrderDetail(
                                              index,
                                              "aiTitle",
                                              e.target.value,
                                            )
                                          }
                                          placeholder="Generated title will appear here"
                                        />
                                      </div>

                                      <div className="space-y-2">
                                        <Label htmlFor={`ai-keywords-${index}`}>
                                          Keywords
                                        </Label>
                                        <Input
                                          id={`ai-keywords-${index}`}
                                          value={contentItem.aiKeywords}
                                          onChange={(e) =>
                                            updateOrderDetail(
                                              index,
                                              "aiKeywords",
                                              e.target.value,
                                            )
                                          }
                                          placeholder="Generated keywords will appear here"
                                        />
                                      </div>

                                      <div className="space-y-2">
                                        <div className="flex items-center justify-between">
                                          <Label
                                            htmlFor={`ai-content-${index}`}
                                          >
                                            Content
                                          </Label>
                                          <div className="flex items-center gap-1">
                                            <Button
                                              variant="ghost"
                                              size="sm"
                                              className="h-8 w-8 p-0"
                                              onClick={() =>
                                                updateOrderDetail(
                                                  index,
                                                  "isPreviewMode",
                                                  !contentItem.isPreviewMode,
                                                )
                                              }
                                              title={
                                                contentItem.isPreviewMode
                                                  ? "Edit Mode"
                                                  : "Preview Mode"
                                              }
                                            >
                                              {contentItem.isPreviewMode ? (
                                                <PenTool className="h-4 w-4" />
                                              ) : (
                                                <Eye className="h-4 w-4" />
                                              )}
                                            </Button>
                                            <Dialog
                                              open={
                                                contentItem.isFullScreenPreview
                                              }
                                              onOpenChange={(open) =>
                                                updateOrderDetail(
                                                  index,
                                                  "isFullScreenPreview",
                                                  open,
                                                )
                                              }
                                            >
                                              <DialogTrigger asChild>
                                                <Button
                                                  variant="ghost"
                                                  size="sm"
                                                  className="h-8 w-8 p-0"
                                                  title="Full Screen Preview"
                                                >
                                                  <Maximize2 className="h-4 w-4" />
                                                </Button>
                                              </DialogTrigger>
                                              <DialogContent className="max-w-4xl h-[80vh] flex flex-col">
                                                <DialogHeader>
                                                  <DialogTitle>
                                                    Content Preview
                                                  </DialogTitle>
                                                </DialogHeader>
                                                <div className="flex-1 overflow-auto border rounded-md p-4 article-content max-w-none">
                                                  <div
                                                    dangerouslySetInnerHTML={{
                                                      __html:
                                                        contentItem.content,
                                                    }}
                                                  />
                                                </div>
                                              </DialogContent>
                                            </Dialog>
                                          </div>
                                        </div>
                                        {contentItem.isPreviewMode ? (
                                          <div
                                            className="min-h-[300px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 overflow-auto article-content max-w-none"
                                            dangerouslySetInnerHTML={{
                                              __html: contentItem.content,
                                            }}
                                          />
                                        ) : (
                                          <Textarea
                                            id={`ai-content-${index}`}
                                            value={contentItem.content}
                                            onChange={(e) =>
                                              updateOrderDetail(
                                                index,
                                                "content",
                                                e.target.value,
                                              )
                                            }
                                            className="min-h-[300px] font-mono text-sm"
                                            placeholder="Generated content will appear here"
                                          />
                                        )}
                                      </div>
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>

                            <div
                              className={`flex items-center space-x-2 border p-4 rounded-lg cursor-pointer hover:bg-muted/50 transition-colors ${contentItem.contentType === "copywriter" ? "border-primary bg-primary/5" : ""}`}
                            >
                              <RadioGroupItem
                                value="copywriter"
                                id={`copywriter-${index}`}
                              />
                              <Label
                                htmlFor={`copywriter-${index}`}
                                className="flex-1 cursor-pointer"
                              >
                                <span className="font-semibold block">
                                  Content will be written by a copywriter from
                                  BacklinkPool
                                </span>
                                <span className="text-sm text-muted-foreground">
                                  Professional copywriting service.
                                </span>
                              </Label>
                              <Badge>+$15.00</Badge>
                            </div>
                          </RadioGroup>
                        </TabsContent>
                      </Tabs>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>

          <DialogFooter>
            {currentStep === 1 && (
              <Button onClick={handleNextStep}>Next: Payment</Button>
            )}
            {currentStep === 2 && !creatingOrders && (
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setCurrentStep(1)}>
                  Back
                </Button>
              </div>
            )}
            {currentStep === 3 && (
              <Button onClick={handleSaveAllContent} disabled={isSavingContent}>
                {isSavingContent ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  "Done"
                )}
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
