"use client";

import { useState, Suspense, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useAuth } from "@/components/auth-provider";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  AlertCircle,
  CheckCircle2,
  CreditCard,
  Info,
  PenTool,
  ShieldCheck,
  Wand2,
  Eye,
  Maximize2,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { toast } from "sonner";
import Link from "next/link";
import { createOrder, OrderData } from "@/app/actions/orders";
import { generateAIContent } from "@/app/actions/ai";
import { createClient } from "@/lib/supabase/server";
import { getBacklinkPlan } from "@/app/actions/backlinks-plan";

export interface PlanDetails {
  id: string;
  domain: string;
  budget: number;
  months: number;
  cost_per_post: number;
  publisher_id: string;
  plan_data: {
    price: number;
    backlinksCount: number;
    guestPostsCount: number;
    strategy: string;
    expected_outcome: string;
    publisher_id: string;
    deliveryTime: number;
  };
}

interface CreateOrderClientProps {
  initialProjects: any[];
  planDetails?: PlanDetails | null;
}

function CreateOrderForm({
  initialProjects,
  planDetails,
}: CreateOrderClientProps) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user } = useAuth();

  const domain = searchParams.get("domain");
  const typeParam = searchParams.get("type") || "article-posting";
  const orderType = searchParams.get("order_type");
  const postType = searchParams.get("post_type");
  const projectIdParam = searchParams.get("projectId");
  const planId = searchParams.get("plan");
  const month = searchParams.get("month");

  const [projects] = useState<any[]>(initialProjects);
  const [selectedProjectId, setSelectedProjectId] = useState<string>(
    projectIdParam || "",
  );

  const [targetUrl, setTargetUrl] = useState("");
  const [anchorText, setAnchorText] = useState("");
  const plan = planDetails?.plan_data || null;
  const [guestPostsCountParam, setGuestPostsCountParam] = useState(
    plan?.guestPostsCount || 0,
  );
  const [backlinksCountParam, setBacklinksCountParam] = useState(
    plan?.backlinksCount || 0,
  );
  const [strategyParam, setStrategyParam] = useState(plan?.strategy || "");
  const [deliveryTimeParam, setDeliveryTimeParam] = useState(
    plan?.deliveryTime || 0,
  );
  const [price, setPrice] = useState(
    plan?.price !== undefined ? plan.price : 0,
  );

  const postsParam = searchParams.get("posts");
  const deliveryTimeSearchParam = searchParams.get("delivery_time");
  const priceSearchParam = searchParams.get("price");

  useEffect(() => {
    async function fetchPlan() {
      if (planId && month) {
        const plan = await getBacklinkPlan({ planId });

        console.log(plan);
        
        if (plan) {
          let planDataObj = plan.plan_data;
          if (typeof planDataObj === "string") {
            try {
              planDataObj = JSON.parse(planDataObj);
            } catch (e) {}
          }

          console.log("planDataObj", planDataObj);
          const monthlyPlan = planDataObj?.monthly_plan?.find(
            (m: any) => m.month === Number(month),
          );

          if (monthlyPlan) {
            let totalPosts = postsParam
              ? parseInt(postsParam as string)
              : monthlyPlan.guest_posts_count;
            let totalPrice = priceSearchParam
              ? parseFloat(priceSearchParam as string)
              : monthlyPlan.cost;

            setGuestPostsCountParam(totalPosts);
            setBacklinksCountParam(monthlyPlan.links_count);
            setStrategyParam(monthlyPlan.focus_strategy);
            setRequirements(monthlyPlan.focus_strategy);
            setDeliveryTimeParam(
              deliveryTimeSearchParam
                ? parseInt(deliveryTimeSearchParam as string)
                : 30,
            );
            setPrice(totalPrice);
          }
        }
      }
    }
    fetchPlan();
  }, [planId, month, postsParam, deliveryTimeSearchParam, priceSearchParam]);

  const [requirements, setRequirements] = useState(strategyParam || "");

  // Array of content states
  const [guestPostContents, setGuestPostContents] = useState(
    Array.from({ length: Math.max(1, guestPostsCountParam) }).map(
      (_, index) => ({
        id: index,
        contentType: "ai-generated",
        content: "",
        aiPrompt: "",
        aiTitle: "",
        aiKeywords: "",
        isGenerating: false,
        isPreviewMode: false,
        isFullScreenPreview: false,
      }),
    ),
  );

  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined" && domain) {
      const storageKey = `draft_content_${domain}_${typeParam}`;
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (parsed && Array.isArray(parsed)) {
            const cleanParsed = parsed.map((item, index) => ({
              ...item,
              // id: item.id || index,
              isGenerating: false,
              isPreviewMode: false,
              isFullScreenPreview: false,
            }));
            // Adjust array length if guestPostsCountParam changed
            if (cleanParsed.length < guestPostsCountParam) {
              const diff = guestPostsCountParam - cleanParsed.length;
              for (let i = 0; i < diff; i++) {
                cleanParsed.push({
                  // id: cleanParsed.id,
                  contentType: "client-provided",
                  content: "",
                  aiPrompt: "",
                  aiTitle: "",
                  aiKeywords: "",
                  isGenerating: false,
                  isPreviewMode: false,
                  isFullScreenPreview: false,
                });
              }
            } else if (cleanParsed.length > Math.max(1, guestPostsCountParam)) {
              cleanParsed.length = Math.max(1, guestPostsCountParam);
            }
            setGuestPostContents(cleanParsed);
          }
        } catch (e) {
          console.error("Failed to parse saved draft content", e);
        }
      } else {
        // If no saved draft, ensure the length matches guestPostsCountParam
        setGuestPostContents((prev) => {
          if (prev.length === Math.max(1, guestPostsCountParam)) return prev;
          const newArray = [...prev];
          if (newArray.length < guestPostsCountParam) {
            const diff = guestPostsCountParam - newArray.length;
            for (let i = 0; i < diff; i++) {
              newArray.push({
                id: newArray.length,
                contentType: "client-provided",
                content: "",
                aiPrompt: "",
                aiTitle: "",
                aiKeywords: "",
                isGenerating: false,
                isPreviewMode: false,
                isFullScreenPreview: false,
              });
            }
          } else if (newArray.length > Math.max(1, guestPostsCountParam)) {
            newArray.length = Math.max(1, guestPostsCountParam);
          }
          return newArray;
        });
      }
    }
    setIsLoaded(true);
  }, [domain, typeParam, guestPostsCountParam]);

  console.log("guest posts content==>",guestPostContents);
  
  useEffect(() => {
    if (isLoaded && typeof window !== "undefined" && domain) {
      const hasData = guestPostContents.some(
        (item) =>
          item.content || item.aiPrompt || item.aiTitle || item.aiKeywords,
      );
      const storageKey = `draft_content_${domain}_${typeParam}`;
      if (hasData) {
        localStorage.setItem(storageKey, JSON.stringify(guestPostContents));
      } else {
        localStorage.removeItem(storageKey);
      }
    }
  }, [guestPostContents, domain, typeParam, isLoaded]);

  const updateGuestPost = (index: number, field: string, value: any) => {
    setGuestPostContents((prev) => {
      const newContent = [...prev];
      newContent[index] = { ...newContent[index], [field]: value };
      return newContent;
    });
  };

  const [isSubmitting, setIsSubmitting] = useState(false);

  const balance = user ? (user as any).balance || 0 : 0; // Assuming user object has balance attached or fetched via context
  const hasEnoughBalance = balance >= price;

  const handleGenerateContent = async (index: number) => {
    const item = guestPostContents[index];
    if (!item.aiPrompt) {
      toast.error("Please enter a prompt");
      return;
    }

    updateGuestPost(index, "isGenerating", true);
    try {
      const data = await generateAIContent(item.aiPrompt);

      if (data.error) {
        toast.error(data.error);
      } else {
        setGuestPostContents((prev) => {
          const newContent = [...prev];
          newContent[index] = {
            ...newContent[index],
            aiTitle: data.title,
            aiKeywords: data.keywords,
            content: data.content,
            contentType: "ai-generated",
            isGenerating: false,
          };
          return newContent;
        });
        toast.success("Content generated successfully!");
      }
    } catch (error) {
      console.error("Error generating content:", error);
      toast.error("Failed to generate content");
      updateGuestPost(index, "isGenerating", false);
    }
  };

  const handleSubmit = async () => {
    if (orderType === "guest_post" && !selectedProjectId) {
      toast.error("Please select a project");
      return;
    }
    if (orderType === "guest_post" && !planId && !targetUrl) {
      toast.error("Please enter a target URL");
      return;
    }
    if (orderType === "guest_post" && !planId && !anchorText) {
      toast.error("Please enter anchor text");
      return;
    }

    // Validation loop
    for (let i = 0; i < guestPostContents.length; i++) {
      const item = guestPostContents[i];
      if (
        typeParam === "article-posting" &&
        (item.contentType === "client-provided" ||
          item.contentType === "ai-generated") &&
        !item.content
      ) {
        toast.error(
          guestPostContents.length > 1
            ? `Please provide content for Guest Post #${i + 1}`
            : "Please provide content",
        );
        return;
      }
      if (
        item.contentType === "ai-generated" &&
        (!item.aiTitle || !item.aiKeywords)
      ) {
        toast.error(
          guestPostContents.length > 1
            ? `Please generate content for Guest Post #${i + 1} first`
            : "Please generate content first",
        );
        return;
      }
    }

    if (!hasEnoughBalance) {
      toast.error("Insufficient balance. Please top up.");
      setTimeout(() => router.push("/client/wallet"), 2000);
      return;
    }

    setIsSubmitting(true);

    try {
      const guestPostDetails = guestPostContents.map((item, index) => ({
        id: item.id || index,
        contentType: item.contentType,
        content: item.content,
        aiTitle: item.aiTitle,
        aiKeywords: item.aiKeywords,
        aiPrompt: item.aiPrompt,
      }));

      const firstItem = guestPostContents[0];
      console.log("planDetails==>",planDetails);
      const orderData: OrderData = {
        projectId: selectedProjectId,
        price: price,
        targetUrl: targetUrl,
        anchorText: anchorText,
        type: typeParam!,
        contentType: firstItem.contentType,
        content: firstItem.content,
        posts_content: guestPostDetails,
        publisher_id: planDetails?.publisher_id,
        requirements: requirements,
        domain: domain!,
        aiTitle: firstItem.aiTitle,
        aiKeywords: firstItem.aiKeywords,
        aiPrompt: firstItem.aiPrompt,
        backlinksCount: backlinksCountParam,
        guestPostsCount: guestPostsCountParam,
        deliveryTime: deliveryTimeParam,
        guestPostDetails: guestPostDetails,
      };

      const result = await createOrder(orderData);

      if (result.error) {
        toast.error(result.error);
      } else {
        if (typeof window !== "undefined" && domain) {
          const storageKey = `draft_content_${domain}_${typeParam}`;
          localStorage.removeItem(storageKey);
        }
        toast.success("Order placed successfully!");
        router.push("/client/orders");
      }
    } catch (error: any) {
      console.error("Error creating order:", error);
      toast.error(
        `Failed to create order: ${error.message || "Unknown error"}`,
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!domain || !typeParam) {
    return (
      <div className="container max-w-4xl py-10">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Invalid Request</AlertTitle>
          <AlertDescription>
            Missing domain or service type information. Please start from the
            landing page.
          </AlertDescription>
        </Alert>
        <Button className="mt-4" onClick={() => router.back()}>
          Go Back
        </Button>
      </div>
    );
  }

  return (
    <div className="container space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Create a task for <span className="text-primary">{domain}</span>
          </h1>
          <p className="text-muted-foreground mt-2">
            Complete the details below to place your order.
          </p>
        </div>
        <Badge variant="outline" className="text-lg px-4 py-1">
          {typeParam === "article-posting"
            ? "Article Posting"
            : "Link Insertion"}
        </Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {/* Task Details Section */}
          {orderType === "plan" && (
            <Card>
              <CardHeader>
                <CardTitle>Task details</CardTitle>
                <CardDescription>
                  Select project and provide link details
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="project">My projects</Label>
                  <Select
                    value={selectedProjectId}
                    onValueChange={setSelectedProjectId}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Choose a project" />
                    </SelectTrigger>
                    <SelectContent>
                      {projects.map((p) => (
                        <SelectItem key={p.id} value={p.id}>
                          {p.name} ({p.domain})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <div className="flex justify-end">
                    <Link
                      href="/client/projects/new"
                      className="text-xs text-primary hover:underline"
                    >
                      + Add project
                    </Link>
                  </div>
                </div>
                {!plan && (
                  <>
                    <div className="space-y-2">
                      <Label htmlFor="url">URL *</Label>
                      <Input
                        id="url"
                        placeholder="https://"
                        value={targetUrl}
                        onChange={(e) => setTargetUrl(e.target.value)}
                      />
                      <p className="text-xs text-muted-foreground">
                        Enter the URL that you content above. It will be used to
                        check the performed task for compliance with your
                        requirements.
                      </p>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="anchor">Anchor text *</Label>
                      <Input
                        id="anchor"
                        placeholder="Provide your anchor text here"
                        value={anchorText}
                        onChange={(e) => setAnchorText(e.target.value)}
                      />
                      <p className="text-xs text-muted-foreground">
                        Enter the anchor text that you have included in your
                        content above.
                      </p>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          )}

          {/* Content Section - Only for Article Posting */}
          {typeParam === "article-posting" &&
            guestPostContents.map((contentItem, index) => (
              <Card key={index} className="mb-6">
                <CardHeader>
                  <CardTitle>
                    Content{" "}
                    {guestPostContents.length > 1 ? `#${index + 1}` : ""}
                  </CardTitle>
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
                      updateGuestPost(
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
                                updateGuestPost(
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
                                updateGuestPost(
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
                              updateGuestPost(index, "content", e.target.value)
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
                          updateGuestPost(index, "contentType", val)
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
                                Generate high-quality content instantly using
                                AI.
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
                                      updateGuestPost(
                                        index,
                                        "aiPrompt",
                                        e.target.value,
                                      )
                                    }
                                  />
                                  <Button
                                    type="button"
                                    onClick={() => handleGenerateContent(index)}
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

                              {(contentItem.aiTitle || contentItem.content) && (
                                <div className="space-y-4 animate-in fade-in slide-in-from-top-2">
                                  <div className="space-y-2">
                                    <Label htmlFor={`ai-title-${index}`}>
                                      Article Title
                                    </Label>
                                    <Input
                                      id={`ai-title-${index}`}
                                      value={contentItem.aiTitle}
                                      onChange={(e) =>
                                        updateGuestPost(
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
                                        updateGuestPost(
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
                                      <Label htmlFor={`ai-content-${index}`}>
                                        Content
                                      </Label>
                                      <div className="flex items-center gap-1">
                                        <Button
                                          variant="ghost"
                                          size="sm"
                                          className="h-8 w-8 p-0"
                                          onClick={() =>
                                            updateGuestPost(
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
                                            updateGuestPost(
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
                                        id={`ai-content-${index}`}
                                        value={contentItem.content}
                                        onChange={(e) =>
                                          updateGuestPost(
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

                        {/* <div className={`flex items-center space-x-2 border p-4 rounded-lg cursor-pointer hover:bg-muted/50 transition-colors ${contentItem.contentType === 'copywriter' ? 'border-primary bg-primary/5' : ''}`}>
                                                <RadioGroupItem value="copywriter" id={`copywriter-${index}`} />
                                                <Label htmlFor={`copywriter-${index}`} className="flex-1 cursor-pointer">
                                                    <span className="font-semibold block">Content will be written by a copywriter from BacklinkPool</span>
                                                    <span className="text-sm text-muted-foreground">Professional copywriting service.</span>
                                                </Label>
                                                <Badge>+$15.00</Badge>
                                            </div> */}
                      </RadioGroup>
                    </TabsContent>
                  </Tabs>
                </CardContent>
              </Card>
            ))}

          {/* Special Requirements */}
          <Card>
            <CardHeader>
              <CardTitle>Special requirements</CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                placeholder="Please specify any other requirements you have here"
                value={requirements}
                onChange={(e) => setRequirements(e.target.value)}
              />
            </CardContent>
          </Card>
        </div>

        {/* Sidebar Summary */}
        <div className="sticky top-0 self-start">
          <Card className="">
            <CardHeader>
              <CardTitle>Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">
                  {typeParam === "article-posting"
                    ? "Article Posting"
                    : "Link Insertion"}
                </span>
                <span className="font-medium">€{price.toFixed(2)}</span>
              </div>
              {guestPostsCountParam > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Guest Posts</span>
                  <span>{guestPostsCountParam}</span>
                </div>
              )}
              {deliveryTimeParam ? (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Delivery time</span>
                  <span>{deliveryTimeParam} days</span>
                </div>
              ) : null}

              {guestPostContents.filter(
                (item) => item.contentType === "copywriter",
              ).length > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">
                    Copywriting (
                    {
                      guestPostContents.filter(
                        (item) => item.contentType === "copywriter",
                      ).length
                    }
                    )
                  </span>
                  <span className="font-medium">
                    €
                    {(
                      guestPostContents.filter(
                        (item) => item.contentType === "copywriter",
                      ).length * 15
                    ).toFixed(2)}
                  </span>
                </div>
              )}
              <Separator />
              <div className="flex justify-between text-lg font-bold">
                <span>Total</span>
                <span>
                  €
                  {(
                    price +
                    guestPostContents.filter(
                      (item) => item.contentType === "copywriter",
                    ).length *
                      15
                  ).toFixed(2)}
                </span>
              </div>

              <div className="bg-muted/50 p-4 rounded-lg space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Your Balance:</span>
                  <span
                    className={
                      hasEnoughBalance
                        ? "text-green-600 font-bold"
                        : "text-red-600 font-bold"
                    }
                  >
                    €{balance.toFixed(2)}
                  </span>
                </div>
                {!hasEnoughBalance && (
                  <div className="text-xs text-red-600 flex items-center gap-1">
                    <AlertCircle className="h-3 w-3" />
                    Insufficient funds
                  </div>
                )}
              </div>
            </CardContent>
            <CardFooter className="flex-col gap-3">
              {hasEnoughBalance ? (
                <Button
                  className="w-full"
                  size="lg"
                  onClick={handleSubmit}
                  disabled={isSubmitting || price <= 0}
                >
                  {isSubmitting
                    ? "Processing..."
                    : price <= 0
                      ? "Invalid Price"
                      : "Buy Post"}
                </Button>
              ) : (
                <Button
                  className="w-full"
                  size="lg"
                  variant="destructive"
                  asChild
                >
                  <Link href="/client/wallet">
                    <CreditCard className="mr-2 h-4 w-4" />
                    Top Up Balance
                  </Link>
                </Button>
              )}
              <p className="text-xs text-center text-muted-foreground">
                By placing this order, you agree to our Terms of Service.
              </p>
            </CardFooter>
          </Card>

          <div className="mt-5 text-sm text-muted-foreground space-y-2">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-green-600" />
              <span>Money back guarantee</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-green-600" />
              <span>Verified publishers</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CreateOrderClient({
  initialProjects,
  planDetails,
}: CreateOrderClientProps) {
  console.log("initial projects & plan details", initialProjects, planDetails);

  return (
    <Suspense fallback={<div className="p-8 text-center">Loading...</div>}>
      <CreateOrderForm
        initialProjects={initialProjects}
        planDetails={planDetails}
      />
    </Suspense>
  );
}
