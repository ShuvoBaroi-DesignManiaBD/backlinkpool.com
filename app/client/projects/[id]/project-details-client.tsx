"use client";

import { useMemo, useState, useEffect } from "react";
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
import { Textarea } from "@/components/ui/textarea";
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
  Clock,
  CreditCard,
  Link2,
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
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { toast } from "sonner";
import {
  createLandingPage,
  deleteLandingPage,
  analyzeLandingPage,
} from "@/app/actions/landing-page";
import { refreshCompetitors } from "@/app/actions/competitors";
import { refreshProjectData } from "@/app/actions/projects";
import { generateLinkPlan } from "@/app/actions/backlinks-plan";
import {
  getPublishers,
  getFreelancePublishers,
} from "@/app/actions/publishers";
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

import { NicheSelector } from "../../publishers/niche-selector";

// Mapping for Niche to DataForSEO Category Code
const NICHE_MAPPING: Record<string, number> = {
  Technology: 13420,
  Health: 13423,
  Finance: 13422,
  Travel: 13421,
  Food: 13423,
  Marketing: 13418,
  Fashion: 13424,
  Sports: 13421,
  Environment: 13418,
  Business: 13418,
};

// Mapping for Country to DataForSEO Location Code
const COUNTRY_MAPPING: Record<string, number> = {
  USA: 2840,
  UK: 2826,
  Canada: 2124,
  Australia: 2036,
  Germany: 2276,
  Italy: 2380,
  Japan: 2392,
  Spain: 2724,
  France: 2250,
  Sweden: 2752,
  Netherlands: 2528,
};

// Mapping for Language to DataForSEO Language Code
const LANGUAGE_MAPPING: Record<string, string> = {
  English: "en",
  Spanish: "es",
  French: "fr",
  German: "de",
  Italian: "it",
  Swedish: "sv",
  Dutch: "nl",
};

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
  initialPlan,
}: ProjectDetailsClientProps & { initialPlan?: any }) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("overview");
  const [landingPages, setLandingPages] =
    useState<LandingPage[]>(initialLandingPages);
  const [competitors, setCompetitors] =
    useState<Competitor[]>(initialCompetitors);
  const [isLandingPageDialogOpen, setIsLandingPageDialogOpen] = useState(false);
  const [isMetaDetailsDialogOpen, setIsMetaDetailsDialogOpen] = useState(false);
  const [newLandingPageUrl, setNewLandingPageUrl] = useState("");
  const [newLandingPageName, setNewLandingPageName] = useState("");
  const [newLandingPageBudget, setNewLandingPageBudget] = useState("");
  const [saving, setSaving] = useState(false);
  const [refreshingData, setRefreshingData] = useState(false);
  const [refreshingKeywords, setRefreshingKeywords] = useState(false);
  const [selectedPublisher, setSelectedPublisher] = useState<any>(null);

  // Plan Generation States
  const [isPlanDialogOpen, setIsPlanDialogOpen] = useState(false);
  const [planBudget, setPlanBudget] = useState("500");
  const [planMonths, setPlanMonths] = useState("3");
  const [generatingPlan, setGeneratingPlan] = useState(false);
  const [generatedPlan, setGeneratedPlan] = useState<any>(initialPlan || null);
  const [landingPagePickerOpen, setLandingPagePickerOpen] = useState(false);
  const [selectedPlanLandingPageIds, setSelectedPlanLandingPageIds] = useState<
    string[]
  >([]);
  const [landingPageSearch, setLandingPageSearch] = useState("");
  const [landingPageSort, setLandingPageSort] = useState<{
    key: "backlinks" | "backlinks_spam_score" | "referring_domains";
    dir: "asc" | "desc";
  }>({ key: "backlinks", dir: "asc" });
  const [clientPrompt, setClientPrompt] = useState("");
  const [planStep, setPlanStep] = useState<1 | 2>(1);
  const [publishersList, setPublishersList] = useState<any[]>([]);
  const [loadingPublishers, setLoadingPublishers] = useState(false);
  const [selectedPublisherPrice, setSelectedPublisherPrice] = useState<
    number | null
  >(null);
  const [selectedPublisherDomain, setSelectedPublisherDomain] = useState<
    string | null
  >(null);

  // For multiple companies/agencies
  const [selectedCompanyIds, setSelectedCompanyIds] = useState<string[]>([]);
  const [selectedCompanies, setSelectedCompanies] = useState<any[]>([]);

  // For multiple freelancers and their packages
  const [selectedFreelancerIds, setSelectedFreelancerIds] = useState<string[]>(
    [],
  );
  const [selectedFreelancers, setSelectedFreelancers] = useState<any[]>([]);
  const [viewingFreelancer, setViewingFreelancer] = useState<any>(null);
  const [selectedPackages, setSelectedPackages] = useState<Record<string, any>>(
    {},
  ); // Maps freelancer/company id to selected package

  const [publisherTab, setPublisherTab] = useState<"freelancer" | "companies">(
    "companies",
  );
  const [freelancePublishersList, setFreelancePublishersList] = useState<any[]>(
    [],
  );
  const [loadingFreelancePublishers, setLoadingFreelancePublishers] =
    useState(false);

  // Publisher filters
  const [pubSearchTerm, setPubSearchTerm] = useState("");
  const [pubFilters, setPubFilters] = useState({
    minDA: "",
    maxDA: "",
    minPrice: "",
    maxPrice: "",
    maxSpamScore: "",
    niche: "",
    language: "",
    country: "",
  });

  const [freelanceFilters, setFreelanceFilters] = useState({
    minRating: "",
    minReviews: "",
    minPrice: "",
    maxPrice: "",
    searchTerm: "",
  });
  const [pubCurrentPage, setPubCurrentPage] = useState(1);
  const [pubPageSize, setPubPageSize] = useState(10);
  const [categories, setCategories] = useState<{ id: number; name: string }[]>(
    [],
  );

  // Fetch categories on mount
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch("/data/domain_categories.csv");
        const csvText = await response.text();
        const lines = csvText.split("\n").slice(1);
        const parsedCategories = lines
          .map((line) => {
            const match = line.match(/^"?(\d+)"?,"?(.+?)"?\r?$/);
            if (match) {
              return {
                id: Number(match[1]),
                name: match[2].replace(/^"|"$/g, ""),
              };
            }
            return null;
          })
          .filter(Boolean) as { id: number; name: string }[];
        setCategories(parsedCategories);
      } catch (e) {
        console.error("Failed to load categories", e);
      }
    };
    fetchCategories();
  }, []);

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
      if (typeof val !== "boolean") return false;

      // List of keys where 'true' is an error
      const errorKeys = [
        "is_broken",
        "no_title",
        "no_h1_tag",
        "no_favicon",
        "is_4xx_code",
        "is_5xx_code",
        "no_image_alt",
        "no_description",
        "title_too_long",
        "title_too_short",
        "irrelevant_title",
        "low_content_rate",
        "high_loading_time",
        "duplicate_meta_tags",
        "duplicate_title_tag",
        "https_to_http_links",
        "no_encoding_meta_tag",
        "has_micromarkup_errors",
        "has_render_blocking_resources",
      ];

      return errorKeys.includes(key) && val === true;
    })
    .reduce(
      (acc, [key, _]) => {
        acc[key] = 1; // Count as 1 error
        return acc;
      },
      {} as Record<string, number>,
    );

  // Check meta_info for missing critical data
  const metaErrors: Record<string, number> = {};
  if (!metaInfo.htags) metaErrors["missing_htags"] = 1;
  if (!metaInfo.title) metaErrors["missing_title"] = 1;
  // if (!metaInfo.meta_title) metaErrors['missing_meta_title'] = 1;
  if (!metaInfo.description) metaErrors["missing_description"] = 1;
  // if (!metaInfo.meta_keywords) metaErrors['missing_meta_keywords'] = 1;
  if (!metaInfo.canonical) metaErrors["missing_canonical"] = 1;
  if (!metaInfo.favicon) metaErrors["missing_favicon"] = 1;

  const seoErrors = { ...checksErrors, ...metaErrors };
  console.log("seo errors ==>", seoErrors);

  const keywords =
    project.keywords ||
    (metaInfo.meta_keywords
      ? metaInfo.meta_keywords
          .split(",")
          .map((k: string) => ({ keyword: k.trim(), rank: "-" }))
      : project.keywords || []
    ).filter((k: any) => k.keyword);

  console.log("viewing_freelancer===>", keywords, viewingFreelancer);

  // useEffect removed - competitor fetching moved to server component and actions

  // Calculate aggregated metrics from the competitors prop (fetched from DB)
  const avgCompetitorBacklinks =
    competitors.length > 0
      ? Math.round(
          competitors.reduce(
            (sum, c) => sum + (c.seo_metrics?.backlinks || 0),
            0,
          ) / competitors.length,
        )
      : 0;

  const avgCompetitorDA =
    competitors.length > 0
      ? Math.round(
          competitors.reduce(
            (sum, c) => sum + (c.seo_metrics?.main_domain_rank || 0),
            0,
          ) / competitors.length,
        )
      : 0;

  const avgCompetitorReferringDomains =
    competitors.length > 0
      ? Math.round(
          competitors.reduce(
            (sum, c) => sum + (c.seo_metrics?.referring_main_domains || 0),
            0,
          ) / competitors.length,
        )
      : 0;

  const gapAnalysis = project.gap_analysis || {};

  // const backlinksNeeded = gapAnalysis.keyword_estimates
  //   ? gapAnalysis.keyword_estimates.reduce((max: number, k: any) => Math.max(max, k.backlinks_needed_estimate || 0), 0)
  //   : 0;
  const backlinksNeeded =
    avgCompetitorBacklinks - (project.backlinksCount || 0);

  const DANeeded = avgCompetitorDA - (project.domain_authority || 0);
  const project_referring_domains =
    competitors.find((c) => c.domain === project.domain)?.seo_metrics
      ?.referring_main_domains || 0;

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
      const backlinks_spam_score =
        Number(backlinkInfo?.backlinks_spam_score ?? 0) || 0;
      const referring_domains =
        Number(
          backlinkInfo?.referring_domains ??
            backlinkInfo?.referring_main_domains ??
            0,
        ) || 0;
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
      ? rows.filter((r) =>
          `${r.name ?? ""} ${r.url}`.toLowerCase().includes(query),
        )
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
    return landingPageRows.filter((r) =>
      selectedPlanLandingPageIds.includes(r.id),
    );
  }, [landingPageRows, selectedPlanLandingPageIds]);

  const fetchPublishers = async () => {
    setLoadingPublishers(true);
    try {
      const isCustomFilter =
        pubFilters.niche || pubFilters.language || pubFilters.country;

      const categoryCode =
        pubFilters.niche && !isNaN(Number(pubFilters.niche))
          ? Number(pubFilters.niche)
          : undefined;
      const locationCode =
        pubFilters.country && COUNTRY_MAPPING[pubFilters.country]
          ? COUNTRY_MAPPING[pubFilters.country]
          : undefined;
      const languageCode =
        pubFilters.language && LANGUAGE_MAPPING[pubFilters.language]
          ? LANGUAGE_MAPPING[pubFilters.language]
          : undefined;

      const pubs = await getPublishers({
        fetchAllFromDB: !isCustomFilter,
        topN: 200,
        ...(categoryCode && { category_code: categoryCode }),
        ...(locationCode && { location_code: locationCode }),
        ...(languageCode && { language_code: languageCode }),
      });
      setPublishersList(pubs);

      // Auto-selection logic
      if (selectedCompanies.length === 0 && pubs.length > 0) {
        let remainingBudget = Number(planBudget) || 0;
        const autoSelectedPubs: any[] = [];
        const autoSelectedPackages: Record<string, any> = {};

        const userDA = project.domain_authority || 0;
        const compDA = avgCompetitorDA || 0;
        const userBacklinks = project.backlinksCount || 0;
        const compBacklinks = avgCompetitorBacklinks || 0;
        const userRD = project_referring_domains || 0;
        const compRD = avgCompetitorReferringDomains || 0;

        const gapDA = compDA - userDA;
        const gapRD = compRD - userRD;

        // We want to pick publishers that are beneficial to close the gap
        // If competitor DA is higher, we prefer higher DA publishers.
        const targetDA = compDA > userDA ? compDA : userDA + 5;

        // Sort publishers: prefer those with DA >= targetDA, lower spam score, and fit the budget.
        const sortedPubs = [...pubs].sort((a, b) => {
          const aDA = a.rank || 0;
          const bDA = b.rank || 0;
          const aSpam = a.spam_score || 0;
          const bSpam = b.spam_score || 0;

          // If we have a big referring domain gap, we might want to prioritize value (more domains)
          // For now, let's prioritize high DA first, but if they are equal, lower spam
          if (bDA !== aDA) return bDA - aDA;
          return aSpam - bSpam;
        });

        for (const pub of sortedPubs) {
          if ((pub.spam_score || 0) > 30) continue; // Skip high spam score domains
          if ((pub.rank || 0) < targetDA - 10) continue; // Skip domains that are too weak compared to competitors

          const hasPackages =
            pub.pricing_tiers &&
            Array.isArray(pub.pricing_tiers) &&
            pub.pricing_tiers.length > 0;
          let bestPackage = null;
          let price = 0;

          if (hasPackages) {
            const affordablePackages = pub.pricing_tiers.filter((pkg: any) => {
              const p =
                typeof pkg.price === "string"
                  ? parseFloat(pkg.price.replace(/[^0-9.]/g, ""))
                  : pkg.price;
              return !isNaN(p) && p <= remainingBudget;
            });

            if (affordablePackages.length > 0) {
              affordablePackages.sort((a: any, b: any) => {
                const pA =
                  typeof a.price === "string"
                    ? parseFloat(a.price.replace(/[^0-9.]/g, ""))
                    : a.price;
                const pB =
                  typeof b.price === "string"
                    ? parseFloat(b.price.replace(/[^0-9.]/g, ""))
                    : b.price;
                return pA - pB; // Cheapest package to maximize links
              });
              bestPackage = affordablePackages[0];
              price =
                typeof bestPackage.price === "string"
                  ? parseFloat(bestPackage.price.replace(/[^0-9.]/g, ""))
                  : bestPackage.price;
            }
          } else {
            price = pub?.post_price || pub?.starting_price || 0;
          }

          if (price > 0 && price <= remainingBudget) {
            autoSelectedPubs.push(pub);
            if (bestPackage) {
              autoSelectedPackages[pub.id] = bestPackage;
            }
            remainingBudget -= price;
          }

          if (remainingBudget <= 0) break;
          if (autoSelectedPubs.length >= 10) break; // Don't auto-select too many domains to avoid overwhelming the user
        }

        // Fallback: If strict filtering resulted in no selections, just select the best ones we can afford
        if (autoSelectedPubs.length === 0) {
          let fallbackBudget = Number(planBudget) || 0;
          for (const pub of sortedPubs) {
            if ((pub.spam_score || 0) > 50) continue;

            const hasPackages =
              pub.pricing_tiers &&
              Array.isArray(pub.pricing_tiers) &&
              pub.pricing_tiers.length > 0;
            let bestPackage = null;
            let price = 0;

            if (hasPackages) {
              const affordablePackages = pub.pricing_tiers.filter(
                (pkg: any) => {
                  const p =
                    typeof pkg.price === "string"
                      ? parseFloat(pkg.price.replace(/[^0-9.]/g, ""))
                      : pkg.price;
                  return !isNaN(p) && p <= fallbackBudget;
                },
              );

              if (affordablePackages.length > 0) {
                affordablePackages.sort((a: any, b: any) => {
                  const pA =
                    typeof a.price === "string"
                      ? parseFloat(a.price.replace(/[^0-9.]/g, ""))
                      : a.price;
                  const pB =
                    typeof b.price === "string"
                      ? parseFloat(b.price.replace(/[^0-9.]/g, ""))
                      : b.price;
                  return pA - pB;
                });
                bestPackage = affordablePackages[0];
                price =
                  typeof bestPackage.price === "string"
                    ? parseFloat(bestPackage.price.replace(/[^0-9.]/g, ""))
                    : bestPackage.price;
              }
            } else {
              price = pub?.post_price || pub?.starting_price || 0;
            }

            if (price > 0 && price <= fallbackBudget) {
              autoSelectedPubs.push(pub);
              if (bestPackage) {
                autoSelectedPackages[pub.id] = bestPackage;
              }
              fallbackBudget -= price;
            }

            if (fallbackBudget <= 0) break;
            if (autoSelectedPubs.length >= 10) break;
          }
        }

        if (autoSelectedPubs.length > 0) {
          setSelectedCompanies(autoSelectedPubs);
          setSelectedCompanyIds(autoSelectedPubs.map((p) => p.id));
          setSelectedPackages(autoSelectedPackages);
        }
      }
    } catch (error) {
      console.error("Error fetching publishers:", error);
    } finally {
      setLoadingPublishers(false);
    }
  };

  console.log("publishers", publishersList);

  const fetchFreelance = async () => {
    setLoadingFreelancePublishers(true);
    try {
      const pubs = await getFreelancePublishers();
      setFreelancePublishersList(pubs);
    } catch (error) {
      console.error("Error fetching freelance publishers:", error);
    } finally {
      setLoadingFreelancePublishers(false);
    }
  };

  useEffect(() => {
    if (planStep === 2) {
      fetchPublishers();
    }
  }, [planStep, pubFilters.niche, pubFilters.language, pubFilters.country]);

  const handleGeneratePlan = async () => {
    try {
      setGeneratingPlan(true);

      const formData = new FormData();
      formData.append("budget", planBudget);
      formData.append("months", planMonths);
      formData.append("project_id", project.id);
      formData.append("domain", project.domain);
      formData.append("DA", project.domain_authority || 0);
      formData.append("backlinks", project.backlinksCount || 0);
      formData.append(
        "referring_domains",
        project_referring_domains.toString(),
      );
      formData.append(
        "competitors_average_backlinks",
        avgCompetitorBacklinks.toString(),
      );
      formData.append("competitors_average_DA", avgCompetitorDA.toString());
      formData.append(
        "competitors_average_referring_domains",
        avgCompetitorReferringDomains.toString(),
      );
      formData.append("client_prompt", clientPrompt);
      console.log("selected companies==>", selectedCompanies);
      console.log("selected packages==>", selectedPackages);
      
      if (selectedCompanies.length > 0) {
        const publishersData = selectedCompanies.map((c) => {
          const pkg = selectedPackages[c.id] || null;
          let price = c?.post_price || c.starting_price || 0;
          if (pkg && typeof pkg.price === "number") {
            price = pkg.price;
          } else if (pkg && typeof pkg.price === "string") {
            const num = parseFloat(pkg.price.replace(/[^0-9.]/g, ""));
            if (!isNaN(num)) price = num;
          }
          return {
            domain: c.domain,
            website_id: c.id,
            rank: c.domain_authority || c?.rank,
            backlinks: c.backlinks,
            spam_score: c.spam_score,
            publisher_id: c.id,
            publisher_name:
              c.name || c.seller_name || c.website_url || c.domain,
            selected_package: pkg,
            post_price: price,
          };
        });

        formData.append("publishers", JSON.stringify(publishersData));

        // Calculate an average price to send as post_price
        const prices = publishersData
          .map((p) => p?.post_price)
          .filter((p) => p !== null && p !== undefined);

        if (prices.length > 0) {
          const avgPrice = prices.reduce((a, b) => a + b, 0) / prices.length;
          formData.append("post_price", avgPrice.toString());
        }
      }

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
        setPlanStep(1);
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

  // Publisher filtering and pagination
  const currentPublishersList = publishersList;
  const currentLoadingPublishers = loadingPublishers;

  const filteredPublishers = useMemo(() => {
    return publishersList.filter((pub) => {
      if (
        pubSearchTerm &&
        !pub.domain.toLowerCase().includes(pubSearchTerm.toLowerCase())
      )
        return false;
      if (pubFilters.minDA && (pub.rank || 0) < Number(pubFilters.minDA))
        return false;
      if (pubFilters.maxDA && (pub.rank || 0) > Number(pubFilters.maxDA))
        return false;
      if (
        pubFilters.minPrice &&
        (pub?.post_price || 0) < Number(pubFilters.minPrice)
      )
        return false;
      if (
        pubFilters.maxPrice &&
        (pub?.post_price || 0) > Number(pubFilters.maxPrice)
      )
        return false;
      if (
        pubFilters.maxSpamScore &&
        (pub.spam_score || 0) > Number(pubFilters.maxSpamScore)
      )
        return false;
      return true;
    });
  }, [publishersList, pubSearchTerm, pubFilters]);

  const pubTotalItems = filteredPublishers.length;
  const pubTotalPages = Math.ceil(pubTotalItems / pubPageSize);
  const pubStartIndex = (pubCurrentPage - 1) * pubPageSize;
  const pubEndIndex = Math.min(pubStartIndex + pubPageSize, pubTotalItems);
  const paginatedPublishers = filteredPublishers.slice(
    pubStartIndex,
    pubEndIndex,
  );

  const toggleLandingPageSort = (
    key: "backlinks" | "backlinks_spam_score" | "referring_domains",
  ) => {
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
      const result = await getDomainKeywords(project?.domain, {
        language_code: project?.language_code,
        location_code: project?.location_code,
      });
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
      const cleanProjectDomain = project.domain
        .replace(/^https?:\/\//, "")
        .replace(/^www\./, "")
        .replace(/\/$/, "");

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
        newLandingPageBudget ? parseFloat(newLandingPageBudget) : 0,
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
              prev.map((p) =>
                p.id === result.data.id ? analysisResult.data : p,
              ),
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
        setCompetitors(
          result.data.sort(
            (a: any, b: any) => b.domain_authority - a.domain_authority,
          ),
        );
      }
      toast.success("Competitors updated");
    } catch (error) {
      console.error("Error refreshing competitors:", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to refresh competitors",
      );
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

  console.log("Landing pages", landingPages, paginatedPublishers);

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
                className={`h-3 w-3 mr-1 ${
                  Number(
                    calculateImprovement(
                      project.domainAuthority,
                      project.initialDomainAuthority,
                    ),
                  ) > 0
                    ? "text-green-500"
                    : "text-red-500"
                }`}
              />
              {calculateImprovement(
                project.domainAuthority,
                project.initialDomainAuthority,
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
            <div className="text-2xl font-bold">{project.spamScore}/100</div>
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
                {competitors.find((c) => c.domain === project.domain)
                  ?.seo_metrics?.referring_domains || 0}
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
                Monthly visitors 
              </div>
              <div className="text-2xl font-bold flex items-center">
                <Globe2 className="h-5 w-5 text-muted-foreground mr-1" />
                {project?.monthly_visitors || 0}
              </div>
              <div className="text-xs text-muted-foreground">
                unique visitors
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
      <Tabs
        value={activeTab}
        onValueChange={setActiveTab}
        className="space-y-4"
      >
        <div className="flex justify-between items-center">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="landing-pages">Landing Pages</TabsTrigger>
            <TabsTrigger value="backlinks">Backlinks</TabsTrigger>
            <TabsTrigger value="plan">Backlink Plan</TabsTrigger>
            <TabsTrigger value="competitors">Competitors</TabsTrigger>
            <TabsTrigger value="da-history">DA History</TabsTrigger>
          </TabsList>
          <div className="ml-10">
            {/* Generate Plan Action */}
            {activeTab === "landing-pages" && (
              <Button
                size="lg"
                variant="default"
                onClick={() => setIsPlanDialogOpen(true)}
                className="gap-2"
                disabled={selectedPlanLandingPageIds.length === 0}
              >
                <ArrowRight className="h-5 w-5" />
                Generate Backlink Plan
              </Button>
            )}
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
                    <CardDescription>
                      Critical on-page issues detected
                    </CardDescription>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsMetaDetailsDialogOpen(true)}
                  >
                    <Eye className="h-4 w-4 mr-2" />
                    View Details
                  </Button>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {Object.keys(seoErrors).length > 0 ? (
                      Object.keys(seoErrors).map((key: string) => (
                        <div
                          key={key}
                          className="flex justify-between items-center text-sm border-b pb-2 last:border-0"
                        >
                          <span className="capitalize">
                            {key.replace(/_/g, " ")}
                          </span>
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
                  <CardDescription>
                    Comparison against top competitors
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <div className="text-sm">
                        <p className="font-medium">Avg. Competitor Backlinks</p>
                        <p className="text-xs text-muted-foreground">
                          Referring domains count
                        </p>
                      </div>
                      <span className="text-xl font-bold">
                        {avgCompetitorBacklinks}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <div className="text-sm">
                        <p className="font-medium">Avg. Competitor DA</p>
                        <p className="text-xs text-muted-foreground">
                          Domain Authority
                        </p>
                      </div>
                      <span className="text-xl font-bold">
                        {avgCompetitorDA}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <div className="text-sm">
                        <p className="font-medium">
                          Avg. Competitor backlinks referring domains
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Referring domains count
                        </p>
                      </div>
                      <span className="text-xl font-bold">
                        {avgCompetitorReferringDomains}
                      </span>
                    </div>
                    <div className="pt-2 border-t">
                      <div className="flex justify-between items-center text-primary">
                        <div className="text-sm font-medium">
                          Backlinks Needed to Win
                        </div>
                        <span className="text-xl font-bold">
                          {backlinksNeeded}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        Estimated referring domains needed to outrank
                        competitors on shared keywords.
                      </p>
                    </div>
                    <div className="pt-2">
                      <div className="flex justify-between items-center text-primary">
                        <div className="text-sm font-medium">
                          DA target to Win
                        </div>
                        <span className="text-xl font-bold">
                          {avgCompetitorDA + 1}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        Estimated Domain Authority needed to outrank competitors
                        on shared keywords.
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
                <CardDescription>
                  Keywords where your domain appears in search results
                </CardDescription>
              </CardHeader>
              <CardContent>
                {keywords.length > 0 ? (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Keyword</TableHead>
                        <TableHead>Rank</TableHead>
                        <TableHead>Search Volume</TableHead>
                        <TableHead className="text-right">
                          Keyword difficulty
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {keywords.slice(0, 5).map((kw: any, i: number) => (
                        <TableRow key={i}>
                          <TableCell className="font-medium">
                            {kw?.item?.keyword_data?.keyword ||
                              kw.keyword ||
                              "-"}
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant={
                                kw?.item?.keyword_data?.avg_backlinks_info
                                  ?.rank <= 3
                                  ? "default"
                                  : kw?.item?.keyword_data?.avg_backlinks_info
                                        ?.rank <= 10
                                    ? "default"
                                    : "secondary"
                              }
                            >
                              #
                              {Math.round(
                                kw?.item?.keyword_data?.avg_backlinks_info
                                  ?.rank,
                              ) ||
                                kw.rank ||
                                "-"}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {kw?.keyword_data?.search_volume?.toLocaleString() ||
                              kw.search_volume?.toLocaleString() ||
                              "-"}
                          </TableCell>
                          <TableCell className="text-right">
                            {typeof kw?.item?.keyword_data?.keyword_properties
                              ?.keyword_difficulty === "number" ||
                            typeof kw?.item?.keyword_data?.keyword_properties
                              ?.keyword_difficulty === "string"
                              ? kw?.item?.keyword_data?.keyword_properties?.keyword_difficulty.toLocaleString() ||
                                kw?.item?.keyword_data?.keyword_properties?.keyword_difficulty?.toLocaleString() ||
                                "-"
                              : "-"}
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
              <Button
                onClick={() => setIsLandingPageDialogOpen(true)}
                size="sm"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Page
              </Button>
            </CardHeader>
            <CardContent>
              {landingPages.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[40px]">
                        <Checkbox
                          checked={
                            landingPages.length > 0 &&
                            selectedPlanLandingPageIds.length ===
                              landingPages.length
                          }
                          onCheckedChange={(checked) => {
                            if (checked) {
                              setSelectedPlanLandingPageIds(
                                landingPages.map((p) => p.id),
                              );
                            } else {
                              setSelectedPlanLandingPageIds([]);
                            }
                          }}
                        />
                      </TableHead>
                      <TableHead>Page Name</TableHead>
                      <TableHead>URL</TableHead>
                      <TableHead>Budget</TableHead>
                      <TableHead>SEO Score</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {landingPages.map((page) => {
                      const isSelected = selectedPlanLandingPageIds.includes(
                        page.id,
                      );
                      return (
                        <TableRow
                          key={page.id}
                          className={isSelected ? "bg-muted/50" : ""}
                        >
                          <TableCell>
                            <Checkbox
                              checked={isSelected}
                              onCheckedChange={(checked) => {
                                setSelectedPlanLandingPageIds((prev) =>
                                  checked
                                    ? [...prev, page.id]
                                    : prev.filter((id) => id !== page.id),
                                );
                              }}
                            />
                          </TableCell>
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
                              <Badge
                                variant={
                                  page.seo_score >= 80
                                    ? "default"
                                    : page.seo_score >= 50
                                      ? "destructive"
                                      : "secondary"
                                }
                              >
                                {page.seo_score}/100
                              </Badge>
                            ) : (
                              <span className="text-muted-foreground text-xs">
                                Pending
                              </span>
                            )}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Button variant="outline" size="sm" asChild>
                                <Link
                                  href={`/client/projects/${project.id}/landing-pages/${page.id}`}
                                >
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
                      );
                    })}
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
              <Button
                onClick={handleRefreshCompetitors}
                size="sm"
                variant="outline"
                disabled={saving}
              >
                {saving ? "Refreshing..." : "Refresh Competitors"}
              </Button>
            </CardHeader>
            <CardContent>
              {competitors.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Domain</TableHead> <TableHead>DA</TableHead>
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
                        <TableCell>
                          {comp.seo_metrics?.main_domain_rank || 0}
                        </TableCell>
                        <TableCell>
                          {comp.seo_metrics?.backlinks || 0}
                        </TableCell>
                        <TableCell>
                          {comp.seo_metrics?.backlinks_spam_score || 0}/100
                        </TableCell>
                        <TableCell>
                          {comp.seo_metrics?.referring_domains || 0}
                        </TableCell>
                        <TableCell>
                          {comp.full_domain_metrics?.paid?.etv?.toLocaleString() ||
                            "0"}
                          ,{" "}
                          {comp.seo_metrics?.paid?.estimated_paid_traffic_cost?.toLocaleString() ||
                            "0"}
                        </TableCell>
                        <TableCell>
                          {comp.full_domain_metrics?.organic?.etv?.toLocaleString() ||
                            "0"}
                          ,{" "}
                          {comp.full_domain_metrics?.organic?.estimated_paid_traffic_cost?.toLocaleString() ||
                            "0"}
                        </TableCell>
                        <TableCell>
                          {comp.avg_traffic.toLocaleString()}
                        </TableCell>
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
                  <span className="font-medium">doFollow:</span>{" "}
                  {doFollowPercentage}%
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
                    <TableHead className="text-right">DA</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {backlinks.map((backlink) => (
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
                              <CheckCircle className="h-3 w-3 mr-1" /> doFollow
                            </span>
                          ) : (
                            <span className="flex items-center text-amber-600">
                              <XCircle className="h-3 w-3 mr-1" /> noFollow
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
                          {backlink.targetUrl.replace(/^https?:\/\//, "")}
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
                  ))}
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
      <Dialog
        open={isLandingPageDialogOpen}
        onOpenChange={setIsLandingPageDialogOpen}
      >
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
            <Button
              variant="outline"
              onClick={() => setIsLandingPageDialogOpen(false)}
            >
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
            setPlanStep(1);
            setSelectedPublisherPrice(null);
            setSelectedPublisherDomain(null);
            setSelectedPublisher(null);

            // Initialize selection if empty
            /*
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
            */
          } else {
            setLandingPagePickerOpen(false);
          }
        }}
      >
        <DialogContent className="sm:max-w-[800px] max-h-[95vh] overflow-auto bg-white">
          <DialogHeader>
            <DialogTitle>Generate Backlink Plan</DialogTitle>
            <DialogDescription>
              Create a strategic backlink acquisition plan for {project.domain}
            </DialogDescription>
          </DialogHeader>

          {/* Steps Indicator */}
          <div className="flex items-center justify-center space-x-4 mb-4 mt-2">
            <div
              className={`flex flex-col items-center ${planStep >= 1 ? "text-primary" : "text-muted-foreground"}`}
            >
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center border-2 ${planStep >= 1 ? "border-primary bg-primary text-primary-foreground" : "border-muted-foreground"}`}
              >
                1
              </div>
              <span className="text-xs mt-1 font-medium">Requirements</span>
            </div>
            <div className="w-16 h-[2px] bg-muted-foreground/30"></div>
            <div
              className={`flex flex-col items-center ${planStep >= 2 ? "text-primary" : "text-muted-foreground"}`}
            >
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center border-2 ${planStep >= 2 ? "border-primary bg-primary text-primary-foreground" : "border-muted-foreground"}`}
              >
                2
              </div>
              <span className="text-xs mt-1 font-medium">Select Publisher</span>
            </div>
          </div>

          <div className="py-2">
            {planStep === 1 && (
              <div className="grid gap-6">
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
                    <Label htmlFor="plan-months">
                      Campaign Duration (Months)
                    </Label>
                    <Input
                      id="plan-months"
                      type="number"
                      inputMode="numeric"
                      min={1}
                      value={planMonths}
                      onChange={(e) => setPlanMonths(e.target.value)}
                    />
                    <p className="text-xs text-muted-foreground">
                      Distributes budget and link building strategy across
                      months.
                    </p>
                  </div>
                  <div className="grid gap-2 sm:col-span-2">
                    <Label htmlFor="plan-prompt">Your Requirements</Label>
                    <Textarea
                      id="plan-prompt"
                      value={clientPrompt}
                      onChange={(e) => setClientPrompt(e.target.value)}
                      className="min-h-[100px]"
                    />
                    <p className="text-xs text-muted-foreground">
                      Describe your SEO needs for the AI to generate a tailored
                      plan.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {planStep === 2 && (
              <div className="grid gap-4">
                {/* Budget Display Above Filters */}
                {(() => {
                  const currentBudget = Number(planBudget) || 0;
                  const remainingBudget =
                    currentBudget -
                    selectedCompanies.reduce((total, c) => {
                      const pkg = selectedPackages[c.id];
                      if (pkg && pkg.price) {
                        const p =
                          typeof pkg.price === "string"
                            ? parseFloat(pkg.price.replace(/[^0-9.]/g, ""))
                            : pkg.price;
                        return total + (isNaN(p) ? 0 : p);
                      }
                      return total + (c?.post_price || c.starting_price || 0);
                    }, 0);

                  return (
                    <div className="flex justify-between items-center bg-muted/50 p-4 rounded-lg border mb-2">
                      <div>
                        <span className="text-sm text-muted-foreground block mb-1">
                          Total Budget
                        </span>
                        <span className="text-xl font-semibold">
                          {currentBudget} EUR
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="text-sm text-muted-foreground block mb-1">
                          Remaining
                        </span>
                        <span
                          className={`text-xl font-semibold ${
                            remainingBudget >= 0
                              ? "text-green-600"
                              : "text-red-600"
                          }`}
                        >
                          {remainingBudget.toFixed(2)} EUR
                        </span>
                      </div>
                    </div>
                  );
                })()}

                {/* Tabs removed as per requirement */}

                {/* {publisherTab === "companies" && (
                  <>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                      <div className="col-span-2 md:col-span-1">
                        <Label className="text-xs">Search</Label>
                        <Input
                          placeholder="Domain..."
                          value={pubSearchTerm}
                          onChange={(e) => {
                            setPubSearchTerm(e.target.value);
                            setPubCurrentPage(1);
                          }}
                          className="h-8 text-xs"
                        />
                      </div>
                      <div className="col-span-2 md:col-span-1">
                        <Label className="text-xs">Niche</Label>
                        <div className="h-8">
                          <NicheSelector
                            categories={categories}
                            value={pubFilters.niche}
                            onChange={(val) => {
                              setPubFilters({ ...pubFilters, niche: val });
                              setPubCurrentPage(1);
                            }}
                          />
                        </div>
                      </div>
                      <div>
                        <Label className="text-xs">Language</Label>
                        <select
                          className="w-full rounded-md border border-input bg-background px-3 py-1 text-xs h-8"
                          value={pubFilters.language}
                          onChange={(e) => {
                            setPubFilters({
                              ...pubFilters,
                              language: e.target.value,
                            });
                            setPubCurrentPage(1);
                          }}
                        >
                          <option value="">All Languages</option>
                          {Object.keys(LANGUAGE_MAPPING).map((l) => (
                            <option key={l} value={l}>
                              {l}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <Label className="text-xs">Country</Label>
                        <select
                          className="w-full rounded-md border border-input bg-background px-3 py-1 text-xs h-8"
                          value={pubFilters.country}
                          onChange={(e) => {
                            setPubFilters({
                              ...pubFilters,
                              country: e.target.value,
                            });
                            setPubCurrentPage(1);
                          }}
                        >
                          <option value="">All Countries</option>
                          {Object.keys(COUNTRY_MAPPING).map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                      <div className="flex gap-1">
                        <div className="flex-1">
                          <Label className="text-xs">Min DA</Label>
                          <Input
                            type="number"
                            placeholder="30"
                            value={pubFilters.minDA}
                            onChange={(e) => {
                              setPubFilters({
                                ...pubFilters,
                                minDA: e.target.value,
                              });
                              setPubCurrentPage(1);
                            }}
                            className="h-8 text-xs"
                          />
                        </div>
                        <div className="flex-1">
                          <Label className="text-xs">Max DA</Label>
                          <Input
                            type="number"
                            placeholder="60"
                            value={pubFilters.maxDA}
                            onChange={(e) => {
                              setPubFilters({
                                ...pubFilters,
                                maxDA: e.target.value,
                              });
                              setPubCurrentPage(1);
                            }}
                            className="h-8 text-xs"
                          />
                        </div>
                      </div>
                      <div className="flex gap-1">
                        <div className="flex-1">
                          <Label className="text-xs">Min Price</Label>
                          <Input
                            type="number"
                            placeholder="20"
                            value={pubFilters.minPrice}
                            onChange={(e) => {
                              setPubFilters({
                                ...pubFilters,
                                minPrice: e.target.value,
                              });
                              setPubCurrentPage(1);
                            }}
                            className="h-8 text-xs"
                          />
                        </div>
                        <div className="flex-1">
                          <Label className="text-xs">Max Price</Label>
                          <Input
                            type="number"
                            placeholder="100"
                            value={pubFilters.maxPrice}
                            onChange={(e) => {
                              setPubFilters({
                                ...pubFilters,
                                maxPrice: e.target.value,
                              });
                              setPubCurrentPage(1);
                            }}
                            className="h-8 text-xs"
                          />
                        </div>
                      </div>
                      <div>
                        <Label className="text-xs">Max Spam %</Label>
                        <Input
                          type="number"
                          placeholder="3"
                          value={pubFilters.maxSpamScore}
                          onChange={(e) => {
                            setPubFilters({
                              ...pubFilters,
                              maxSpamScore: e.target.value,
                            });
                            setPubCurrentPage(1);
                          }}
                          className="h-8 text-xs"
                        />
                      </div>
                      <div className="flex items-end">
                        <Button
                          variant="outline"
                          className="h-8 text-xs w-full"
                          onClick={() => {
                            setPubFilters({
                              minDA: "",
                              maxDA: "",
                              minPrice: "",
                              maxPrice: "",
                              maxSpamScore: "",
                              niche: "",
                              language: "",
                              country: "",
                            });
                            setPubSearchTerm("");
                            setPubCurrentPage(1);
                          }}
                        >
                          Reset
                        </Button>
                      </div>
                    </div>
                  </>
                )}

                {publisherTab === "freelancer" && (
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
                    <div className="col-span-2 md:col-span-1">
                      <Label className="text-xs">Search Name/URL</Label>
                      <Input
                        placeholder="Search..."
                        value={freelanceFilters.searchTerm}
                        onChange={(e) => {
                          setFreelanceFilters({
                            ...freelanceFilters,
                            searchTerm: e.target.value,
                          });
                          setPubCurrentPage(1);
                        }}
                        className="h-8 text-xs"
                      />
                    </div>
                    <div>
                      <Label className="text-xs">Min Rating</Label>
                      <Input
                        type="number"
                        placeholder="4.0"
                        step="0.1"
                        value={freelanceFilters.minRating}
                        onChange={(e) => {
                          setFreelanceFilters({
                            ...freelanceFilters,
                            minRating: e.target.value,
                          });
                          setPubCurrentPage(1);
                        }}
                        className="h-8 text-xs"
                      />
                    </div>
                    <div>
                      <Label className="text-xs">Min Reviews</Label>
                      <Input
                        type="number"
                        placeholder="10"
                        value={freelanceFilters.minReviews}
                        onChange={(e) => {
                          setFreelanceFilters({
                            ...freelanceFilters,
                            minReviews: e.target.value,
                          });
                          setPubCurrentPage(1);
                        }}
                        className="h-8 text-xs"
                      />
                    </div>
                    <div>
                      <Label className="text-xs">Max Price</Label>
                      <Input
                        type="number"
                        placeholder="50"
                        value={freelanceFilters.maxPrice}
                        onChange={(e) => {
                          setFreelanceFilters({
                            ...freelanceFilters,
                            maxPrice: e.target.value,
                          });
                          setPubCurrentPage(1);
                        }}
                        className="h-8 text-xs"
                      />
                    </div>
                    <div className="flex items-end">
                      <Button
                        variant="outline"
                        className="h-8 text-xs w-full"
                        onClick={() => {
                          setFreelanceFilters({
                            minRating: "",
                            minReviews: "",
                            minPrice: "",
                            maxPrice: "",
                            searchTerm: "",
                          });
                          setPubCurrentPage(1);
                        }}
                      >
                        Reset
                      </Button>
                    </div>
                  </div>
                )} */}

                <div className="rounded-md border h-[300px] overflow-hidden flex flex-col mt-4">
                  <div className="grid grid-cols-9 bg-muted p-2 text-xs font-medium border-b shrink-0">
                    <div className="col-span-2">Domain</div>
                    <div className="">Publisher</div>
                    <div>DA</div>
                    <div>Spam</div>
                    <div className="text-right">Price</div>
                    <div className="text-right col-span-3">Action</div>
                  </div>

                  <div className="overflow-y-auto flex-1 p-0">
                    {currentLoadingPublishers ? (
                      <div className="flex h-full items-center justify-center text-muted-foreground">
                        <Loader2 className="h-5 w-5 animate-spin mr-2" />{" "}
                        Loading...
                      </div>
                    ) : paginatedPublishers.length === 0 ? (
                      <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                        No publishers found.
                      </div>
                    ) : (
                      paginatedPublishers.map((pub) => {
                        const isSelected = selectedCompanyIds.includes(pub.id);

                        const hasPackages =
                          pub.pricing_tiers &&
                          (Array.isArray(pub.pricing_tiers)
                            ? pub.pricing_tiers
                            : []
                          ).length > 0;

                        return (
                          <div
                            key={pub.domain}
                            className={`grid grid-cols-9 p-2 text-sm border-b last:border-0 items-center transition-colors ${isSelected ? "bg-primary/10" : "hover:bg-muted/50"}`}
                          >
                            <div
                              className="col-span-2 font-medium truncate pr-2"
                              title={pub.domain}
                            >
                              {pub.domain}
                            </div>
                            <div
                              className="col-span-1 font-medium truncate pr-2"
                              title={pub.seller_name}
                            >
                              {pub.seller_name}
                            </div>
                            <div>{pub?.rank || "N/A"}</div>
                            <div>
                              <span
                                className={`px-1.5 py-0.5 rounded text-xs ${
                                  (pub.spam_score || 0) <= 30
                                    ? "bg-green-100 text-green-800"
                                    : (pub.spam_score || 0) <= 60
                                      ? "bg-orange-100 text-orange-800"
                                      : "bg-red-100 text-red-800"
                                }`}
                              >
                                {pub.spam_score || 0}%
                              </span>
                            </div>
                            <div className="text-right font-medium">
                              {pub.pricing_tiers
                                ? pub.pricing_tiers[0].price
                                : pub?.post_price !== null &&
                                    pub?.post_price !== undefined
                                  ? `${pub?.post_price} €`
                                  : "N/A"}
                            </div>
                            <div className="col-span-3 text-right flex items-center justify-end gap-2">
                              {hasPackages && (
                                <Button
                                  size="sm"
                                  variant={
                                    isSelected && selectedPackages[pub.id]
                                      ? "default"
                                      : "outline"
                                  }
                                  className="h-7 text-xs"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setViewingFreelancer(pub);
                                  }}
                                >
                                  {isSelected && selectedPackages[pub.id]
                                    ? "Selected"
                                    : "View packages"}
                                </Button>
                              )}

                              {!hasPackages && (
                                <Button
                                  size="sm"
                                  variant={isSelected ? "default" : "outline"}
                                  className={
                                    !isSelected &&
                                    (Number(planBudget) || 0) -
                                      selectedCompanies.reduce((total, c) => {
                                        const pkg = selectedPackages[c.id];
                                        if (pkg && pkg.price) {
                                          const p =
                                            typeof pkg.price === "string"
                                              ? parseFloat(
                                                  pkg.price.replace(
                                                    /[^0-9.]/g,
                                                    "",
                                                  ),
                                                )
                                              : pkg.price;
                                          return total + (isNaN(p) ? 0 : p);
                                        }
                                        return (
                                          total +
                                          (c?.post_price ||
                                            c.starting_price ||
                                            0)
                                        );
                                      }, 0) <
                                      pub?.post_price
                                      ? "h-7 text-xs opacity-50 cursor-not-allowed"
                                      : "h-7 text-xs"
                                  }
                                  onClick={() => {
                                    if (isSelected) {
                                      // Deselect
                                      const newPkgs = { ...selectedPackages };
                                      delete newPkgs[pub.id];
                                      setSelectedPackages(newPkgs);
                                      setSelectedCompanyIds((prev) =>
                                        prev.filter((id) => id !== pub.id),
                                      );
                                      setSelectedCompanies((prev) =>
                                        prev.filter((c) => c.id !== pub.id),
                                      );
                                    } else {
                                      // Select
                                      setSelectedCompanyIds((prev) => [
                                        ...prev,
                                        pub.id,
                                      ]);
                                      setSelectedCompanies((prev) => [
                                        ...prev,
                                        pub,
                                      ]);
                                    }
                                  }}
                                  disabled={
                                    pub?.post_price === null ||
                                    pub?.post_price === undefined ||
                                    (!isSelected &&
                                      (Number(planBudget) || 0) -
                                        selectedCompanies.reduce((total, c) => {
                                          const pkg = selectedPackages[c.id];
                                          if (pkg && pkg.price) {
                                            const p =
                                              typeof pkg.price === "string"
                                                ? parseFloat(
                                                    pkg.price.replace(
                                                      /[^0-9.]/g,
                                                      "",
                                                    ),
                                                  )
                                                : pkg.price;
                                            return total + (isNaN(p) ? 0 : p);
                                          }
                                          return (
                                            total +
                                            (c?.post_price ||
                                              c.starting_price ||
                                              0)
                                          );
                                        }, 0) <
                                        pub?.post_price)
                                  }
                                >
                                  {isSelected
                                    ? "Selected"
                                    : !isSelected &&
                                        (Number(planBudget) || 0) -
                                          selectedCompanies.reduce(
                                            (total, c) => {
                                              const pkg =
                                                selectedPackages[c.id];
                                              if (pkg && pkg.price) {
                                                const p =
                                                  typeof pkg.price === "string"
                                                    ? parseFloat(
                                                        pkg.price.replace(
                                                          /[^0-9.]/g,
                                                          "",
                                                        ),
                                                      )
                                                    : pkg.price;
                                                return (
                                                  total + (isNaN(p) ? 0 : p)
                                                );
                                              }
                                              return (
                                                total +
                                                (c?.post_price ||
                                                  c.starting_price ||
                                                  0)
                                              );
                                            },
                                            0,
                                          ) <
                                          pub?.post_price
                                      ? "Over Budget"
                                      : "Select"}
                                </Button>
                              )}
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between mt-1">
                  <div className="flex items-center space-x-2">
                    <select
                      className="rounded-md border border-input bg-background px-2 py-1 text-xs"
                      value={pubPageSize}
                      onChange={(e) => {
                        setPubPageSize(Number(e.target.value));
                        setPubCurrentPage(1);
                      }}
                    >
                      <option value={5}>5</option>
                      <option value={10}>10</option>
                      <option value={30}>30</option>
                      <option value={50}>50</option>
                      <option value={100}>100</option>
                      <option value={500}>500</option>
                    </select>
                    <span className="text-xs text-muted-foreground">
                      Showing {pubTotalItems > 0 ? pubStartIndex + 1 : 0}-
                      {pubEndIndex} of {pubTotalItems}
                    </span>
                  </div>
                  <div className="flex gap-1">
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-7 px-2 text-xs"
                      disabled={pubCurrentPage === 1}
                      onClick={() => setPubCurrentPage((p) => p - 1)}
                    >
                      Prev
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-7 px-2 text-xs"
                      disabled={pubCurrentPage >= pubTotalPages}
                      onClick={() => setPubCurrentPage((p) => p + 1)}
                    >
                      Next
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </div>

          <DialogFooter className="mt-4 border-t pt-4">
            <Button
              variant="outline"
              onClick={() => setIsPlanDialogOpen(false)}
            >
              Cancel
            </Button>
            {planStep === 1 ? (
              <Button onClick={() => setPlanStep(2)}>
                Next: Select Publisher
              </Button>
            ) : (
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setPlanStep(1)}>
                  Back
                </Button>
                <Button
                  onClick={handleGeneratePlan}
                  disabled={generatingPlan || selectedCompanies.length === 0}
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
              </div>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Freelancer Package View Dialog */}
      <Dialog
        open={!!viewingFreelancer}
        onOpenChange={(open) => {
          if (!open) setViewingFreelancer(null);
        }}
      >
        <DialogContent className="sm:max-w-[700px] max-h-[85vh] overflow-y-auto p-0">
          <div className="p-6">
            <DialogHeader className="mb-2">
              <div className="flex justify-between items-start">
                <div>
                  <DialogTitle className="text-2xl font-semibold text-foreground">
                    Packages of{" "}
                    {viewingFreelancer?.seller_name &&
                    viewingFreelancer?.seller_name !== "Unknown"
                      ? viewingFreelancer?.seller_name
                      : viewingFreelancer?.domain ||
                        viewingFreelancer?.seller_name}
                  </DialogTitle>
                  <DialogDescription className="text-muted-foreground mt-1 text-base">
                    Select a package for your backlink plan.
                  </DialogDescription>
                </div>
              </div>
            </DialogHeader>

            {/* Budget Display inside the dialog */}
            {(() => {
              const currentBudget = Number(planBudget) || 0;
              const remainingBudget =
                currentBudget -
                selectedCompanies.reduce((total, c) => {
                  const pkg = selectedPackages[c.id];
                  if (pkg && pkg.price) {
                    const p =
                      typeof pkg.price === "string"
                        ? parseFloat(pkg.price.replace(/[^0-9.]/g, ""))
                        : pkg.price;
                    return total + (isNaN(p) ? 0 : p);
                  }
                  return total + (c?.post_price || c.starting_price || 0);
                }, 0);
              return (
                <div className="flex justify-between items-center bg-muted/50 p-4 rounded-lg my-4 border">
                  <div>
                    <span className="text-sm text-muted-foreground block mb-1">
                      Total Budget
                    </span>
                    <span className="text-xl font-semibold">
                      {currentBudget} EUR
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-sm text-muted-foreground block mb-1">
                      Remaining
                    </span>
                    <span
                      className={`text-xl font-semibold ${
                        remainingBudget >= 0 ? "text-green-600" : "text-red-600"
                      }`}
                    >
                      {remainingBudget.toFixed(2)} EUR
                    </span>
                  </div>
                </div>
              );
            })()}

            <div className="grid gap-6 py-2">
              {viewingFreelancer?.pricing_tiers &&
              (Array.isArray(viewingFreelancer.pricing_tiers)
                ? viewingFreelancer.pricing_tiers
                : []
              ).length > 0 ? (
                (Array.isArray(viewingFreelancer.pricing_tiers)
                  ? viewingFreelancer.pricing_tiers
                  : []
                ).map((pkg: any, idx: number) => {
                  const selPkg = selectedPackages[viewingFreelancer.id];
                  const isSelected =
                    publisherTab === "companies"
                      ? selectedCompanyIds.includes(viewingFreelancer.id) &&
                        !!selPkg &&
                        ((selPkg.tier_name &&
                          selPkg.tier_name === pkg.tier_name) ||
                          (selPkg.name && selPkg.name === pkg.name) ||
                          (selPkg.tier_name && selPkg.tier_name === pkg.name) ||
                          (selPkg.name && selPkg.name === pkg.tier_name) ||
                          // If no name/tier_name exists, compare by stringified object or index
                          JSON.stringify(selPkg) === JSON.stringify(pkg))
                      : !!selPkg &&
                        ((selPkg.tier_name &&
                          selPkg.tier_name === pkg.tier_name) ||
                          (selPkg.name && selPkg.name === pkg.name) ||
                          (selPkg.tier_name && selPkg.tier_name === pkg.name) ||
                          (selPkg.name && selPkg.name === pkg.tier_name) ||
                          JSON.stringify(selPkg) === JSON.stringify(pkg));

                  // Safely render price and extract numeric value for budget checking
                  let displayPrice = "N/A";
                  let numericPrice = 0;
                  if (pkg && pkg.price !== undefined && pkg.price !== null) {
                    if (typeof pkg.price === "object") {
                      try {
                        displayPrice = JSON.stringify(pkg.price);
                      } catch (e) {
                        displayPrice = "Invalid Price";
                      }
                    } else {
                      displayPrice = String(pkg.price);
                      const p = parseFloat(
                        displayPrice.replace(/[^0-9.]/g, ""),
                      );
                      if (!isNaN(p)) numericPrice = p;
                    }
                  }

                  // Calculate remaining budget if this package were selected
                  // (Subtract currently selected packages EXCEPT this freelancer's, then subtract this package's price)
                  const companiesCost = selectedCompanies.reduce((total, c) => {
                    if (c.id === viewingFreelancer.id) return total; // Skip current company's old package cost
                    const fPkg = selectedPackages[c.id];
                    if (fPkg && fPkg.price) {
                      const p =
                        typeof fPkg.price === "string"
                          ? parseFloat(fPkg.price.replace(/[^0-9.]/g, ""))
                          : fPkg.price;
                      return total + (isNaN(p) ? 0 : p);
                    }
                    return total + (c?.post_price || c.starting_price || 0);
                  }, 0);

                  const currentBudget = Number(planBudget) || 0;
                  const wouldExceedBudget =
                    companiesCost + numericPrice > currentBudget;

                  // Safely render description
                  let displayDesc = "";
                  if (
                    pkg &&
                    pkg.description !== undefined &&
                    pkg.description !== null
                  ) {
                    if (typeof pkg.description === "object") {
                      try {
                        displayDesc = JSON.stringify(pkg.description);
                      } catch (e) {
                        displayDesc = "";
                      }
                    } else {
                      displayDesc = String(pkg.description);
                    }
                  }

                  return (
                    <Card
                      key={idx}
                      className={`border ${isSelected ? "border-primary shadow-sm" : ""} overflow-hidden`}
                    >
                      <div className="p-5">
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <h3 className="text-xl font-medium text-foreground mb-2">
                              {pkg?.tier_name || pkg?.name || "Unnamed Package"}
                            </h3>
                            <div className="flex flex-col gap-2 mt-2">
                              <div className="flex items-center gap-1.5 text-base font-medium text-[#10b981]">
                                <CreditCard className="w-4 h-4" />
                                <span>{displayPrice} EUR</span>
                              </div>
                              <div className="flex gap-3">
                                {pkg?.delivery_time && (
                                  <div className="flex items-center gap-1.5 text-sm font-medium text-blue-600">
                                    <Clock className="w-4 h-4" />
                                    <span>{pkg?.delivery_time} delivery</span>
                                  </div>
                                )}
                                {pkg?.guest_posts && (
                                  <div className="flex items-center gap-1.5 text-sm font-medium text-blue-600">
                                    <Link2 className="w-4 h-4" />
                                    <span>{pkg?.guest_posts} guest posts</span>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                          <Button
                            variant="outline"
                            className={
                              isSelected
                                ? "border-primary text-primary hover:bg-primary/5"
                                : wouldExceedBudget
                                  ? "opacity-50 cursor-not-allowed"
                                  : ""
                            }
                            disabled={!isSelected && wouldExceedBudget}
                            onClick={() => {
                              if (publisherTab === "companies") {
                                if (isSelected) {
                                  const newPkgs = { ...selectedPackages };
                                  delete newPkgs[viewingFreelancer.id];
                                  setSelectedPackages(newPkgs);
                                  setSelectedCompanyIds((prev) =>
                                    prev.filter(
                                      (id) => id !== viewingFreelancer.id,
                                    ),
                                  );
                                  setSelectedCompanies((prev) =>
                                    prev.filter(
                                      (c) => c.id !== viewingFreelancer.id,
                                    ),
                                  );
                                } else {
                                  setSelectedPackages({
                                    ...selectedPackages,
                                    [viewingFreelancer.id]: pkg,
                                  });
                                  if (
                                    !selectedCompanyIds.includes(
                                      viewingFreelancer.id,
                                    )
                                  ) {
                                    setSelectedCompanyIds((prev) => [
                                      ...prev,
                                      viewingFreelancer.id,
                                    ]);
                                    setSelectedCompanies((prev) => [
                                      ...prev,
                                      viewingFreelancer,
                                    ]);
                                  }

                                  setTimeout(
                                    () => setViewingFreelancer(null),
                                    300,
                                  );
                                }
                              } else {
                                if (isSelected) {
                                  // Deselect
                                  const newPkgs = { ...selectedPackages };
                                  delete newPkgs[viewingFreelancer.id];
                                  setSelectedPackages(newPkgs);

                                  // Automatically deselect freelancer if no package is selected
                                  setSelectedFreelancerIds((prev) =>
                                    prev.filter(
                                      (id) => id !== viewingFreelancer.id,
                                    ),
                                  );
                                  setSelectedFreelancers((prev) =>
                                    prev.filter(
                                      (f) => f.id !== viewingFreelancer.id,
                                    ),
                                  );
                                } else {
                                  // Select
                                  setSelectedPackages({
                                    ...selectedPackages,
                                    [viewingFreelancer.id]: pkg,
                                  });
                                  // Also make sure the freelancer is selected
                                  if (
                                    !selectedFreelancerIds.includes(
                                      viewingFreelancer.id,
                                    )
                                  ) {
                                    setSelectedFreelancerIds((prev) => [
                                      ...prev,
                                      viewingFreelancer.id,
                                    ]);
                                    setSelectedFreelancers((prev) => [
                                      ...prev,
                                      viewingFreelancer,
                                    ]);
                                  }

                                  setTimeout(
                                    () => setViewingFreelancer(null),
                                    300,
                                  );
                                }
                              }
                            }}
                          >
                            {isSelected
                              ? "Selected"
                              : wouldExceedBudget
                                ? "Over Budget"
                                : "Select"}
                          </Button>
                        </div>

                        {displayDesc && (
                          <p className="text-sm text-muted-foreground mb-5">
                            {displayDesc}
                          </p>
                        )}

                        {pkg?.features &&
                          Array.isArray(pkg.features) &&
                          pkg.features.length > 0 && (
                            <ul className="text-sm space-y-2 text-muted-foreground">
                              {pkg.features.map(
                                (feature: any, fIdx: number) => {
                                  let displayFeature = "";
                                  if (typeof feature === "object") {
                                    try {
                                      displayFeature =
                                        feature?.value ||
                                        JSON.stringify(feature);
                                    } catch (e) {
                                      displayFeature = "Invalid feature";
                                    }
                                  } else {
                                    displayFeature = String(feature);
                                  }

                                  if (
                                    !displayFeature ||
                                    displayFeature === "undefined" ||
                                    displayFeature === "null"
                                  )
                                    return null;

                                  return (
                                    <li
                                      key={fIdx}
                                      className="flex items-start gap-2"
                                    >
                                      <CheckCircle className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
                                      <span>{displayFeature}</span>
                                    </li>
                                  );
                                },
                              )}
                            </ul>
                          )}
                      </div>
                    </Card>
                  );
                })
              ) : (
                <div className="text-center text-muted-foreground py-8">
                  No packages available for this freelancer.
                </div>
              )}
            </div>

            <DialogFooter className="mt-4 pt-4 border-t">
              <Button
                variant="outline"
                onClick={() => setViewingFreelancer(null)}
              >
                Close
              </Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>

      {/* Meta Info Details Dialog */}
      <Dialog
        open={isMetaDetailsDialogOpen}
        onOpenChange={setIsMetaDetailsDialogOpen}
      >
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
                  {[
                    "title",
                    "meta_title",
                    "description",
                    "canonical",
                    "favicon",
                  ].map((key) => (
                    <div key={key} className="border p-3 rounded-md">
                      <h4 className="font-semibold capitalize mb-1 text-sm text-muted-foreground">
                        {key.replace(/_/g, " ")}
                      </h4>
                      <p className="text-sm break-words">
                        {metaInfo[key] ? (
                          String(metaInfo[key])
                        ) : (
                          <span className="text-red-500 italic">Missing</span>
                        )}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Keywords */}
                <div className="border p-3 rounded-md">
                  <h4 className="font-semibold capitalize mb-1 text-sm text-muted-foreground">
                    Meta Keywords
                  </h4>
                  <p className="text-sm break-words">
                    {metaInfo.meta_keywords || (
                      <span className="text-red-500 italic">Missing</span>
                    )}
                  </p>
                </div>

                {/* H-Tags */}
                <div className="border p-3 rounded-md">
                  <h4 className="font-semibold capitalize mb-1 text-sm text-muted-foreground">
                    Heading Tags (htags)
                  </h4>
                  {metaInfo.htags ? (
                    <pre className="text-xs overflow-auto bg-muted p-2 rounded max-h-40">
                      {JSON.stringify(metaInfo.htags, null, 2)}
                    </pre>
                  ) : (
                    <span className="text-sm text-red-500 italic">
                      Missing / Null
                    </span>
                  )}
                </div>

                {/* Other Technical Details */}
                <div className="space-y-2">
                  <h4 className="font-semibold text-sm border-b pb-2">
                    Technical Metrics
                  </h4>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {Object.entries(metaInfo)
                      .filter(
                        ([key]) =>
                          ![
                            "title",
                            "meta_title",
                            "description",
                            "meta_keywords",
                            "canonical",
                            "favicon",
                            "content",
                            "htags",
                          ].includes(key),
                      )
                      .map(([key, value]) => (
                        <div
                          key={key}
                          className="text-sm border-b pb-1 last:border-0"
                        >
                          <span className="font-medium text-muted-foreground capitalize block text-xs mb-1">
                            {key.replace(/_/g, " ")}
                          </span>
                          <span
                            className="truncate block font-mono"
                            title={String(value)}
                          >
                            {value === null ? "null" : String(value)}
                          </span>
                        </div>
                      ))}
                  </div>
                </div>

                {/* Content Analysis */}
                {metaInfo.content && (
                  <div className="space-y-2">
                    <h4 className="font-semibold text-sm border-b pb-2">
                      Content Analysis
                    </h4>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                      {Object.entries(metaInfo.content).map(([key, value]) => (
                        <div
                          key={key}
                          className="text-sm border-b pb-1 last:border-0"
                        >
                          <span className="font-medium text-muted-foreground capitalize block text-xs mb-1">
                            {key.replace(/_/g, " ")}
                          </span>
                          <span className="font-mono">
                            {typeof value === "number"
                              ? value.toFixed(4)
                              : String(value)}
                          </span>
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
            <Button onClick={() => setIsMetaDetailsDialogOpen(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
