"use client";

import { useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useAuth } from "@/components/auth-provider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { AlertCircle, CheckCircle2, CreditCard, Info, PenTool, ShieldCheck, Wand2, Eye, Maximize2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { toast } from "sonner";
import Link from "next/link";
import { createOrder, OrderData } from "@/app/actions/orders";
import { generateAIContent } from "@/app/actions/ai";

interface CreateOrderClientProps {
  initialProjects: any[];
}

function CreateOrderForm({ initialProjects }: CreateOrderClientProps) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user } = useAuth();

  const domain = searchParams.get("domain");
  const priceParam = searchParams.get("price");
  const typeParam = searchParams.get("type");
  const projectIdParam = searchParams.get("projectId");

  const [projects] = useState<any[]>(initialProjects);
  const [selectedProjectId, setSelectedProjectId] = useState<string>(projectIdParam || (initialProjects.length > 0 ? initialProjects[0].id : ""));
  
  const [targetUrl, setTargetUrl] = useState("");
  const [anchorText, setAnchorText] = useState("");
  const [requirements, setRequirements] = useState("");
  const [content, setContent] = useState("");
  const [contentType, setContentType] = useState("client-provided"); // client-provided, ai-generated, copywriter

  // AI Generation State
  const [aiPrompt, setAiPrompt] = useState("");
  const [aiTitle, setAiTitle] = useState("");
  const [aiKeywords, setAiKeywords] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [isFullScreenPreview, setIsFullScreenPreview] = useState(false);
  
  const [isSubmitting, setIsSubmitting] = useState(false);

  const price = parseFloat(priceParam || "0");
  const balance = user ? (user as any).balance || 0 : 0; // Assuming user object has balance attached or fetched via context
  const hasEnoughBalance = balance >= price;

  const handleGenerateContent = async () => {
    if (!aiPrompt) {
      toast.error("Please enter a prompt");
      return;
    }

    setIsGenerating(true);
    try {
      const data = await generateAIContent(aiPrompt);

      if (data.error) {
        toast.error(data.error);
      } else {
        setAiTitle(data.title);
        setAiKeywords(data.keywords);
        setContent(data.content);
        toast.success("Content generated successfully!");
        setContentType("ai-generated")
      }
    } catch (error) {
      console.error("Error generating content:", error);
      toast.error("Failed to generate content");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSubmit = async () => {
    if (!selectedProjectId) {
      toast.error("Please select a project");
      return;
    }
    if (!targetUrl) {
      toast.error("Please enter a target URL");
      return;
    }
    if (!anchorText) {
      toast.error("Please enter anchor text");
      return;
    }
    if (typeParam === 'article-posting' && (contentType === 'client-provided' || contentType === 'ai-generated') && !content) {
        toast.error("Please provide content");
        return;
    }

    if (contentType === 'ai-generated' && (!aiTitle || !aiKeywords)) {
        toast.error("Please generate content first");
        return;
    }

    if (!hasEnoughBalance) {
        toast.error("Insufficient balance. Please top up.");
        setTimeout(() => router.push("/client/wallet"), 2000);
        return;
    }

    setIsSubmitting(true);

    try {
      const orderData: OrderData = {
        projectId: selectedProjectId,
        price: price,
        targetUrl: targetUrl,
        anchorText: anchorText,
        type: typeParam!,
        contentType: contentType,
        content: content,
        requirements: requirements,
        domain: domain!,
        aiTitle: aiTitle,
        aiKeywords: aiKeywords,
        aiPrompt: aiPrompt,
      };

      const result = await createOrder(orderData);

      if (result.error) {
        toast.error(result.error);
      } else {
        toast.success("Order placed successfully!");
        router.push("/client/orders");
      }

    } catch (error: any) {
      console.error("Error creating order:", error);
      toast.error(`Failed to create order: ${error.message || "Unknown error"}`);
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
                    Missing domain or service type information. Please start from the landing page.
                </AlertDescription>
            </Alert>
            <Button className="mt-4" onClick={() => router.back()}>Go Back</Button>
        </div>
    );
  }

  return (
    <div className="container space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Create a task for <span className="text-primary">{domain}</span></h1>
          <p className="text-muted-foreground mt-2">
            Complete the details below to place your order.
          </p>
        </div>
        <Badge variant="outline" className="text-lg px-4 py-1">
            {typeParam === 'article-posting' ? 'Article Posting' : 'Link Insertion'}
        </Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
            {/* Task Details Section */}
            <Card>
                <CardHeader>
                    <CardTitle>Task details</CardTitle>
                    <CardDescription>Select project and provide link details</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="space-y-2">
                        <Label htmlFor="project">My projects</Label>
                        <Select value={selectedProjectId} onValueChange={setSelectedProjectId}>
                            <SelectTrigger>
                                <SelectValue placeholder="Choose a project" />
                            </SelectTrigger>
                            <SelectContent>
                                {projects.map((p) => (
                                    <SelectItem key={p.id} value={p.id}>{p.name} ({p.domain})</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <div className="flex justify-end">
                             <Link href="/client/projects/new" className="text-xs text-primary hover:underline">+ Add project</Link>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="url">URL *</Label>
                        <Input 
                            id="url" 
                            placeholder="https://" 
                            value={targetUrl}
                            onChange={(e) => setTargetUrl(e.target.value)}
                        />
                        <p className="text-xs text-muted-foreground">Enter the URL that you content above. It will be used to check the performed task for compliance with your requirements.</p>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="anchor">Anchor text *</Label>
                        <Input 
                            id="anchor" 
                            placeholder="Provide your anchor text here" 
                            value={anchorText}
                            onChange={(e) => setAnchorText(e.target.value)}
                        />
                         <p className="text-xs text-muted-foreground">Enter the anchor text that you have included in your content above.</p>
                    </div>
                </CardContent>
            </Card>

            {/* Content Section - Only for Article Posting */}
            {typeParam === 'article-posting' && (
                <Card>
                    <CardHeader>
                        <CardTitle>Content</CardTitle>
                    </CardHeader>
                    <CardContent>
                         <Tabs defaultValue="content-placement" className="w-full" onValueChange={(val) => setContentType(val === 'content-placement' ? 'client-provided' : 'ai-generated')}>
                            <TabsList className="grid w-full grid-cols-2">
                                <TabsTrigger value="content-placement">Content placement</TabsTrigger>
                                <TabsTrigger value="writing-placement">Writing & placement</TabsTrigger>
                            </TabsList>
                            <TabsContent value="content-placement" className="mt-4 space-y-4">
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
                                                onClick={() => setIsPreviewMode(!isPreviewMode)}
                                                title={isPreviewMode ? "Edit Mode" : "Preview Mode"}
                                            >
                                                {isPreviewMode ? <PenTool className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                            </Button>
                                            <Dialog open={isFullScreenPreview} onOpenChange={setIsFullScreenPreview}>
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
                                                        <div dangerouslySetInnerHTML={{ __html: content }} />
                                                    </div>
                                                </DialogContent>
                                            </Dialog>
                                        </div>
                                    </div>
                                    {isPreviewMode ? (
                                        <div 
                                            className="min-h-[300px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 overflow-auto article-content max-w-none"
                                            dangerouslySetInnerHTML={{ __html: content }}
                                        />
                                    ) : (
                                        <Textarea 
                                            placeholder="Paste your article content here (HTML supported)..." 
                                            className="min-h-[300px] font-mono text-sm"
                                            value={content}
                                            onChange={(e) => setContent(e.target.value)}
                                        />
                                    )}
                                    <div className="flex justify-between text-xs text-muted-foreground">
                                        <span>HTML supported</span>
                                        <span>{content.length} chars</span>
                                    </div>
                                </div>
                            </TabsContent>
                            <TabsContent value="writing-placement" className="mt-4 space-y-6">
                                <RadioGroup defaultValue="ai-generated" value={contentType} onValueChange={setContentType}>
                                    <div className={`flex flex-col border rounded-lg cursor-pointer hover:bg-muted/50 transition-colors ${contentType === 'ai-generated' ? 'border-primary bg-primary/5' : ''}`}>
                                        <div className="flex items-center space-x-2 p-4">
                                            <RadioGroupItem value="ai-generated" id="ai-generated" />
                                            <Label htmlFor="ai-generated" className="flex-1 cursor-pointer">
                                                <div className="flex items-center gap-2">
                                                    <Wand2 className="h-4 w-4 text-purple-500" />
                                                    <span className="font-semibold">AI Content Generation</span>
                                                </div>
                                                <span className="text-sm text-muted-foreground block mt-1">Generate high-quality content instantly using AI.</span>
                                            </Label>
                                            <Badge variant="secondary" className="bg-purple-100 text-purple-700 hover:bg-purple-200">New</Badge>
                                        </div>
                                        
                                        {contentType === 'ai-generated' && (
                                            <div className="p-4 pt-0 space-y-4 border-t mt-2 bg-white/50">
                                                <div className="space-y-2 pt-4">
                                                    <Label htmlFor="ai-prompt">Prompt</Label>
                                                    <div className="flex gap-2">
                                                        <Input 
                                                            id="ai-prompt" 
                                                            placeholder="e.g. Write an article about the benefits of SEO for small businesses" 
                                                            value={aiPrompt}
                                                            onChange={(e) => setAiPrompt(e.target.value)}
                                                        />
                                                        <Button 
                                                            type="button" 
                                                            onClick={handleGenerateContent} 
                                                            disabled={isGenerating || !aiPrompt}
                                                        >
                                                            {isGenerating ? (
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

                                                {(aiTitle || content) && (
                                                    <div className="space-y-4 animate-in fade-in slide-in-from-top-2">
                                                        <div className="space-y-2">
                                                            <Label htmlFor="ai-title">Article Title</Label>
                                                            <Input 
                                                                id="ai-title" 
                                                                value={aiTitle}
                                                                onChange={(e) => setAiTitle(e.target.value)}
                                                                placeholder="Generated title will appear here"
                                                            />
                                                        </div>

                                                        <div className="space-y-2">
                                                            <Label htmlFor="ai-keywords">Keywords</Label>
                                                            <Input 
                                                                id="ai-keywords" 
                                                                value={aiKeywords}
                                                                onChange={(e) => setAiKeywords(e.target.value)}
                                                                placeholder="Generated keywords will appear here"
                                                            />
                                                        </div>

                                                        <div className="space-y-2">
                                                            <div className="flex items-center justify-between">
                                                                <Label htmlFor="ai-content">Content</Label>
                                                                <div className="flex items-center gap-1">
                                                                    <Button
                                                                        variant="ghost"
                                                                        size="sm"
                                                                        className="h-8 w-8 p-0"
                                                                        onClick={() => setIsPreviewMode(!isPreviewMode)}
                                                                        title={isPreviewMode ? "Edit Mode" : "Preview Mode"}
                                                                    >
                                                                        {isPreviewMode ? <PenTool className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                                                    </Button>
                                                                    <Dialog>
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
                                                                                <div dangerouslySetInnerHTML={{ __html: content }} />
                                                                            </div>
                                                                        </DialogContent>
                                                                    </Dialog>
                                                                </div>
                                                            </div>
                                                            {isPreviewMode ? (
                                                                <div 
                                                                    className="min-h-[300px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 overflow-auto article-content max-w-none"
                                                                    dangerouslySetInnerHTML={{ __html: content }}
                                                                />
                                                            ) : (
                                                                <Textarea 
                                                                    id="ai-content"
                                                                    value={content}
                                                                    onChange={(e) => setContent(e.target.value)}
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

                                    <div className={`flex items-center space-x-2 border p-4 rounded-lg cursor-pointer hover:bg-muted/50 transition-colors ${contentType === 'copywriter' ? 'border-primary bg-primary/5' : ''}`}>
                                        <RadioGroupItem value="copywriter" id="copywriter" />
                                        <Label htmlFor="copywriter" className="flex-1 cursor-pointer">
                                            <span className="font-semibold block">Content will be written by a copywriter from BacklinkPool</span>
                                            <span className="text-sm text-muted-foreground">Professional copywriting service.</span>
                                        </Label>
                                        <Badge>+$15.00</Badge>
                                    </div>
                                </RadioGroup>
                            </TabsContent>
                        </Tabs>
                    </CardContent>
                </Card>
            )}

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
                        <span className="text-muted-foreground">{typeParam === 'article-posting' ? 'Article Posting' : 'Link Insertion'}</span>
                        <span className="font-medium">${price.toFixed(2)}</span>
                    </div>
                    {contentType === 'copywriter' && (
                         <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">Copywriting</span>
                            <span className="font-medium">$15.00</span>
                        </div>
                    )}
                    <Separator />
                    <div className="flex justify-between text-lg font-bold">
                        <span>Total</span>
                        <span>${(price + (contentType === 'copywriter' ? 15 : 0)).toFixed(2)}</span>
                    </div>

                    <div className="bg-muted/50 p-4 rounded-lg space-y-2">
                        <div className="flex justify-between text-sm">
                            <span>Your Balance:</span>
                            <span className={hasEnoughBalance ? "text-green-600 font-bold" : "text-red-600 font-bold"}>
                                ${balance.toFixed(2)}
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
                        <Button className="w-full" size="lg" onClick={handleSubmit} disabled={isSubmitting}>
                            {isSubmitting ? "Processing..." : "Buy Post"}
                        </Button>
                    ) : (
                        <Button className="w-full" size="lg" variant="destructive" asChild>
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

export default function CreateOrderClient({ initialProjects }: CreateOrderClientProps) {
  return (
    <Suspense fallback={<div className="p-8 text-center">Loading...</div>}>
      <CreateOrderForm initialProjects={initialProjects} />
    </Suspense>
  );
}
