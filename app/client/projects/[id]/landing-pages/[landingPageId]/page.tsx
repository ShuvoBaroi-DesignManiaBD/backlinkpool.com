"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  ExternalLink,
  RefreshCw,
  Clock,
  Search,
  FileText,
  Globe,
  AlertTriangle,
  CheckCircle,
  XCircle,
  MoreHorizontal,
  ShoppingCart,
  Info,
  Check,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { createBClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCart } from "@/app/client/components/cart-provider";

export default function LandingPageDetails() {
  const params = useParams();
  const projectId = params.id as string;
  const landingPageId = params.landingPageId as string;
  const { refreshCart } = useCart();

  const [page, setPage] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [addingToCart, setAddingToCart] = useState<string | null>(null);
  const supabase = createBClient();

  // Backlink Suggestions State
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const [categoryCode, setCategoryCode] = useState("13418"); // Default: Business & Industrial
  
  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    setCurrentPage(1);
  }, [suggestions]);

  const totalPages = Math.ceil(suggestions.length / itemsPerPage);
  const paginatedSuggestions = suggestions.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const formatEtv = (num: number) => {
    if (num === null || num === undefined) return "N/A";
    return new Intl.NumberFormat('en-US', {
      notation: "compact",
      maximumFractionDigits: 1
    }).format(num);
  };

  const getSpamScoreColor = (score: number) => {
    if (score <= 30) return "bg-green-100 text-green-800 border-green-200 hover:bg-green-100"; // Good
    if (score <= 60) return "bg-orange-100 text-orange-800 border-orange-200 hover:bg-orange-100"; // Medium
    return "bg-red-100 text-red-800 border-red-200 hover:bg-red-100"; // Bad
  };

  const fetchPageDetails = async () => {
    try {
      const { data, error } = await supabase
        .from("project_landing_pages")
        .select("*")
        .eq("id", landingPageId)
        .single();
      if (error) throw error;
      setPage(data);
    } catch (error) {
      console.error("Error fetching page details:", error);
      toast.error("Failed to load page details");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (landingPageId) fetchPageDetails();
  }, [landingPageId]);

  const fetchSuggestions = async () => {
    try {
      setLoadingSuggestions(true);
      const now = new Date();
      const oneMonthAgo = new Date();
      oneMonthAgo.setMonth(now.getMonth() - 1);
      
      const formatDate = (date: Date) => date.toISOString().split('T')[0];

      const response = await fetch("/api/top-websites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category_code: parseInt(categoryCode),
          first_date: formatDate(oneMonthAgo),
          second_date: formatDate(now),
          topN: 20
        }),
      });

      if (!response.ok) throw new Error("Failed to fetch suggestions");
      const data = await response.json();
      setSuggestions(data.domains || []);
    } catch (error) {
      console.error("Error fetching suggestions:", error);
      toast.error("Failed to load backlink suggestions");
    } finally {
      setLoadingSuggestions(false);
    }
  };

  useEffect(() => {
    fetchSuggestions();
  }, [categoryCode]);

  const handleRefreshAnalysis = async () => {
    if (!page) return;
    try {
      setRefreshing(true);
      const urlObj = new URL(page.url);
      const response = await fetch("/api/page-analysis", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          domain: urlObj.hostname,
          landingPageUrl: page.url,
          budget: page.budget,
        }),
      });

      if (!response.ok) throw new Error("Analysis failed");
      const result = await response.json();

      if (result.seo_data) {
        const { error } = await supabase
          .from("project_landing_pages")
          .update({
            title_tag: result.seo_data.title,
            meta_description: result.seo_data.description,
            h1_tag: result.seo_data.h1,
            load_time: result.seo_data.load_time
              ? parseFloat(result.seo_data.load_time)
              : null,
            seo_score: result.seo_data.score
              ? Math.round(result.seo_data.score)
              : 0,
            internal_links_count: result.seo_data.internal_links_count || 0,
            external_links_count: result.seo_data.external_links_count || 0,
            broken_resources: result.seo_data.broken_resources || false,
            broken_links: result.seo_data.broken_links || false,
            duplicate_title: result.seo_data.duplicate_title || false,
            duplicate_description:
              result.seo_data.duplicate_description || false,
            duplicate_content: result.seo_data.duplicate_content || false,
            size: result.seo_data.size || 0,
            analysis_status: "completed",
            updated_at: new Date().toISOString(),
          })
          .eq("id", landingPageId);
        if (error) throw error;
        toast.success("Analysis updated successfully");
        fetchPageDetails();
      } else {
        toast.warning("No SEO data returned");
      }
    } catch (error) {
      console.error("Error refreshing analysis:", error);
      toast.error("Failed to refresh analysis");
    } finally {
      setRefreshing(false);
    }
  };

  if (loading) return <div className="p-8 text-center">Loading...</div>;
  if (!page) return <div className="p-8 text-center">Page Not Found</div>;

  const handleAddToCart = async (item: any, type: string, price: number, isPro: boolean = false) => {
    try {
      const key = `${item.domain}-${type}-${isPro ? 'pro' : 'std'}`;
      setAddingToCart(key);
      
      const response = await fetch('/api/cart/add', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          projectId,
          landingPageId,
          domain: item.domain,
          productType: type,
          price,
          isPro,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to add to cart');
      }

      await refreshCart();
      toast.success('Added to cart');
    } catch (error) {
      console.error('Error adding to cart:', error);
      toast.error('Failed to add to cart');
    } finally {
      setAddingToCart(null);
    }
  };

  const getScoreStatus = (score: number) => {
    if (!score && score !== 0)
      return { label: "Pending", color: "bg-gray-100 text-gray-800" };
    if (score >= 90)
      return {
        label: "Excellent",
        color: "bg-green-100 text-green-800 border-green-200",
      };
    if (score >= 80)
      return {
        label: "Good",
        color: "bg-blue-100 text-blue-800 border-blue-200",
      };
    return { label: "Bad", color: "bg-red-100 text-red-800 border-red-200" };
  };

  const scoreStatus = getScoreStatus(page.seo_score);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" asChild>
            <Link href={`/client/projects/${projectId}`}>
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{page.name}</h1>
            <div className="flex items-center text-muted-foreground">
              <Globe className="h-4 w-4 mr-1" />
              <a
                href={page.url}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:underline flex items-center"
              >
                {page.url} <ExternalLink className="h-3 w-3 ml-1" />
              </a>
            </div>
          </div>
        </div>
        <Button onClick={handleRefreshAnalysis} disabled={refreshing}>
          <RefreshCw
            className={`h-4 w-4 mr-2 ${refreshing ? "animate-spin" : ""}`}
          />
          {refreshing ? "Analyzing..." : "Refresh Analysis"}
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              SEO Score
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="text-3xl font-bold">
                {page.seo_score || 0}/100
              </div>
              <span
                className={`px-2 py-1 rounded-full text-xs font-medium border ${scoreStatus.color}`}
              >
                {scoreStatus.label}
              </span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Load Time
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-muted-foreground" />
              <div className="text-3xl font-bold">
                {page.load_time ? `${page.load_time}s` : "N/A"}
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Page Size
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {page.size ? `${(page.size / 1024).toFixed(1)} KB` : "0 KB"}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Budget
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              ${page.budget?.toFixed(2) || "0.00"}
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="suggestions" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="suggestions">Backlink Suggestions</TabsTrigger>
          <TabsTrigger value="seo">SEO Details</TabsTrigger>
          <TabsTrigger value="health">Health</TabsTrigger>
        </TabsList>

        <TabsContent value="suggestions">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                    <CardTitle>Top Websites</CardTitle>
                    <CardDescription>
                        Explore top domains based on your category
                    </CardDescription>
                </div>
                <div className="w-[200px]">
                  <Select value={categoryCode} onValueChange={setCategoryCode}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select Category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="13418">Business & Industrial</SelectItem>
                      <SelectItem value="13419">Internet & Telecom</SelectItem>
                      <SelectItem value="13420">Computers & Electronics</SelectItem>
                      <SelectItem value="13421">Arts & Entertainment</SelectItem>
                      <SelectItem value="13422">Finance</SelectItem>
                      <SelectItem value="13423">Health</SelectItem>
                      <SelectItem value="13424">Shopping</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {loadingSuggestions ? (
                <div className="text-center py-8 text-muted-foreground">Loading suggestions...</div>
              ) : suggestions.length > 0 ? (
                <>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Domain</TableHead>
                      <TableHead>Organic ETV</TableHead>
                      <TableHead>Spam Score</TableHead>
                      <TableHead>Rank</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paginatedSuggestions.map((item, index) => (
                      <TableRow key={index}>
                        <TableCell className="font-medium">
                          <a 
                            href={`https://${item.domain}`} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="flex items-center hover:underline text-blue-600"
                          >
                            {item.domain} <ExternalLink className="h-3 w-3 ml-1" />
                          </a>
                        </TableCell>
                        <TableCell>{formatEtv(item.organic_etv)}</TableCell>
                        <TableCell>
                          {item.spam_score !== null ? (
                             <Badge 
                               variant="outline" 
                               className={getSpamScoreColor(item.spam_score)}
                             >
                               {item.spam_score}
                             </Badge>
                          ) : "N/A"}
                        </TableCell>
                        <TableCell>{item.rank || "N/A"}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Button size="sm" className="bg-primary hover:bg-primary/90 text-primary-foreground" asChild>
                              <Link href={`/client/orders/create?domain=${item.domain}&price=42&type=article-posting&projectId=${projectId}`}>
                                Buy Post
                              </Link>
                            </Button>
                            
                            <Dialog>
                              <DialogTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full bg-primary/10 text-primary hover:bg-primary/20">
                                  <MoreHorizontal className="h-4 w-4" />
                                </Button>
                              </DialogTrigger>
                              <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                                <DialogHeader>
                                  <DialogTitle>Available products</DialogTitle>
                                </DialogHeader>
                                
                                <div className="mt-4">
                                  <Tabs defaultValue="article-posting" className="w-full">
                                    <TabsList className="w-auto inline-flex h-auto p-0 bg-transparent border-b rounded-none gap-6">
                                      <TabsTrigger 
                                        value="article-posting"
                                        className="data-[state=active]:bg-white data-[state=active]:text-primary data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:shadow-none rounded-none px-4 py-2 h-auto bg-transparent border-b-2 border-transparent"
                                      >
                                        <div className="flex items-center gap-2">
                                          <Info className="h-4 w-4" />
                                          <span>Article Posting $42.00</span>
                                        </div>
                                      </TabsTrigger>
                                      <TabsTrigger 
                                        value="link-insertion"
                                        className="data-[state=active]:bg-white data-[state=active]:text-primary data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:shadow-none rounded-none px-4 py-2 h-auto bg-transparent border-b-2 border-transparent"
                                      >
                                        <div className="flex items-center gap-2">
                                          <Info className="h-4 w-4" />
                                          <span>Link Insertion $72.00</span>
                                        </div>
                                      </TabsTrigger>
                                    </TabsList>

                                    <TabsContent value="article-posting" className="mt-6 space-y-6">
                                      {/* Standard Option */}
                                      <div className="border rounded-lg p-6 space-y-4">
                                        <div className="flex justify-between items-start">
                                          <div>
                                            <h3 className="font-semibold text-lg">Article Posting</h3>
                                            <div className="flex items-baseline gap-4 mt-1">
                                              <span className="text-2xl font-bold">$42.00</span>
                                              <span className="text-sm text-muted-foreground">Content placement</span>
                                              <span className="text-2xl font-bold ml-4">$45.00</span>
                                              <span className="text-sm text-muted-foreground">Writing & placement</span>
                                            </div>
                                            <div className="flex gap-2 mt-3">
                                              <Badge variant="outline" className="text-primary border-primary/20 bg-primary/5 hover:bg-primary/10 cursor-pointer">
                                                {item.domain}/improve-emp... <ExternalLink className="h-3 w-3 ml-1" />
                                              </Badge>
                                              <Badge variant="outline" className="text-primary border-primary/20 bg-primary/5 hover:bg-primary/10 cursor-pointer">
                                                {item.domain}/oilstainlab... <ExternalLink className="h-3 w-3 ml-1" />
                                              </Badge>
                                            </div>
                                          </div>
                                          <div className="flex gap-2">
                                            <Button className="bg-primary hover:bg-primary/90" asChild>
                                              <Link href={`/client/orders/create?domain=${item.domain}&price=42&type=article-posting&projectId=${projectId}`}>
                                                Buy Post
                                              </Link>
                                            </Button>
                                            <Button 
                                              variant="outline" 
                                              size="icon" 
                                              className="text-primary border-primary hover:bg-primary/5"
                                              onClick={() => handleAddToCart(item, 'article-posting', 42, false)}
                                              disabled={addingToCart === `${item.domain}-article-posting-std`}
                                            >
                                              {addingToCart === `${item.domain}-article-posting-std` ? (
                                                <Loader2 className="h-4 w-4 animate-spin" />
                                              ) : (
                                                <ShoppingCart className="h-4 w-4" />
                                              )}
                                            </Button>
                                          </div>
                                        </div>
                                        
                                        <div className="flex flex-wrap gap-2 text-xs">
                                          <span className="bg-gray-100 px-2 py-1 rounded">Min words: 500 words</span>
                                          <span className="bg-gray-100 px-2 py-1 rounded">Max links 3</span>
                                          <span className="bg-green-100 text-green-800 px-2 py-1 rounded">Link attribution type: Dofollow</span>
                                          <span className="bg-green-100 text-green-800 px-2 py-1 rounded">Marked &quot;Sponsored by&quot; No</span>
                                        </div>
                                        
                                        <Accordion type="single" collapsible className="w-full">
                                          <AccordionItem value="requirements" className="border-none">
                                            <AccordionTrigger className="text-sm text-muted-foreground hover:no-underline py-2 justify-start gap-1">
                                              Requirements
                                            </AccordionTrigger>
                                            <AccordionContent className="text-sm text-muted-foreground">
                                              <p className="font-medium mb-1">Platform requirements:</p>
                                              <p>All articles must be 100% unique and not less than 500 words. (no duplicate contents)</p>
                                            </AccordionContent>
                                          </AccordionItem>
                                        </Accordion>
                                      </div>

                                      {/* PRO Option */}
                                      <div className="border rounded-lg p-6 space-y-4 bg-gray-50/50">
                                        <div className="flex justify-between items-start">
                                          <div>
                                            <div className="flex items-center gap-2">
                                              <h3 className="font-semibold text-lg">Article Posting</h3>
                                              <Badge className="bg-green-100 text-green-800 border-green-200 hover:bg-green-100">PRO</Badge>
                                              <Info className="h-3 w-3 text-muted-foreground" />
                                            </div>
                                            <div className="flex items-baseline gap-4 mt-1">
                                              <span className="text-2xl font-bold">$115.49</span>
                                              <span className="text-sm text-muted-foreground">Content placement</span>
                                            </div>
                                          </div>
                                          <div className="flex gap-2">
                                            <Button className="bg-primary hover:bg-primary/90" asChild>
                                              <Link href={`/client/orders/create?domain=${item.domain}&price=115.49&type=article-posting&projectId=${projectId}`}>
                                                Buy Post
                                              </Link>
                                            </Button>
                                            <Button 
                                              variant="outline" 
                                              size="icon" 
                                              className="text-primary border-primary hover:bg-primary/5"
                                              onClick={() => handleAddToCart(item, 'article-posting', 115.49, true)}
                                              disabled={addingToCart === `${item.domain}-article-posting-pro`}
                                            >
                                              {addingToCart === `${item.domain}-article-posting-pro` ? (
                                                <Loader2 className="h-4 w-4 animate-spin" />
                                              ) : (
                                                <ShoppingCart className="h-4 w-4" />
                                              )}
                                            </Button>
                                          </div>
                                        </div>
                                        
                                        <div className="flex flex-wrap gap-2 text-xs">
                                          <span className="bg-gray-100 px-2 py-1 rounded">Min words: 500 words</span>
                                          <span className="bg-gray-100 px-2 py-1 rounded">Max links 1</span>
                                          <span className="bg-green-100 text-green-800 px-2 py-1 rounded">Link attribution type: Dofollow</span>
                                          <span className="bg-green-100 text-green-800 px-2 py-1 rounded">Marked &quot;Sponsored by&quot; No</span>
                                        </div>
                                        
                                        <Accordion type="single" collapsible className="w-full">
                                          <AccordionItem value="requirements" className="border-none">
                                            <AccordionTrigger className="text-sm text-muted-foreground hover:no-underline py-2 justify-start gap-1">
                                              Requirements
                                            </AccordionTrigger>
                                            <AccordionContent className="text-sm text-muted-foreground">
                                              <p className="font-medium mb-1">Platform requirements:</p>
                                              <p>All articles must be 100% unique and not less than 500 words. (no duplicate contents)</p>
                                            </AccordionContent>
                                          </AccordionItem>
                                        </Accordion>
                                      </div>
                                    </TabsContent>

                                    <TabsContent value="link-insertion" className="mt-6">
                                      <div className="border rounded-lg p-6 space-y-4">
                                        <div className="flex justify-between items-start">
                                          <div>
                                            <h3 className="font-semibold text-lg">Link Insertion</h3>
                                            <div className="flex items-baseline gap-4 mt-1">
                                              <span className="text-2xl font-bold">$72.00</span>
                                              <span className="text-sm text-muted-foreground">Link Insertion</span>
                                            </div>
                                            <div className="flex gap-2 mt-3">
                                              <Badge variant="outline" className="text-primary border-primary/20 bg-primary/5 hover:bg-primary/10 cursor-pointer">
                                                {item.domain}/author/shab... <ExternalLink className="h-3 w-3 ml-1" />
                                              </Badge>
                                            </div>
                                          </div>
                                          <div className="flex gap-2">
                                            <Button className="bg-primary hover:bg-primary/90" asChild>
                                              <Link href={`/client/orders/create?domain=${item.domain}&price=72&type=link-insertion&projectId=${projectId}`}>
                                                Buy Link Insertion
                                              </Link>
                                            </Button>
                                            <Button 
                                              variant="outline" 
                                              size="icon" 
                                              className="text-primary border-primary hover:bg-primary/5"
                                              onClick={() => handleAddToCart(item, 'link-insertion', 72, false)}
                                              disabled={addingToCart === `${item.domain}-link-insertion-std`}
                                            >
                                              {addingToCart === `${item.domain}-link-insertion-std` ? (
                                                <Loader2 className="h-4 w-4 animate-spin" />
                                              ) : (
                                                <ShoppingCart className="h-4 w-4" />
                                              )}
                                            </Button>
                                          </div>
                                        </div>
                                        
                                        <div className="flex flex-wrap gap-2 text-xs">
                                          <span className="bg-green-100 text-green-800 px-2 py-1 rounded">Link attribution type: Dofollow</span>
                                          <span className="bg-green-100 text-green-800 px-2 py-1 rounded">Marked &quot;Sponsored by&quot; No</span>
                                        </div>
                                        
                                        <Accordion type="single" collapsible className="w-full">
                                          <AccordionItem value="requirements" className="border-none">
                                            <AccordionTrigger className="text-sm text-muted-foreground hover:no-underline py-2 justify-start gap-1">
                                              Requirements
                                            </AccordionTrigger>
                                            <AccordionContent className="text-sm text-muted-foreground">
                                              <p className="font-medium mb-1">Platform requirements:</p>
                                              <p>All articles must be 100% unique and not less than 500 words. (no duplicate contents)</p>
                                            </AccordionContent>
                                          </AccordionItem>
                                        </Accordion>
                                      </div>
                                    </TabsContent>
                                  </Tabs>
                                </div>
                              </DialogContent>
                            </Dialog>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                
                {/* Pagination Controls */}
                {suggestions.length > itemsPerPage && (
                  <div className="flex items-center justify-end space-x-2 py-4">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                      disabled={currentPage === 1}
                    >
                      Previous
                    </Button>
                    <div className="text-sm text-muted-foreground">
                      Page {currentPage} of {totalPages}
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                      disabled={currentPage === totalPages}
                    >
                      Next
                    </Button>
                  </div>
                )}
                </>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  No suggestions found. Try changing the category.
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="seo">
          <Card>
            <CardHeader>
              <CardTitle>On-Page SEO Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-2">
                <div className="flex items-center gap-2 font-medium">
                  <Search className="h-4 w-4 text-blue-500" /> Title Tag
                </div>
                <div className="bg-muted/50 p-3 rounded-md text-sm">
                  {page.title_tag || (
                    <span className="text-muted-foreground italic">
                      No title tag
                    </span>
                  )}
                </div>
              </div>
              <Separator />
              <div className="grid gap-2">
                <div className="flex items-center gap-2 font-medium">
                  <FileText className="h-4 w-4 text-green-500" /> Meta Description
                </div>
                <div className="bg-muted/50 p-3 rounded-md text-sm">
                  {page.meta_description || (
                    <span className="text-muted-foreground italic">
                      No meta description
                    </span>
                  )}
                </div>
              </div>
              <Separator />
              <div className="grid gap-2">
                <div className="flex items-center gap-2 font-medium">
                  <span className="bg-primary/10 text-primary px-1.5 rounded text-xs font-bold">
                    H1
                  </span>{" "}
                  H1 Heading
                </div>
                <div className="bg-muted/50 p-3 rounded-md text-sm">
                  {page.h1_tag || (
                    <span className="text-muted-foreground italic">
                      No H1 tag
                    </span>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="health">
          <Card>
            <CardHeader>
              <CardTitle>Health Checks & Metrics</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-muted/30 rounded-lg text-center">
                  <div className="text-2xl font-bold text-blue-600">
                    {page.internal_links_count || 0}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Internal Links
                  </div>
                </div>
                <div className="p-4 bg-muted/30 rounded-lg text-center">
                  <div className="text-2xl font-bold text-purple-600">
                    {page.external_links_count || 0}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    External Links
                  </div>
                </div>
              </div>

              <Separator className="my-2" />

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Broken Links</span>
                  {page.broken_links ? (
                    <Badge
                      variant="destructive"
                      className="flex items-center gap-1"
                    >
                      <AlertTriangle className="h-3 w-3" /> Found
                    </Badge>
                  ) : (
                    <Badge
                      variant="outline"
                      className="text-green-600 border-green-200 bg-green-50 flex items-center gap-1"
                    >
                      <CheckCircle className="h-3 w-3" /> Passed
                    </Badge>
                  )}
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Broken Resources</span>
                  {page.broken_resources ? (
                    <Badge
                      variant="destructive"
                      className="flex items-center gap-1"
                    >
                      <AlertTriangle className="h-3 w-3" /> Found
                    </Badge>
                  ) : (
                    <Badge
                      variant="outline"
                      className="text-green-600 border-green-200 bg-green-50 flex items-center gap-1"
                    >
                      <CheckCircle className="h-3 w-3" /> Passed
                    </Badge>
                  )}
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Duplicate Title</span>
                  {page.duplicate_title ? (
                    <Badge
                      variant="destructive"
                      className="flex items-center gap-1"
                    >
                      <AlertTriangle className="h-3 w-3" /> Found
                    </Badge>
                  ) : (
                    <Badge
                      variant="outline"
                      className="text-green-600 border-green-200 bg-green-50 flex items-center gap-1"
                    >
                      <CheckCircle className="h-3 w-3" /> Passed
                    </Badge>
                  )}
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">
                    Duplicate Description
                  </span>
                  {page.duplicate_description ? (
                    <Badge
                      variant="destructive"
                      className="flex items-center gap-1"
                    >
                      <AlertTriangle className="h-3 w-3" /> Found
                    </Badge>
                  ) : (
                    <Badge
                      variant="outline"
                      className="text-green-600 border-green-200 bg-green-50 flex items-center gap-1"
                    >
                      <CheckCircle className="h-3 w-3" /> Passed
                    </Badge>
                  )}
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Duplicate Content</span>
                  {page.duplicate_content ? (
                    <Badge
                      variant="destructive"
                      className="flex items-center gap-1"
                    >
                      <AlertTriangle className="h-3 w-3" /> Found
                    </Badge>
                  ) : (
                    <Badge
                      variant="outline"
                      className="text-green-600 border-green-200 bg-green-50 flex items-center gap-1"
                    >
                      <CheckCircle className="h-3 w-3" /> Passed
                    </Badge>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
