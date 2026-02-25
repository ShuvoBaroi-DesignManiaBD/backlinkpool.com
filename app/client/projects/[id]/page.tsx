"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/components/auth-provider";
import { createBClient } from "@/lib/supabase/client";
import {
  getBacklinksForProject,
  getAverageDA,
  getDoFollowPercentage,
} from "@/lib/mock-backlinks";
import {
  TrendingUp,
  Globe,
  ExternalLink,
  ExternalLinkIcon,
  CheckCircle,
  XCircle,
  Calendar,
  Store,
  FileText,
  Plus,
  Trash2,
  DollarSign,
  ArrowLeft,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { toast } from "sonner";

interface LandingPage {
  id: string;
  url: string;
  created_at: string;
  budget?: number;
  name?: string;
  seo_score?: number;
}

interface Competitor {
  id: string;
  domain: string;
  domain_authority: number;
  backlinks_count: number;
  spam_score: number;
  avg_traffic: number;
}

export default function ProjectDetailsPage() {
  const { user } = useAuth();
  const params = useParams();
  const router = useRouter();
  const projectId = params.id as string;
  console.log("ProjectDetailsPage mounted, projectId:", projectId);
  const [project, setProject] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [landingPages, setLandingPages] = useState<LandingPage[]>([]);
  const [competitors, setCompetitors] = useState<Competitor[]>([]);
  const [isLandingPageDialogOpen, setIsLandingPageDialogOpen] = useState(false);
  const [newLandingPageUrl, setNewLandingPageUrl] = useState("");
  const [newLandingPageName, setNewLandingPageName] = useState("");
  const [newLandingPageBudget, setNewLandingPageBudget] = useState("");
  const [saving, setSaving] = useState(false);
  const [totalExpense, setTotalExpense] = useState(0);
  
  const supabase = createBClient();

  useEffect(() => {
    async function fetchProjectData() {
      if (!user || !projectId) return;

      try {
        // Fetch project details
        const { data: projectData, error: projectError } = await supabase
          .from("projects")
          .select("*")
          .eq("id", projectId)
          .single();

        if (projectError) throw projectError;

        if (projectData) {
          const mappedProject = {
            ...projectData,
            domainAuthority: projectData.domain_authority || 0,
            initialDomainAuthority: projectData.domain_authority || 0, // Fallback if initial not tracked separately
            spamScore: projectData.spam_score || 0,
            backlinksCount: projectData.backlinks_count || 0,
            budget: projectData.budget || 0,
            domainAuthorityHistory: [
              {
                date: new Date(projectData.created_at).toLocaleDateString(),
                value: projectData.domain_authority || 0,
              },
            ],
          };
          setProject(mappedProject);
        }

        // Calculate Total Expense from Orders
        const { data: ordersData, error: ordersError } = await supabase
          .from("orders")
          .select("price")
          .eq("project_id", projectId);
          // Optionally filter by status if needed, e.g., .neq("status", "Rejected")

        if (!ordersError && ordersData) {
          const expense = ordersData.reduce((sum, order) => sum + (Number(order.price) || 0), 0);
          setTotalExpense(expense);
        }

        // Fetch landing pages
        const { data: lpData, error: lpError } = await supabase
          .from("project_landing_pages")
          .select("*")
          .eq("project_id", projectId)
          .order("created_at", { ascending: false });

        if (!lpError && lpData) {
          setLandingPages(lpData);
        }

        // Fetch competitors
        const { data: compData, error: compError } = await supabase
          .from("project_competitors")
          .select("*")
          .eq("project_id", projectId)
          .order("domain_authority", { ascending: false })
          .limit(20);

        if (!compError && compData) {
          setCompetitors(compData);
        }

      } catch (error) {
        console.error("Error fetching project:", error);
        toast.error("Failed to load project details");
      } finally {
        setLoading(false);
      }
    }

    fetchProjectData();
  }, [user, projectId, supabase]);

  const handleAddLandingPage = async () => {
    if (!newLandingPageUrl) return;

    try {
      setSaving(true);
      
      // Construct full URL logic
      let url = newLandingPageUrl.trim();
      // Remove protocol and www from project domain for cleaner comparison/construction
      const cleanProjectDomain = project.domain.replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/$/, '');
      
      if (url.startsWith("/")) {
        // Handle absolute path from root: /path -> https://domain.com/path
        url = `https://${cleanProjectDomain}${url}`;
      } else if (!url.startsWith("http")) {
        // Handle incomplete URLs
        if (url.includes(cleanProjectDomain)) {
          // e.g. "example.com/page" -> "https://example.com/page"
          url = `https://${url}`;
        } else {
          // e.g. "page" -> "https://example.com/page"
          url = `https://${cleanProjectDomain}/${url}`;
        }
      }

      // Check if URL belongs to project domain
      try {
        const urlObj = new URL(url);
        // We use include because subdomain might be involved or www vs non-www
        if (!urlObj.hostname.includes(cleanProjectDomain)) {
          toast.error(`URL must belong to the project domain: ${cleanProjectDomain}`);
          setSaving(false);
          return;
        }
      } catch (e) {
        // If URL parsing fails, stop
        toast.error("Invalid URL format");
        setSaving(false);
        return;
      }

      // Trigger On-Page Analysis via API
      let analysisResult: any = null;
      try {
        const analysisResponse = await fetch('/api/page-analysis', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            domain: project.domain,
            landingPageUrl: url,
            budget: newLandingPageBudget ? parseFloat(newLandingPageBudget) : 0,
            // Optionally pass serp_task_id if available to trigger AI summary
          })
        });
        
        if (analysisResponse.ok) {
           analysisResult = await analysisResponse.json();
        }
      } catch (apiError) {
        console.error("Analysis API failed:", apiError);
      }

      // Prepare insert data
      const insertData: any = {
        project_id: projectId,
        url: url,
        name: newLandingPageName || url, 
        budget: newLandingPageBudget ? parseFloat(newLandingPageBudget) : 0,
        analysis_status: analysisResult?.onpage?.id ? 'completed' : 'pending'
      };

      // If we got SEO data, add it
      if (analysisResult?.seo_data) {
        insertData.title_tag = analysisResult.seo_data.title;
        insertData.meta_description = analysisResult.seo_data.description;
        insertData.h1_tag = analysisResult.seo_data.h1;
        insertData.load_time = analysisResult.seo_data.load_time ? parseFloat(analysisResult.seo_data.load_time) : null;
        insertData.seo_score = analysisResult.seo_data.score ? Math.round(analysisResult.seo_data.score) : 0;
        
        // Add new metrics
        insertData.internal_links_count = analysisResult.seo_data.internal_links_count || 0;
        insertData.external_links_count = analysisResult.seo_data.external_links_count || 0;
        insertData.broken_resources = analysisResult.seo_data.broken_resources || false;
        insertData.broken_links = analysisResult.seo_data.broken_links || false;
        insertData.duplicate_title = analysisResult.seo_data.duplicate_title || false;
        insertData.duplicate_description = analysisResult.seo_data.duplicate_description || false;
        insertData.duplicate_content = analysisResult.seo_data.duplicate_content || false;
        insertData.size = analysisResult.seo_data.size || 0;
      }

      const { data, error } = await supabase
        .from("project_landing_pages")
        .insert(insertData)
        .select()
        .single();

      if (error) throw error;

      setLandingPages([data, ...landingPages]);
      setNewLandingPageUrl("");
      setNewLandingPageName("");
      setNewLandingPageBudget("");
      setIsLandingPageDialogOpen(false);
      toast.success(analysisResult?.seo_data ? "Landing page added with SEO data" : "Landing page added (analysis pending)");
    } catch (error) {
      console.error("Error adding landing page:", error);
      toast.error("Failed to add landing page");
    } finally {
      setSaving(false);
    }
  };

  const handleRefreshCompetitors = async () => {
    // Mock functionality to add competitors for demonstration
    // In a real app, this would call an API route to fetch live data
    try {
      setSaving(true);
      const mockCompetitors = [
        {
          project_id: projectId,
          domain: `competitor1-${Math.floor(Math.random() * 100)}.com`,
          domain_authority: Math.floor(Math.random() * 50) + 20,
          backlinks_count: Math.floor(Math.random() * 5000),
          spam_score: Math.floor(Math.random() * 10),
          avg_traffic: Math.floor(Math.random() * 10000),
        },
        {
          project_id: projectId,
          domain: `competitor2-${Math.floor(Math.random() * 100)}.com`,
          domain_authority: Math.floor(Math.random() * 50) + 20,
          backlinks_count: Math.floor(Math.random() * 5000),
          spam_score: Math.floor(Math.random() * 10),
          avg_traffic: Math.floor(Math.random() * 10000),
        }
      ];

      const { data, error } = await supabase
        .from("project_competitors")
        .insert(mockCompetitors)
        .select();

      if (error) throw error;

      if (data) {
        setCompetitors([...data, ...competitors].sort((a, b) => b.domain_authority - a.domain_authority).slice(0, 20));
      }
      toast.success("Competitors updated");
    } catch (error) {
      console.error("Error refreshing competitors:", error);
      toast.error("Failed to refresh competitors");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteLandingPage = async (id: string) => {
    try {
      const { error } = await supabase
        .from("project_landing_pages")
        .delete()
        .eq("id", id);

      if (error) throw error;

      setLandingPages(landingPages.filter((lp) => lp.id !== id));
      toast.success("Landing page removed");
    } catch (error) {
      console.error("Error deleting landing page:", error);
      toast.error("Failed to remove landing page");
    }
  };

  const calculateImprovement = (current: number, initial: number) => {
    if (initial === 0) return "0.0";
    const improvement = ((current - initial) / initial) * 100;
    return improvement.toFixed(1);
  };

  if (loading) {
    return <div className="p-8 text-center">Loading project details...</div>;
  }

  if (!project) {
    return <div className="p-8 text-center">Project not found</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" asChild>
          <Link href="/client/projects">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{project.name}</h1>
          <div className="flex items-center text-muted-foreground">
            <Globe className="h-4 w-4 mr-1" />
            {project.domain}
            <a
              href={`https://${project.domain}`}
              target="_blank"
              rel="noopener noreferrer"
              className="ml-2 inline-flex items-center text-blue-500 hover:text-blue-700"
            >
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>
        <div className="ml-auto flex gap-2">
           <Button size="sm" variant="outline" asChild>
              <Link href={`/client/projects/${project.id}/edit`}>
                Edit Project
              </Link>
           </Button>
           <Button size="sm" asChild>
              <Link href="/client/publishers">Add Backlink</Link>
           </Button>
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="text-sm font-medium text-muted-foreground">
              Domain Authority
            </div>
            <div className="text-2xl font-bold">{project.domainAuthority}</div>
            <div className="text-xs text-muted-foreground flex items-center">
              <TrendingUp
                className={`h-3 w-3 mr-1 ${
                  Number(
                    calculateImprovement(
                      project.domainAuthority,
                      project.initialDomainAuthority
                    )
                  ) > 0
                    ? "text-green-500"
                    : "text-red-500"
                }`}
              />
              {calculateImprovement(
                project.domainAuthority,
                project.initialDomainAuthority
              )}
              % from initial
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-sm font-medium text-muted-foreground">
              Spam Score
            </div>
            <div className="text-2xl font-bold">{project.spamScore}/10</div>
            <div className="text-xs text-muted-foreground">
              Lower scores are better
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-sm font-medium text-muted-foreground">
              Backlinks
            </div>
            <div className="text-2xl font-bold">{project.backlinksCount}</div>
            <div className="text-xs text-muted-foreground flex items-center justify-between">
              <span>Total added</span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex flex-col justify-between h-full">
            <div>
                <div className="text-sm font-medium text-muted-foreground">
                Expense
                </div>
                <div className="text-2xl font-bold flex items-center">
                <DollarSign className="h-5 w-5 text-muted-foreground mr-1" />
                {totalExpense.toFixed(2)}
                </div>
                <div className="text-xs text-muted-foreground">
                Total spent on backlinks
                </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs for History, Backlinks, and Landing Pages */}
      <Tabs defaultValue="landing-pages" className="space-y-4">
        <TabsList>
          <TabsTrigger value="landing-pages">Landing Pages</TabsTrigger>
          <TabsTrigger value="backlinks">Backlinks</TabsTrigger>
          <TabsTrigger value="competitors">Competitors</TabsTrigger>
          <TabsTrigger value="da-history">DA History</TabsTrigger>
        </TabsList>

        {/* Landing Pages Tab */}
        <TabsContent value="landing-pages">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Landing Pages</CardTitle>
                <CardDescription>
                  Manage the pages you want to build backlinks for
                </CardDescription>
              </div>
              <Button onClick={() => setIsLandingPageDialogOpen(true)} size="sm">
                <Plus className="h-4 w-4 mr-2" />
                Add Page
              </Button>
            </CardHeader>
            <CardContent>
              {landingPages.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Page Name</TableHead>
                      <TableHead>URL</TableHead>
                      <TableHead>Budget</TableHead>
                      <TableHead>SEO Score</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {landingPages.map((page) => (
                      <TableRow key={page.id}>
                        <TableCell className="font-medium">
                          {page.name || "Untitled Page"}
                        </TableCell>
                        <TableCell>
                          <a 
                            href={page.url} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="flex items-center hover:underline hover:text-primary max-w-[200px] truncate"
                            title={page.url}
                          >
                            <ExternalLink className="h-3 w-3 mr-2 text-muted-foreground flex-shrink-0" />
                            {page.url}
                          </a>
                        </TableCell>
                        <TableCell>
                          ${page.budget?.toFixed(2) || "0.00"}
                        </TableCell>
                        <TableCell>
                           {page.seo_score ? (
                             <Badge variant={page.seo_score >= 80 ? "success" : page.seo_score >= 50 ? "warning" : "destructive"}>
                               {page.seo_score}/100
                             </Badge>
                           ) : (
                             <span className="text-muted-foreground text-xs">Pending</span>
                           )}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                             <Button
                              variant="outline"
                              size="sm"
                              asChild
                            >
                              <Link href={`/client/projects/${projectId}/landing-pages/${page.id}`}>
                                View Details
                              </Link>
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDeleteLandingPage(page.id)}
                              className="text-destructive hover:text-destructive/90 hover:bg-destructive/10"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  No landing pages added yet.
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Competitors Tab */}
        <TabsContent value="competitors">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Top Competitors</CardTitle>
                <CardDescription>
                  Track performance of top 20 competitors
                </CardDescription>
              </div>
              <Button onClick={handleRefreshCompetitors} size="sm" variant="outline" disabled={saving}>
                {saving ? "Refreshing..." : "Refresh Competitors"}
              </Button>
            </CardHeader>
            <CardContent>
              {competitors.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Domain</TableHead>
                      <TableHead>DA</TableHead>
                      <TableHead>Backlinks</TableHead>
                      <TableHead>Spam Score</TableHead>
                      <TableHead>Avg. Traffic</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {competitors.map((comp) => (
                      <TableRow key={comp.id}>
                        <TableCell className="font-medium">
                          <div className="flex items-center">
                            <Globe className="h-3 w-3 mr-2 text-muted-foreground" />
                            {comp.domain}
                          </div>
                        </TableCell>
                        <TableCell>{comp.domain_authority}</TableCell>
                        <TableCell>{comp.backlinks_count}</TableCell>
                        <TableCell>{comp.spam_score}/10</TableCell>
                        <TableCell>{comp.avg_traffic.toLocaleString()}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  No competitors data found. Click Refresh to fetch.
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Backlinks Tab */}
        <TabsContent value="backlinks">
            <Card>
                <CardHeader>
                    <CardTitle>Backlinks Details</CardTitle>
                    <CardDescription>
                        View all backlinks purchased for this project
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex justify-end gap-2 mb-4">
                        <Badge variant="outline" className="flex items-center gap-1">
                            <span className="font-medium">Avg. DA:</span> {getAverageDA(project.id)}
                        </Badge>
                        <Badge variant="outline" className="flex items-center gap-1">
                            <span className="font-medium">doFollow:</span> {getDoFollowPercentage(project.id)}%
                        </Badge>
                    </div>
                    <Table>
                    <TableHeader>
                        <TableRow>
                        <TableHead>Publisher</TableHead>
                        <TableHead>Anchor Text</TableHead>
                        <TableHead className="hidden md:table-cell">
                            Target URL
                        </TableHead>
                        <TableHead className="hidden md:table-cell">
                            Date Added
                        </TableHead>
                        <TableHead>Status & Order</TableHead>
                        <TableHead className="text-right">
                            DA
                        </TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {getBacklinksForProject(project.id).map(
                        (backlink) => (
                            <TableRow key={backlink.id}>
                            <TableCell>
                                <div className="font-medium">
                                <Link
                                    href={`/client/publishers/${backlink.publisherId}`}
                                    className="hover:text-primary hover:underline flex items-center gap-1"
                                >
                                    {backlink.publisherName}
                                    <Store className="h-3 w-3 ml-1 text-muted-foreground" />
                                </Link>
                                </div>
                                <div className="text-xs text-muted-foreground flex items-center">
                                <a
                                    href={backlink.publisherUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center hover:text-primary truncate max-w-[120px] md:max-w-none"
                                >
                                    {new URL(backlink.publisherUrl).hostname}
                                    <ExternalLinkIcon className="h-3 w-3 ml-1" />
                                </a>
                                </div>
                            </TableCell>
                            <TableCell>
                                <div className="font-medium truncate max-w-[100px] md:max-w-[200px]">
                                {backlink.anchorText}
                                </div>
                                <div className="text-xs text-muted-foreground">
                                {backlink.doFollow ? (
                                    <span className="flex items-center text-green-600">
                                    <CheckCircle className="h-3 w-3 mr-1" />{" "}
                                    doFollow
                                    </span>
                                ) : (
                                    <span className="flex items-center text-amber-600">
                                    <XCircle className="h-3 w-3 mr-1" />{" "}
                                    noFollow
                                    </span>
                                )}
                                </div>
                            </TableCell>
                            <TableCell className="hidden md:table-cell">
                                <a
                                href={backlink.targetUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-sm hover:text-primary truncate block max-w-[200px]"
                                >
                                {backlink.targetUrl.replace(
                                    /^https?:\/\//,
                                    "",
                                )}
                                </a>
                            </TableCell>
                            <TableCell className="hidden md:table-cell">
                                <div className="flex items-center text-sm">
                                <Calendar className="h-3 w-3 mr-1 text-muted-foreground" />
                                {backlink.dateAdded}
                                </div>
                            </TableCell>
                            <TableCell>
                                <div className="flex flex-col gap-1">
                                <Badge
                                    variant={
                                    backlink.status === "Active"
                                        ? "success"
                                        : backlink.status === "Pending"
                                        ? "warning"
                                        : "destructive"
                                    }
                                    className="text-xs"
                                >
                                    {backlink.status}
                                </Badge>
                                <Link
                                    href={`/client/orders/${backlink.orderId}`}
                                    className="text-xs text-muted-foreground hover:text-primary flex items-center gap-1"
                                >
                                    <FileText className="h-3 w-3" />
                                    View Order
                                </Link>
                                </div>
                            </TableCell>
                            <TableCell className="text-right font-medium">
                                {backlink.domainAuthority}
                            </TableCell>
                            </TableRow>
                        ),
                        )}
                    </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </TabsContent>

        {/* DA History Tab */}
        <TabsContent value="da-history">
          <Card>
            <CardHeader>
              <CardTitle>Domain Authority Progress</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={project.domainAuthorityHistory}
                    margin={{
                      top: 5,
                      right: 30,
                      left: 20,
                      bottom: 5,
                    }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis domain={[0, 100]} />
                    <Tooltip />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="value"
                      name="Domain Authority"
                      stroke="#8884d8"
                      activeDot={{ r: 8 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Landing Page Dialog */}
      <Dialog open={isLandingPageDialogOpen} onOpenChange={setIsLandingPageDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Landing Page</DialogTitle>
            <DialogDescription>
              Add a new target URL for your backlinks.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="lp-name" className="text-right">
                Name
              </Label>
              <Input
                id="lp-name"
                placeholder="e.g. Home Page"
                value={newLandingPageName}
                onChange={(e) => setNewLandingPageName(e.target.value)}
                className="col-span-3"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="url" className="text-right">
                URL
              </Label>
              <Input
                id="url"
                placeholder="https://example.com/page"
                value={newLandingPageUrl}
                onChange={(e) => setNewLandingPageUrl(e.target.value)}
                className="col-span-3"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="lp-budget" className="text-right">
                Budget ($)
              </Label>
              <Input
                id="lp-budget"
                type="number"
                placeholder="0.00"
                value={newLandingPageBudget}
                onChange={(e) => setNewLandingPageBudget(e.target.value)}
                className="col-span-3"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsLandingPageDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddLandingPage} disabled={saving}>
              {saving ? "Adding..." : "Add Page"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
