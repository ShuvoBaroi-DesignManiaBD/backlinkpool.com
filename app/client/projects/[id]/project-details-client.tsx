"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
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
  AlertTriangle,
  ArrowRight,
  TrendingDown,
  Info,
  Loader2,
  ArrowLeft,
  Globe2,
  GitGraph,
  ChartColumnIncreasing,
  Eye,
  OctagonAlert,
  ArrowUpDown,
  ChevronsUpDown,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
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
} from "@/components/ui/dialog";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { toast } from "sonner";
import { createLandingPage, deleteLandingPage, analyzeLandingPage } from "@/app/actions/landing-page";
import { refreshCompetitors } from "@/app/actions/competitors";
import { refreshProjectData } from "@/app/actions/projects";
import { generateLinkPlan } from "@/app/actions/backlinks-plan";
import BacklinkPlanTab from "./backlink-plan-tab";
import { getDomainKeywords } from "@/app/actions/analyze-domain";
import supabaseClient from "@/lib/supabase/client";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";

interface LandingPage {
  id: string;
  url: string;
  created_at: string;
  budget?: number;
  name?: string;
  seo_score?: number;
  backlink_info?: any;
}

interface Competitor {
  id: string;
  domain: string;
  domain_authority: number;
  backlinks_count: number;
  spam_score: number;
  avg_traffic: number;
  avg_position: number;
  sum_position: number;
  intersections: number;
  full_domain_metrics: any;
  competitor_metrics: any;
  metrics: any;
  seo_metrics: any;
}



interface ProjectDetailsClientProps {
  project: any;
  landingPages: LandingPage[];
  competitors: Competitor[];
  totalExpense: number;
  backlinks: any[];
  avgDA: number;
  doFollowPercentage: number;
}

export default function ProjectDetailsClient({
  project,
  landingPages: initialLandingPages,
  competitors: initialCompetitors,
  totalExpense,
  backlinks,
  avgDA,
  doFollowPercentage,
  initialPlan
}: ProjectDetailsClientProps & { initialPlan?: any }) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("overview");
  const [landingPages, setLandingPages] = useState<LandingPage[]>(initialLandingPages);
  const [competitors, setCompetitors] = useState<Competitor[]>(initialCompetitors);
  const [isLandingPageDialogOpen, setIsLandingPageDialogOpen] = useState(false);
  const [isMetaDetailsDialogOpen, setIsMetaDetailsDialogOpen] = useState(false);
  const [newLandingPageUrl, setNewLandingPageUrl] = useState("");
  const [newLandingPageName, setNewLandingPageName] = useState("");
  const [newLandingPageBudget, setNewLandingPageBudget] = useState("");
  const [saving, setSaving] = useState(false);
  const [refreshingData, setRefreshingData] = useState(false);
  const [refreshingKeywords, setRefreshingKeywords] = useState(false);

  // Plan Generation States
  const [isPlanDialogOpen, setIsPlanDialogOpen] = useState(false);
  const [planBudget, setPlanBudget] = useState("500");
  const [planMonths, setPlanMonths] = useState("3");
  const [generatingPlan, setGeneratingPlan] = useState(false);
  const [generatedPlan, setGeneratedPlan] = useState<any>(initialPlan || null);
  const [landingPagePickerOpen, setLandingPagePickerOpen] = useState(false);
  const [selectedPlanLandingPageIds, setSelectedPlanLandingPageIds] = useState<string[]>([]);
  const [landingPageSearch, setLandingPageSearch] = useState("");
  const [landingPageSort, setLandingPageSort] = useState<{
    key: "backlinks" | "backlinks_spam_score" | "referring_domains";
    dir: "asc" | "desc";
  }>({ key: "backlinks", dir: "asc" });
  const [clientPrompt, setClientPrompt] = useState("");

  // Extract data from project (assuming DB has these fields now)
  const checks = project.checks || {};
  const metaInfo = project.meta_info || {};
  // const keywords = project.keywords || [];

  // Transform checks into SEO Health Errors
  const checksErrors = Object.entries(checks)
    .filter(([key, val]) => {
      // Filter for "bad" conditions
      // e.g. duplicate_meta_tags: true is bad
      // e.g. no_title: true is bad
      // e.g. is_broken: true is bad
      // e.g. is_4xx_code: true is bad
      if (typeof val !== 'boolean') return false;

      // List of keys where 'true' is an error
      const errorKeys = [
        'is_broken', 'no_title', 'no_h1_tag', 'no_favicon', 'is_4xx_code', 'is_5xx_code',
        'no_image_alt', 'no_description', 'title_too_long', 'title_too_short', 'irrelevant_title',
        'low_content_rate', 'high_loading_time', 'duplicate_meta_tags', 'duplicate_title_tag',
        'https_to_http_links', 'no_encoding_meta_tag', 'has_micromarkup_errors', 'has_render_blocking_resources'
      ];

      return errorKeys.includes(key) && val === true;
    })
    .reduce((acc, [key, _]) => {
      acc[key] = 1; // Count as 1 error
      return acc;
    }, {} as Record<string, number>);

  // Check meta_info for missing critical data
  const metaErrors: Record<string, number> = {};
  if (!metaInfo.htags) metaErrors['missing_htags'] = 1;
  if (!metaInfo.title) metaErrors['missing_title'] = 1;
  // if (!metaInfo.meta_title) metaErrors['missing_meta_title'] = 1;
  if (!metaInfo.description) metaErrors['missing_description'] = 1;
  // if (!metaInfo.meta_keywords) metaErrors['missing_meta_keywords'] = 1;
  if (!metaInfo.canonical) metaErrors['missing_canonical'] = 1;
  if (!metaInfo.favicon) metaErrors['missing_favicon'] = 1;

  const seoErrors = { ...checksErrors, ...metaErrors };
  console.log("seo errors ==>", seoErrors);
  
  const keywords = project.keywords || (metaInfo.meta_keywords
    ? metaInfo.meta_keywords.split(',').map((k: string) => ({ keyword: k.trim(), rank: '-' }))
    : (project.keywords || [])).filter((k: any) => k.keyword);

  console.log(keywords);

  // useEffect removed - competitor fetching moved to server component and actions


  // Calculate aggregated metrics from the competitors prop (fetched from DB)
  const avgCompetitorBacklinks = competitors.length > 0
    ? Math.round(competitors.reduce((sum, c) => sum + (c.seo_metrics?.backlinks || 0), 0) / competitors.length)
    : 0;

  const avgCompetitorDA = competitors.length > 0
    ? Math.round(competitors.reduce((sum, c) => sum + (c.seo_metrics?.main_domain_rank || 0), 0) / competitors.length)
    : 0;

  const avgCompetitorReferringDomains = competitors.length > 0
    ? Math.round(competitors.reduce((sum, c) => sum + (c.seo_metrics?.referring_main_domains || 0), 0) / competitors.length)
    : 0;



  const gapAnalysis = project.gap_analysis || {};

  // const backlinksNeeded = gapAnalysis.keyword_estimates 
  //   ? gapAnalysis.keyword_estimates.reduce((max: number, k: any) => Math.max(max, k.backlinks_needed_estimate || 0), 0)
  //   : 0;
  const backlinksNeeded = avgCompetitorBacklinks - (project.backlinksCount || 0);

  const DANeeded = avgCompetitorDA - (project.domain_authority || 0);
  let project_referring_domains = 0;

  const landingPageRows = useMemo(() => {
    const normalizeUrl = (raw: any) => {
      const s = typeof raw === "string" ? raw : "";
      return s.trim().replace(/`/g, "");
    };

    const parseBacklinkInfo = (raw: any) => {
      if (!raw) return {};
      if (typeof raw === "object") return raw;
      if (typeof raw !== "string") return {};
      try {
        return JSON.parse(raw);
      } catch {
        return {};
      }
    };

    const rows = landingPages.map((lp) => {
      const backlinkInfo = parseBacklinkInfo((lp as any).backlink_info);
      const backlinks = Number(backlinkInfo?.backlinks ?? 0) || 0;
      const backlinks_spam_score = Number(backlinkInfo?.backlinks_spam_score ?? 0) || 0;
      const referring_domains =
        Number(backlinkInfo?.referring_domains ?? backlinkInfo?.referring_main_domains ?? 0) || 0;
      const url = normalizeUrl(lp.url || backlinkInfo?.url);

      return {
        id: lp.id,
        name: lp.name,
        url,
        backlinks,
        backlinks_spam_score,
        referring_domains,
      };
    });

    const query = landingPageSearch.trim().toLowerCase();
    const filtered = query
      ? rows.filter((r) => `${r.name ?? ""} ${r.url}`.toLowerCase().includes(query))
      : rows;

    const sorted = [...filtered].sort((a, b) => {
      const aVal = a[landingPageSort.key] ?? 0;
      const bVal = b[landingPageSort.key] ?? 0;
      const base = aVal === bVal ? a.url.localeCompare(b.url) : aVal - bVal;
      return landingPageSort.dir === "asc" ? base : -base;
    });

    return sorted;
  }, [landingPages, landingPageSearch, landingPageSort]);

  const selectedPlanLandingPages = useMemo(() => {
    return landingPageRows.filter((r) => selectedPlanLandingPageIds.includes(r.id));
  }, [landingPageRows, selectedPlanLandingPageIds]);

  const handleGeneratePlan = async () => {
    try {
      setGeneratingPlan(true);

      const formData = new FormData();
      formData.append("budget", planBudget);
      formData.append("months", planMonths);
      formData.append("project_id", project.id);
      formData.append("domain", project.domain);
      formData.append('DA', project.domain_authority || 0);
      formData.append("backlinks", project.backlinksCount || 0);
      formData.append("referring_domains", project_referring_domains.toString());
      formData.append("competitors_average_backlinks", avgCompetitorBacklinks.toString());
      formData.append("competitors_average_DA", avgCompetitorDA.toString());
      formData.append("competitors_average_referring_domains", avgCompetitorReferringDomains.toString());
      formData.append("client_prompt", clientPrompt);

      const landingPagesData = selectedPlanLandingPages.map((lp) => ({
        id: lp.id,
        name: lp.name,
        url: lp.url,
        backlinks: lp.backlinks,
        spam_score: lp.backlinks_spam_score,
        referring_domains: lp.referring_domains,
      }));

      if (landingPagesData.length > 0) {
        formData.append("landing_pages", JSON.stringify(landingPagesData));
      }

      const result = await generateLinkPlan(formData);

      if (result.success) {
        setGeneratedPlan(result.plan);
        toast.success("Backlink plan generated!");
        setIsPlanDialogOpen(false);
        // Ideally we should save this plan to the DB or pass it to the Plan tab
        // For now, let's just switch to the plan tab
        setActiveTab("plan");
      } else if (result.error) {
        toast.error(result.error);
      }
    } catch (error) {
      console.error("Plan generation error:", error);
      toast.error("Failed to generate plan");
    } finally {
      setGeneratingPlan(false);
    }
  };

  const toggleLandingPageSort = (key: "backlinks" | "backlinks_spam_score" | "referring_domains") => {
    setLandingPageSort((prev) => {
      if (prev.key !== key) return { key, dir: "asc" };
      return { key, dir: prev.dir === "asc" ? "desc" : "asc" };
    });
  };

  const handleRefreshData = async () => {
    try {
      setRefreshingData(true);
      const result = await refreshProjectData(project.id);
      if (result.error) {
        toast.error(result.error);
      } else {
        toast.success(result.message || "Project data refreshed");
        router.refresh();
      }
    } catch (error) {
      toast.error("Failed to refresh data");
    } finally {
      setRefreshingData(false);
    }
  };

  const handleRefreshKeywords = async () => {
    try {
      setRefreshingKeywords(true);
      const result = await getDomainKeywords(project?.domain, { language_code: project?.language_code, location_code: project?.location_code });
      console.log(result);

      if (result?.error && result?.error !== "No keywords found") {
        toast.error(result?.error || "Failed to refresh keywords");
      } else {
        // Insert into projects table
        const { data: projectData, error: updateError } = await supabaseClient()
          .from("projects")
          .update({ keywords: result })
          .eq("id", project.id);

        if (updateError) {
          console.error("Supabase Update Error:", updateError);
          return { error: "Failed to save project" };
        }
        toast.success(result?.message || "Keywords refreshed");

        router.refresh();
      }
    } catch (error) {
      toast.error("Failed to refresh keywords");
    } finally {
      setRefreshingKeywords(false);
    }
  };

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

      const result = await createLandingPage(
        project.id,
        url,
        newLandingPageName,
        newLandingPageBudget ? parseFloat(newLandingPageBudget) : 0
      );

      if (result.error) {
        toast.error(result.error);
        return;
      }

      if (result.data) {
        setLandingPages([result.data, ...landingPages]);

        setNewLandingPageUrl("");
        setNewLandingPageName("");
        setNewLandingPageBudget("");
        setIsLandingPageDialogOpen(false);
        toast.success("Landing page added. Analyzing SEO...");

        // Trigger analysis in background
        analyzeLandingPage(result.data.id).then((analysisResult) => {
          if (analysisResult.success && analysisResult.data) {
            setLandingPages((prev) =>
              prev.map(p => p.id === result.data.id ? analysisResult.data : p)
            );
            toast.success("SEO analysis completed");
          }
        });
      }
    } catch (error) {
      console.error("Error adding landing page:", error);
      toast.error("Failed to add landing page");
    } finally {
      setSaving(false);
    }
  };

  const handleRefreshCompetitors = async () => {
    try {
      setSaving(true);
      const result = await refreshCompetitors(project.id);

      if (result.error) {
        throw new Error(result.error);
      }

      if (result.data) {
        setCompetitors(result.data.sort((a: any, b: any) => b.domain_authority - a.domain_authority));

      }
      toast.success("Competitors updated");
    } catch (error) {
      console.error("Error refreshing competitors:", error);
      toast.error(error instanceof Error ? error.message : "Failed to refresh competitors");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteLandingPage = async (id: string) => {
    try {
      const result = await deleteLandingPage(id, project.id);

      if (result.error) {
        throw new Error(result.error);
      }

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

  if (competitors.length > 0) {
    project_referring_domains = competitors.find((c) => c.domain === project.domain)?.seo_metrics?.referring_domains || 0;
  }

  console.log("Landing pages", landingPages);
  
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
          <Button
            size="sm"
            variant="outline"
            onClick={handleRefreshData}
            disabled={refreshingData}
          >
            {refreshingData ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              "Refresh Data"
            )}
          </Button>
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
                className={`h-3 w-3 mr-1 ${Number(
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
                Backlink hosted domains
              </div>
              <div className="text-2xl font-bold flex items-center">
                <Globe2 className="h-5 w-5 text-muted-foreground mr-1" />
                {competitors.find((c) => c.domain === project.domain)?.seo_metrics?.referring_domains || 0}
              </div>
              <div className="text-xs text-muted-foreground">
                Unique domains
              </div>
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
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <div className="flex justify-between items-center">

          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="landing-pages">Landing Pages</TabsTrigger>
            <TabsTrigger value="backlinks">Backlinks</TabsTrigger>
            <TabsTrigger value="plan">Backlink Plan</TabsTrigger>
            <TabsTrigger value="competitors">Competitors</TabsTrigger>
            <TabsTrigger value="da-history">DA History</TabsTrigger>
          </TabsList>
          <div className="ml-10">{/* Generate Plan Action */}
            <Button size="lg" variant="default" onClick={() => setIsPlanDialogOpen(true)} className="gap-2">
              <ArrowRight className="h-5 w-5" />
              Generate Backlink Plan
            </Button>
          </div>
        </div>

        {/* Overview Tab */}
        <TabsContent value="overview">
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* SEO Errors Card */}
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <div className="space-y-1">
                    <CardTitle className="flex items-center gap-2">
                      <ChartColumnIncreasing className="h-5 w-5 text-green-500" />
                      SEO Health
                    </CardTitle>
                    <CardDescription>Critical on-page issues detected</CardDescription>
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => setIsMetaDetailsDialogOpen(true)}>
                    <Eye className="h-4 w-4 mr-2" />
                    View Details
                  </Button>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {Object.keys(seoErrors).length > 0 ? (
                      Object.keys(seoErrors).map((key: string) => (
                        <div key={key} className="flex justify-between items-center text-sm border-b pb-2 last:border-0">
                          <span className="capitalize">{key.replace(/_/g, ' ')}</span>
                          {/* <Badge variant="destructive">Failed</Badge> */}
                          <OctagonAlert className="h-4 w-4 text-red-500" />
                        </div>
                      ))
                    ) : (
                      <div className="text-muted-foreground text-sm flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 text-green-500" />
                        All SEO checks passed!
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Competitor Gap Analysis Card */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingDown className="h-5 w-5 text-blue-500" />
                    Competitor Gap
                  </CardTitle>
                  <CardDescription>Comparison against top competitors</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <div className="text-sm">
                        <p className="font-medium">Avg. Competitor Backlinks</p>
                        <p className="text-xs text-muted-foreground">Referring domains count</p>
                      </div>
                      <span className="text-xl font-bold">{avgCompetitorBacklinks}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <div className="text-sm">
                        <p className="font-medium">Avg. Competitor DA</p>
                        <p className="text-xs text-muted-foreground">Domain Authority</p>
                      </div>
                      <span className="text-xl font-bold">{avgCompetitorDA}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <div className="text-sm">
                        <p className="font-medium">Avg. Competitor backlinks referring domains</p>
                        <p className="text-xs text-muted-foreground">Referring domains count</p>
                      </div>
                      <span className="text-xl font-bold">{avgCompetitorReferringDomains}</span>
                    </div>
                    <div className="pt-2 border-t">
                      <div className="flex justify-between items-center text-primary">
                        <div className="text-sm font-medium">Backlinks Needed to Win</div>
                        <span className="text-xl font-bold">{backlinksNeeded}</span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        Estimated referring domains needed to outrank competitors on shared keywords.
                      </p>
                    </div>
                    <div className="pt-2">
                      <div className="flex justify-between items-center text-primary">
                        <div className="text-sm font-medium">DA target to Win</div>
                        <span className="text-xl font-bold">{avgCompetitorDA + 1}</span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        Estimated Domain Authority needed to outrank competitors on shared keywords.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Top Keywords Section */}
            <Card>
              <CardHeader>
                <CardTitle>Top Ranked Keywords</CardTitle>
                <CardDescription>Keywords where your domain appears in search results</CardDescription>
              </CardHeader>
              <CardContent>
                {keywords.length > 0 ? (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Keyword</TableHead>
                        <TableHead>Rank</TableHead>
                        <TableHead>Search Volume</TableHead>
                        <TableHead className="text-right">Keyword difficulty</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {keywords.slice(0, 5).map((kw: any, i: number) => (
                        <TableRow key={i}>
                          <TableCell className="font-medium">{kw?.item?.keyword_data?.keyword || kw.keyword || '-'}</TableCell>
                          <TableCell>
                            <Badge variant={kw?.item?.keyword_data?.avg_backlinks_info?.rank <= 3 ? "default" : kw?.item?.keyword_data?.avg_backlinks_info?.rank <= 10 ? "default" : "secondary"}>
                              #{Math.round(kw?.item?.keyword_data?.avg_backlinks_info?.rank) || kw.rank || '-'}</Badge>
                          </TableCell>
                          <TableCell>{kw?.keyword_data?.search_volume?.toLocaleString() || kw.search_volume?.toLocaleString() || '-'}</TableCell>
                          <TableCell className="text-right">
                            {typeof kw?.item?.keyword_data?.keyword_properties?.keyword_difficulty === 'number' || typeof kw?.item?.keyword_data?.keyword_properties?.keyword_difficulty === 'string'
                              ? kw?.item?.keyword_data?.keyword_properties?.keyword_difficulty.toLocaleString() || kw?.item?.keyword_data?.keyword_properties?.keyword_difficulty?.toLocaleString() || '-'
                              : '-'}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                ) : (
                  <div className="flex flex-col justify-center items-center text-center py-6 text-muted-foreground text-sm">
                    No ranked keywords found. Try refreshing project data.
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={handleRefreshKeywords}
                      disabled={refreshingKeywords}
                    >
                      {refreshingKeywords ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        "Refresh Keywords"
                      )}
                    </Button>
                  </div>

                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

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
                            <Badge variant={page.seo_score >= 80 ? "default" : page.seo_score >= 50 ? "destructive" : "secondary"}>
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
                              <Link href={`/client/projects/${project.id}/landing-pages/${page.id}`}>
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

        {/* Backlink Plan Tab */}
        <TabsContent value="plan">
          <BacklinkPlanTab
            project={project}
            landingPages={landingPages}
            avgCompetitorDA={avgCompetitorDA}
            avgCompetitorBacklinks={avgCompetitorBacklinks}
            avgCompetitorReferringDomains={avgCompetitorReferringDomains}
            initialPlan={generatedPlan}
          />
        </TabsContent>

        {/* Competitors Tab */}
        <TabsContent value="competitors">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Top Competitors</CardTitle>
                <CardDescription>
                  Track performance of top 30 competitors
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
                      <TableHead>Referring domains</TableHead>
                      <TableHead>Paid Traffic & monthly cost</TableHead>
                      <TableHead>Organic Traffic & monthly cost</TableHead>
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
                        <TableCell>{comp.seo_metrics?.main_domain_rank || 0}</TableCell>
                        <TableCell>{comp.seo_metrics?.backlinks || 0}</TableCell>
                        <TableCell>{comp.seo_metrics?.backlinks_spam_score || 0}/10</TableCell>
                        <TableCell>{comp.seo_metrics?.referring_domains || 0}</TableCell>
                        <TableCell>{comp.full_domain_metrics?.paid?.etv?.toLocaleString() || "0"}, {comp.seo_metrics?.paid?.estimated_paid_traffic_cost?.toLocaleString() || "0"}</TableCell>
                        <TableCell>{comp.full_domain_metrics?.organic?.etv?.toLocaleString() || "0"}, {comp.full_domain_metrics?.organic?.estimated_paid_traffic_cost?.toLocaleString() || "0"}</TableCell>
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
                  <span className="font-medium">Avg. DA:</span> {avgDA}
                </Badge>
                <Badge variant="outline" className="flex items-center gap-1">
                  <span className="font-medium">doFollow:</span> {doFollowPercentage}%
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
                  {backlinks.map(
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
                                  ? "default"
                                  : backlink.status === "Pending"
                                    ? "secondary"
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

      {/* Generate Plan Dialog */}
      <Dialog
        open={isPlanDialogOpen}
        onOpenChange={(open) => {
          setIsPlanDialogOpen(open);
          if (open) {
            setLandingPageSearch("");
            setLandingPageSort({ key: "backlinks", dir: "asc" });
            
            // Initialize selection if empty
            setSelectedPlanLandingPageIds((prev) => {
              // Ensure we don't have stale IDs
              const validPrev = prev.filter(id => landingPages.some(lp => lp.id === id));
              if (validPrev.length > 0) return validPrev;

              // Default: select the one with fewest backlinks
              const sorted = [...landingPages]
                .map((lp) => {
                  const raw = (lp as any).backlink_info;
                  const backlinkInfo = typeof raw === "string" ? (() => {
                    try { return JSON.parse(raw); } catch { return {}; }
                  })() : (raw || {});
                  return { id: lp.id, backlinks: Number(backlinkInfo?.backlinks ?? 0) || 0 };
                })
                .sort((a, b) => a.backlinks - b.backlinks);
                
              return sorted.length > 0 ? [sorted[0].id] : [];
            });
          } else {
            setLandingPagePickerOpen(false);
          }
        }}
      >
        <DialogContent className="sm:max-w-[760px]">
          <DialogHeader>
            <DialogTitle>Generate Backlink Plan</DialogTitle>
            <DialogDescription>
              Create a strategic backlink acquisition plan for {project.domain}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-6 py-4">
            <div className="grid gap-2">
              <Label>Target Landing Pages</Label>
              <Popover open={landingPagePickerOpen} onOpenChange={setLandingPagePickerOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={landingPagePickerOpen}
                    className="w-full justify-between"
                  >
                    <span className="truncate text-left">
                      {selectedPlanLandingPageIds.length > 0
                        ? `${selectedPlanLandingPageIds.length} page${selectedPlanLandingPageIds.length === 1 ? "" : "s"} selected`
                        : landingPageRows.length > 0
                          ? "Select landing pages"
                          : "No landing pages found"}
                    </span>
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-60" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent align="start" className="w-[720px] p-0">
                  <div className="border-b p-3">
                    <Input
                      value={landingPageSearch}
                      onChange={(e) => setLandingPageSearch(e.target.value)}
                      placeholder="Search by name or URL…"
                    />
                  </div>
                  <ScrollArea className="h-[280px]">
                    <Table>
                      <TableHeader className="sticky top-0 bg-popover z-10">
                        <TableRow>
                          <TableHead className="w-[30px]">
                            <Checkbox 
                                checked={landingPageRows.length > 0 && selectedPlanLandingPageIds.length === landingPageRows.length}
                                onCheckedChange={(checked) => {
                                    if (checked) {
                                        setSelectedPlanLandingPageIds(landingPageRows.map(r => r.id));
                                    } else {
                                        setSelectedPlanLandingPageIds([]);
                                    }
                                }}
                            />
                          </TableHead>
                          <TableHead className="w-[390px]">Page</TableHead>
                          <TableHead className="text-right">
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              className="h-8 px-2"
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                toggleLandingPageSort("backlinks");
                              }}
                            >
                              Backlinks
                              <ArrowUpDown className="ml-1 h-3.5 w-3.5 opacity-60" />
                            </Button>
                          </TableHead>
                          <TableHead className="text-right">
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              className="h-8 px-2"
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                toggleLandingPageSort("backlinks_spam_score");
                              }}
                            >
                              Spam
                              <ArrowUpDown className="ml-1 h-3.5 w-3.5 opacity-60" />
                            </Button>
                          </TableHead>
                          <TableHead className="text-right">
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              className="h-8 px-2"
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                toggleLandingPageSort("referring_domains");
                              }}
                            >
                              Ref. Domains
                              <ArrowUpDown className="ml-1 h-3.5 w-3.5 opacity-60" />
                            </Button>
                          </TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {landingPageRows.length === 0 ? (
                          <TableRow>
                            <TableCell colSpan={5} className="py-10 text-center text-sm text-muted-foreground">
                              No landing pages match your search.
                            </TableCell>
                          </TableRow>
                        ) : (
                          landingPageRows.map((row) => {
                            const isSelected = selectedPlanLandingPageIds.includes(row.id);
                            return (
                            <TableRow
                              key={row.id}
                              className={cn(
                                "cursor-pointer",
                                isSelected && "bg-muted/50"
                              )}
                              onClick={() => {
                                setSelectedPlanLandingPageIds(prev => 
                                    prev.includes(row.id) 
                                        ? prev.filter(id => id !== row.id)
                                        : [...prev, row.id]
                                );
                              }}
                            >
                              <TableCell onClick={(e) => e.stopPropagation()}>
                                <Checkbox 
                                    checked={isSelected}
                                    onCheckedChange={(checked) => {
                                        setSelectedPlanLandingPageIds(prev => 
                                            checked 
                                                ? [...prev, row.id]
                                                : prev.filter(id => id !== row.id)
                                        );
                                    }}
                                />
                              </TableCell>
                              <TableCell className="font-medium">
                                <div className="flex items-center gap-2">
                                  <span
                                    className="max-w-[350px] truncate"
                                    title={row.name ? `${row.name} — ${row.url}` : row.url}
                                  >
                                    {row.name ? (
                                      <>
                                        <span className="truncate">{row.name}</span>
                                        <span className="text-muted-foreground"> — {row.url}</span>
                                      </>
                                    ) : (
                                      row.url
                                    )}
                                  </span>
                                </div>
                              </TableCell>
                              <TableCell className="text-right tabular-nums">
                                {row.backlinks.toLocaleString()}
                              </TableCell>
                              <TableCell className="text-right tabular-nums">
                                {row.backlinks_spam_score.toLocaleString()}
                              </TableCell>
                              <TableCell className="text-right tabular-nums">
                                {row.referring_domains.toLocaleString()}
                              </TableCell>
                            </TableRow>
                          )})
                        )}
                      </TableBody>
                    </Table>
                  </ScrollArea>
                </PopoverContent>
              </Popover>
              <p className="text-xs text-muted-foreground">
                Defaults to pages sorted by backlinks (low → high). Click columns to sort.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="plan-budget">Total Budget (EUR)</Label>
                <Input
                  id="plan-budget"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  value={planBudget}
                  onChange={(e) => setPlanBudget(e.target.value)}
                />
                <p className="text-xs text-muted-foreground">
                  Used to estimate total backlinks and monthly allocation.
                </p>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="plan-months">Campaign Duration (Months)</Label>
                <Input
                  id="plan-months"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  value={planMonths}
                  onChange={(e) => setPlanMonths(e.target.value)}
                />
                <p className="text-xs text-muted-foreground">
                  Distributes budget and link building strategy across months.
                </p>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="plan-prompt">Your Requirements</Label>
                <Input
                  id="plan-prompt"
                  type="text"
                  value={clientPrompt}
                  onChange={(e) => setClientPrompt(e.target.value)}
                />
                <p className="text-xs text-muted-foreground">
                  Describe your SEO needs for the AI to generate a tailored plan.
                </p>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsPlanDialogOpen(false)}>
              Cancel
            </Button>
            <Button 
                onClick={handleGeneratePlan} 
                disabled={generatingPlan || selectedPlanLandingPageIds.length === 0}
            >
              {generatingPlan ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Generating...
                </>
              ) : (
                "Generate Plan"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Meta Info Details Dialog */}
      <Dialog open={isMetaDetailsDialogOpen} onOpenChange={setIsMetaDetailsDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>SEO Meta Details</DialogTitle>
            <DialogDescription>
              Detailed on-page SEO analysis from connected database
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            {Object.keys(metaInfo).length > 0 ? (
              <div className="space-y-6">
                {/* Key SEO Fields Group */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {['title', 'meta_title', 'description', 'canonical', 'favicon'].map(key => (
                    <div key={key} className="border p-3 rounded-md">
                      <h4 className="font-semibold capitalize mb-1 text-sm text-muted-foreground">{key.replace(/_/g, ' ')}</h4>
                      <p className="text-sm break-words">{metaInfo[key] ? String(metaInfo[key]) : <span className="text-red-500 italic">Missing</span>}</p>
                    </div>
                  ))}
                </div>

                {/* Keywords */}
                <div className="border p-3 rounded-md">
                  <h4 className="font-semibold capitalize mb-1 text-sm text-muted-foreground">Meta Keywords</h4>
                  <p className="text-sm break-words">{metaInfo.meta_keywords || <span className="text-red-500 italic">Missing</span>}</p>
                </div>

                {/* H-Tags */}
                <div className="border p-3 rounded-md">
                  <h4 className="font-semibold capitalize mb-1 text-sm text-muted-foreground">Heading Tags (htags)</h4>
                  {metaInfo.htags ? (
                    <pre className="text-xs overflow-auto bg-muted p-2 rounded max-h-40">
                      {JSON.stringify(metaInfo.htags, null, 2)}
                    </pre>
                  ) : (
                    <span className="text-sm text-red-500 italic">Missing / Null</span>
                  )}
                </div>

                {/* Other Technical Details */}
                <div className="space-y-2">
                  <h4 className="font-semibold text-sm border-b pb-2">Technical Metrics</h4>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {Object.entries(metaInfo)
                      .filter(([key]) => !['title', 'meta_title', 'description', 'meta_keywords', 'canonical', 'favicon', 'content', 'htags'].includes(key))
                      .map(([key, value]) => (
                        <div key={key} className="text-sm border-b pb-1 last:border-0">
                          <span className="font-medium text-muted-foreground capitalize block text-xs mb-1">{key.replace(/_/g, ' ')}</span>
                          <span className="truncate block font-mono" title={String(value)}>{value === null ? 'null' : String(value)}</span>
                        </div>
                      ))}
                  </div>
                </div>

                {/* Content Analysis */}
                {metaInfo.content && (
                  <div className="space-y-2">
                    <h4 className="font-semibold text-sm border-b pb-2">Content Analysis</h4>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                      {Object.entries(metaInfo.content).map(([key, value]) => (
                        <div key={key} className="text-sm border-b pb-1 last:border-0">
                          <span className="font-medium text-muted-foreground capitalize block text-xs mb-1">{key.replace(/_/g, ' ')}</span>
                          <span className="font-mono">{typeof value === 'number' ? value.toFixed(4) : String(value)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <AlertTriangle className="h-8 w-8 mx-auto mb-2 opacity-50" />
                No meta information available for this project yet.
              </div>
            )}
          </div>

          <DialogFooter>
            <Button onClick={() => setIsMetaDetailsDialogOpen(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
