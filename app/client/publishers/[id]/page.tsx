"use client";

import type React from "react";

import { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Loader2, Upload, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/components/auth-provider";
import DashboardNav from "@/components/dashboard-nav";

// Mock data for publishers
const mockPublishers = [
  {
    id: "pub-001",
    name: "Tech Insights Blog",
    niche: "Technology",
    country: "United States",
    language: "English",
    domainAuthority: 45,
    spamScore: 2,
    pricePerLink: 50,
    includesAiWriting: true,
    description:
      "Tech Insights Blog is a leading technology blog covering the latest news, reviews, and insights in the tech industry. With a strong focus on consumer electronics, software development, and digital trends, our platform reaches over 500,000 tech enthusiasts monthly.",
  },
  {
    id: "pub-002",
    name: "Health & Wellness Daily",
    niche: "Health",
    country: "Canada",
    language: "English",
    domainAuthority: 38,
    spamScore: 1,
    pricePerLink: 45,
    includesAiWriting: false,
    description:
      "Health & Wellness Daily is dedicated to providing evidence-based information on nutrition, fitness, mental health, and overall wellbeing. Our team of health professionals and certified experts ensures accurate and reliable content for our readers.",
  },
];

export default function ClientPublisherDetailPage() {
  const { user } = useAuth();
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [reviewContent, setReviewContent] = useState(false);
  const [writerType, setWriterType] = useState("ai"); // Default to AI writer
  const [showAiPreview, setShowAiPreview] = useState(false);
  const [aiContentVersion, setAiContentVersion] = useState(1); // Track content versions
  
  // Sample AI-generated content variations
  const aiContentVariations = [
    {
      paragraphs: [
        "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.",
        "Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.",
        "The [anchorText] is strategically placed in this paragraph to maximize SEO impact while maintaining natural content flow."
      ]
    },
    {
      paragraphs: [
        "Our comprehensive analysis reveals important insights about this topic. Research indicates that effective strategies involve careful planning and execution of key principles that industry leaders have adopted.",
        "Furthermore, studies have shown that implementing these practices can lead to significant improvements in performance metrics. Organizations that follow these guidelines consistently outperform their competitors.",
        "By incorporating [anchorText] into your strategy, you can achieve better results and establish a stronger presence in your industry."
      ]
    },
    {
      paragraphs: [
        "The evolution of this field has been remarkable over the past decade. Experts have documented substantial changes in how professionals approach these challenges and opportunities.",
        "Recent developments have introduced innovative solutions that address longstanding problems. These advancements represent a paradigm shift in conventional thinking about the subject.",
        "Exploring resources like [anchorText] can provide valuable information that helps you stay ahead of emerging trends and best practices."
      ]
    }
  ];
  const [ownContent, setOwnContent] = useState("");
  const [formData, setFormData] = useState({
    targetKeyword: "",
    targetUrl: "",
    anchorText: "",
    notes: "",
  });

  const publisherId = params.id as string;
  const publisher = mockPublishers.find(pub => pub.id === publisherId);

  if (!user || user.role !== "client") {
    return (
      <div className="flex h-screen items-center justify-center">
        <p>You don't have access to this page. Please login as a client.</p>
      </div>
    );
  }

  if (!publisher) {
    return (
      <div className="flex min-h-screen flex-col">
        <DashboardNav />
        <div className="container py-10">
          <div className="flex flex-col items-center justify-center py-20">
            <h1 className="text-2xl font-bold">Publisher not found</h1>
            <p className="text-muted-foreground mt-2">
              The publisher you're looking for doesn't exist.
            </p>
            <Button className="mt-4" asChild>
              <Link href="/client/publishers">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Publishers
              </Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    // Validate form data
    if (!formData.targetKeyword || !formData.targetUrl || !formData.anchorText) {
      toast({
        title: "Error",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      setIsLoading(false);
      return;
    }

    // If AI preview is showing, we need to proceed to the next step
    if (writerType === "ai" && showAiPreview) {
      // Simulate sending the AI content to the client
      toast({
        title: "AI Content Approved",
        description: "Your order has been placed with the AI-generated content.",
      });
      
      // Redirect to orders page
      router.push("/client/orders");
      
      setIsLoading(false);
      return;
    }
    
    // If AI writer is selected but preview not shown yet, show preview first
    if (writerType === "ai" && !showAiPreview) {
      // Simulate generating AI content
      setTimeout(() => {
        setShowAiPreview(true);
        setIsLoading(false);
      }, 1500);
      return;
    }
    
    // Create order data with writer information
    const writerCost = writerType === "own" ? 0 : (writerType === "ai" && publisher.includesAiWriting ? 0 : (writerType === "ai" ? 5 : 25));
    const orderData = {
      ...formData,
      publisherId: publisher.id,
      publisherName: publisher.name,
      contentReview: reviewContent,
      writerType: writerType,
      ownContent: writerType === "own" ? ownContent : "",
      writerCost: writerCost,
      aiIncluded: publisher.includesAiWriting,
      totalPrice: publisher.pricePerLink + writerCost + (reviewContent ? 20 : 0)
    };

    // Simulate API call
    setTimeout(() => {
      toast({
        title: "Success",
        description: "Your order has been placed successfully!",
      });
      
      // Redirect to orders page
      router.push("/client/orders");
      
      setIsLoading(false);
    }, 1500);
  };

  return (
    <div className="flex min-h-screen flex-col">
      <div className="py-10">
        <div className="mb-4">
          <Button variant="outline" asChild>
            <Link href="/client/publishers">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Publishers
            </Link>
          </Button>
        </div>

        <div className="mb-8">
          <h1 className="text-3xl font-bold">{publisher.name}</h1>
          <p className="text-muted-foreground">{publisher.description}</p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Publisher Information</CardTitle>
              <CardDescription>Details about this website</CardDescription>
            </CardHeader>
            <CardContent>
              <dl className="space-y-4">
                <div className="flex justify-between">
                  <dt className="font-medium">Niche:</dt>
                  <dd>{publisher.niche}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="font-medium">Country:</dt>
                  <dd>{publisher.country}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="font-medium">Language:</dt>
                  <dd>{publisher.language}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="font-medium">Domain Authority:</dt>
                  <dd>{publisher.domainAuthority}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="font-medium">Spam Score:</dt>
                  <dd>{publisher.spamScore}%</dd>
                </div>
                <div className="flex justify-between items-center">
                  <dt className="font-medium">Price per Link:</dt>
                  <dd className="flex items-center">
                    €{publisher.pricePerLink}
                    {publisher.includesAiWriting && (
                      <span className="ml-2 inline-flex items-center rounded-full bg-green-50 px-2 py-0.5 text-xs font-medium text-green-700">
                        AI included
                      </span>
                    )}
                  </dd>
                </div>
                <div className="flex justify-between items-center">
                  <dt className="font-medium">Publishing Timeline:</dt>
                  <dd className="flex items-center">
                    <span className="inline-flex items-center rounded-full bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-700">
                      3-5 days
                    </span>
                  </dd>
                </div>
              </dl>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Order Backlink</CardTitle>
              <CardDescription>
                Fill in the details for your backlink
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form
                id="orderForm"
                className="space-y-4"
                onSubmit={handleSubmit}
              >
                <div className="space-y-2">
                  <Label htmlFor="targetKeyword">Target Keyword</Label>
                  <Input
                    id="targetKeyword"
                    name="targetKeyword"
                    placeholder="e.g. SEO strategies 2023"
                    value={formData.targetKeyword}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="targetUrl">Target URL</Label>
                  <Input
                    id="targetUrl"
                    name="targetUrl"
                    placeholder="https://example.com/your-page"
                    value={formData.targetUrl}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="anchorText">Anchor Text</Label>
                  <Input
                    id="anchorText"
                    name="anchorText"
                    placeholder="e.g. best SEO strategies"
                    value={formData.anchorText}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="notes">Additional Notes</Label>
                  <Textarea
                    id="notes"
                    name="notes"
                    placeholder="Any specific requirements for the content..."
                    value={formData.notes}
                    onChange={handleChange}
                    rows={3}
                  />
                </div>
                <div className="space-y-4">
                  {/* Writer Selection */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label className="font-medium">Writer Type</Label>
                      {publisher.includesAiWriting && (
                        <span className="text-xs text-green-600 font-medium">AI writing included in base price</span>
                      )}
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                      <div 
                        className={`flex items-center space-x-2 border rounded-md p-3 cursor-pointer hover:bg-muted/50 transition-colors ${publisher.includesAiWriting && writerType === "ai" ? "border-green-500 bg-green-50" : ""}`}
                        onClick={() => setWriterType("ai")}
                      >
                        <input
                          type="radio"
                          id="ai-writer"
                          name="writer-type"
                          checked={writerType === "ai"}
                          onChange={() => setWriterType("ai")}
                          className="h-4 w-4 text-primary"
                        />
                        <div className="ml-2">
                          <Label htmlFor="ai-writer" className="font-medium cursor-pointer">AI Writer</Label>
                          <p className="text-xs text-muted-foreground">
                            Fast, automated content generation 
                            {!publisher.includesAiWriting && <span>(+€5)</span>}
                            {publisher.includesAiWriting && <span className="text-green-600">(Included)</span>}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2 border rounded-md p-3 cursor-pointer hover:bg-muted/50 transition-colors"
                        onClick={() => setWriterType("human")}
                      >
                        <input
                          type="radio"
                          id="human-writer"
                          name="writer-type"
                          checked={writerType === "human"}
                          onChange={() => setWriterType("human")}
                          className="h-4 w-4 text-primary"
                        />
                        <div className="ml-2">
                          <Label htmlFor="human-writer" className="font-medium cursor-pointer">Human Writer</Label>
                          <p className="text-xs text-muted-foreground">Premium quality, expert writer (+€25)</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2 border rounded-md p-3 cursor-pointer hover:bg-muted/50 transition-colors"
                        onClick={() => setWriterType("own")}
                      >
                        <input
                          type="radio"
                          id="own-content"
                          name="writer-type"
                          checked={writerType === "own"}
                          onChange={() => setWriterType("own")}
                          className="h-4 w-4 text-primary"
                        />
                        <div className="ml-2">
                          <Label htmlFor="own-content" className="font-medium cursor-pointer">Own Content</Label>
                          <p className="text-xs text-muted-foreground">Provide your own content (Free)</p>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  {/* Own Content Upload/Input */}
                  {writerType === "own" && (
                    <div className="space-y-2 border rounded-md p-4 bg-muted/20">
                      <Label htmlFor="ownContent" className="font-medium">Your Content</Label>
                      <Textarea
                        id="ownContent"
                        value={ownContent}
                        onChange={(e) => setOwnContent(e.target.value)}
                        placeholder="Paste your article content here..."
                        rows={6}
                        className="resize-none"
                      />
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                          <FileText className="h-4 w-4" />
                          <span>Or upload a document</span>
                        </div>
                        <Button type="button" variant="outline" size="sm" className="flex items-center space-x-1">
                          <Upload className="h-4 w-4 mr-1" />
                          <span>Upload</span>
                        </Button>
                      </div>
                    </div>
                  )}
                  
                  {/* AI Content Preview */}
                  {writerType === "ai" && showAiPreview && (
                    <div className="space-y-2 border rounded-md p-4 bg-green-50">
                      <div className="flex items-center justify-between">
                        <Label className="font-medium">AI Generated Content Preview</Label>
                        <span className="text-xs text-green-600 font-medium">Ready for approval</span>
                      </div>
                      <div className="bg-white p-3 rounded border text-sm max-h-60 overflow-y-auto">
                         {!isLoading ? (
                           <>
                             {aiContentVariations[(aiContentVersion - 1) % aiContentVariations.length].paragraphs.map((paragraph, index) => (
                               <p key={index} className={index > 0 ? "mt-2" : ""}>
                                 {paragraph.includes("[anchorText]") ? (
                                   <>
                                     {paragraph.split("[anchorText]")[0]}
                                     <a href="#" className="text-blue-600 hover:underline">
                                       {formData.anchorText || "your anchor text"}
                                     </a>
                                     {paragraph.split("[anchorText]")[1]}
                                   </>
                                 ) : (
                                   paragraph
                                 )}
                               </p>
                             ))}
                           </>
                         ) : (
                           <div className="flex items-center justify-center py-8">
                             <Loader2 className="h-8 w-8 animate-spin text-primary" />
                             <span className="ml-2">Regenerating content...</span>
                           </div>
                         )}
                       </div>
                      <div className="flex justify-end space-x-2">
                        <Button 
                           type="button" 
                           variant="outline" 
                           size="sm" 
                           onClick={() => {
                             setIsLoading(true);
                             // Simulate regenerating content with a different text
                             setTimeout(() => {
                               // Update to next content version (cycle through variations)
                               setAiContentVersion((prev) => (prev % aiContentVariations.length) + 1);
                               setIsLoading(false);
                             }, 1000);
                           }}
                         >
                           Regenerate
                         </Button>
                        <Button type="button" size="sm" className="bg-green-600 hover:bg-green-700" onClick={handleSubmit}>
                          Approve & Continue
                        </Button>
                      </div>
                    </div>
                  )}
                  
                  {/* Content Review Option */}
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="reviewContent"
                      checked={reviewContent}
                      onCheckedChange={(checked) =>
                        setReviewContent(checked as boolean)
                      }
                    />
                    <Label
                      htmlFor="reviewContent"
                      className="text-sm font-normal"
                    >
                      Review content before publishing (+€20)
                    </Label>
                  </div>
                </div>
              </form>
            </CardContent>
            <CardFooter className="flex flex-col items-start">
              <div className="mb-4 w-full">
                <div className="flex justify-between font-medium">
                  <span>Base Price:</span>
                  <span>€{publisher.pricePerLink}</span>
                </div>
                <div className="flex justify-between font-medium">
                  <span>Writer ({writerType === "ai" ? "AI" : (writerType === "human" ? "Human" : "Own Content")}):</span>
                  <span>
                    {writerType === "own" ? (
                      <span className="text-green-600">Free</span>
                    ) : writerType === "ai" && publisher.includesAiWriting ? (
                      <span className="text-green-600">Included</span>
                    ) : (
                      <span>€{writerType === "ai" ? 5 : 25}</span>
                    )}
                  </span>
                </div>
                {reviewContent && (
                  <div className="flex justify-between font-medium">
                    <span>Content Review:</span>
                    <span>€20</span>
                  </div>
                )}
                <div className="flex justify-between font-bold mt-2 pt-2 border-t">
                  <span>Total:</span>
                  <span>
                    €{publisher.pricePerLink + 
                      (writerType === "own" ? 0 : (writerType === "ai" && publisher.includesAiWriting ? 0 : (writerType === "ai" ? 5 : 25))) + 
                      (reviewContent ? 20 : 0)}
                  </span>
                </div>
              </div>
              <Button
                type="submit"
                form="orderForm"
                className="w-full"
                disabled={isLoading || (writerType === "own" && !ownContent.trim())}
              >
                {isLoading ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : null}
                {isLoading ? "Processing..." : (writerType === "ai" && !showAiPreview ? "Generate AI Content" : "Place Order")}
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
}
