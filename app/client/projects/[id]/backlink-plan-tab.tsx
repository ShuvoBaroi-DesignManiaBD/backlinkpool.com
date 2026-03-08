"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Loader2, Wand2, DollarSign, Target, TrendingUp, AlertTriangle, Calendar, CheckCircle } from "lucide-react";
import { generateLinkPlan, generateAndAddToCart } from "@/app/actions/backlinks-plan";
import { toast } from "sonner";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ShoppingCart } from "lucide-react";
import { useRouter } from "next/navigation";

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

  useEffect(() => {
    if (initialPlan) {
      setGapPlan(initialPlan);
    }
  }, [initialPlan]);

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
        params.set("domain", `Monthly Plan - Month ${monthData.month}`);
        params.set("price", monthData.cost.toString());
        params.set("type", "link-insertion");
        params.set("projectId", project.id);
        
        router.push(`/client/orders/create?${params.toString()}`);
    } catch (error) {
        console.error(error);
        toast.error("Failed to navigate to order page");
        setAddingToCart(null);
    }
  };

  return (
    <div className="space-y-6">
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="gap-analysis">Competitor Gap Analysis</TabsTrigger>
          <TabsTrigger value="orders-confirm">Orders to confirm</TabsTrigger>
        </TabsList>

        {/* Tab 1: Competitor Gap Analysis */}
        <TabsContent value="gap-analysis" className="space-y-6">
          <Card>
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
          </Card>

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
                <CardHeader>
                    <CardTitle>Monthly Schedule</CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Month</TableHead>
                                <TableHead>Links</TableHead>
                                <TableHead>Guest posts</TableHead>
                                <TableHead>Cost</TableHead>
                                <TableHead>Strategy</TableHead>
                                <TableHead>Expected Outcome</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {gapPlan.monthly_plan?.map((m: any, i: number) => (
                                <TableRow key={i}>
                                    <TableCell className="font-bold">Month {m.month}</TableCell>
                                    <TableCell>{m.links_count}</TableCell>
                                    <TableCell>{m.guest_posts_count}</TableCell>
                                    <TableCell>${m.cost}</TableCell>
                                    <TableCell>{m.focus_strategy}</TableCell>
                                    <TableCell className="text-muted-foreground text-sm">{m.expected_outcome}</TableCell>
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
        </TabsContent>

        {/* Tab 2: Orders to confirm */}
        <TabsContent value="orders-confirm" className="space-y-6">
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
                                     <TableCell>{m.guest_posts_count} Guest posts</TableCell>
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
        </TabsContent>
      </Tabs>
    </div>
  );
}
