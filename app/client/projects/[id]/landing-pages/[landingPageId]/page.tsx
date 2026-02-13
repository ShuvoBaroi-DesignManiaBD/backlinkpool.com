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
} from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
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

export default function LandingPageDetails() {
  const params = useParams();
  const projectId = params.id as string;
  const landingPageId = params.landingPageId as string;

  const [page, setPage] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const supabase = createClient();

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

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
      </div>
    </div>
  );
}
