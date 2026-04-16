"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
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
  ExternalLink,
  Loader2,
  CheckCircle,
  LucideWatch,
  LucideTimer,
  LucidePen,
  LucidePencil,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { NicheSelector } from "./niche-selector";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";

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

interface Publisher {
  id: string;
  name: string;
  domain: string;
  niche: string;
  country: string;
  language: string;
  domainAuthority: number;
  organicEtv: number;
  spamScore: number;
  rank: number;
  pricePerLink: number;
  post_price: number;
  status: string;
  includesAiWriting: boolean;
  pricing_tiers?: any;
}

interface Category {
  id: number;
  name: string;
}

interface PublishersClientProps {
  initialPublishers: any[];
  categories: Category[];
}

export default function PublishersClient({
  initialPublishers,
  categories,
}: PublishersClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [postType, setPostType] = useState("article-posting");
  const [orderType, setOrderType] = useState("single");

  const [viewingPublisher, setViewingPublisher] = useState<Publisher | null>(
    null,
  );

  console.log("websites==>",initialPublishers);


  // Local state for filters to avoid excessive URL updates
  const [filters, setFilters] = useState({
    niche: searchParams.get("niche") || "",
    minDA: searchParams.get("minDA") || "",
    maxDA: searchParams.get("maxDA") || "",
    minPrice: searchParams.get("minPrice") || "",
    maxPrice: searchParams.get("maxPrice") || "",
    language: searchParams.get("language") || "",
    country: searchParams.get("country") || "",
    maxSpamScore: searchParams.get("maxSpamScore") || "",
  });

  // Effect to update local state when URL params change (e.g. back button)
  useEffect(() => {
    setFilters({
      niche: searchParams.get("niche") || "",
      minDA: searchParams.get("minDA") || "",
      maxDA: searchParams.get("maxDA") || "",
      minPrice: searchParams.get("minPrice") || "",
      maxPrice: searchParams.get("maxPrice") || "",
      language: searchParams.get("language") || "",
      country: searchParams.get("country") || "",
      maxSpamScore: searchParams.get("maxSpamScore") || "",
    });
  }, [searchParams]);

  // Apply filters triggers a URL update
  const applyFilters = () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (filters.niche) params.set("niche", filters.niche);
    if (filters.minDA) params.set("minDA", filters.minDA);
    if (filters.maxDA) params.set("maxDA", filters.maxDA);
    if (filters.minPrice) params.set("minPrice", filters.minPrice);
    if (filters.maxPrice) params.set("maxPrice", filters.maxPrice);
    if (filters.language) params.set("language", filters.language);
    if (filters.country) params.set("country", filters.country);
    if (filters.maxSpamScore) params.set("maxSpamScore", filters.maxSpamScore);

    router.push(`/client/publishers?${params.toString()}`);
    // Loading state will be reset when new props arrive?
    // Actually in Next.js App Router, navigating doesn't automatically reset component state unless key changes or strict mode.
    // We can rely on Suspense boundary in page.tsx or just manual timeout/effect.
    // Ideally we should use useTransition but we are using router.push.
  };

  // Reset loading when publishers change
  useEffect(() => {
    setLoading(false);
  }, [initialPublishers]);

  console.log();
  
  // Map initialPublishers to Publisher type (adding missing fields)
  const publishers: Publisher[] = initialPublishers.map((item: any) => {
    
    const categoryName =
    categories.find((c) => c.id.toString() === filters.niche)?.name ||
    "Various";
    console.log("categories==>", categories,item,filters,categoryName);

    
    return {
      id: item.id || item.domain,
      name: item.domain,
      domain: item.domain,
      niche: item.niche || "Various",
      country: filters.country || "USA",
      language: filters.language || "English",
      domainAuthority: item.rank
        ? Math.max(0, 100 - Math.floor(item.rank / 100))
        : 0,
      organicEtv: item.organic_etv || 0,
      spamScore: item.spam_score || 0,
      rank: item.rank || 0,
      post_price: item.post_price || 0,
      pricePerLink: item.post_price || 0,
      status: "active",
      includesAiWriting: true,
      pricing_tiers: item.pricing_tiers || null,
    };
  });

  console.log("Publishers", publishers, "filters", filters);
  // Client-side filtering for Search Term and other fields that API might not support perfectly
  // (API supports category, location, language, but maybe not price/DA range directly in the fetch call logic we built)
  const filteredPublishers = publishers.filter((publisher) => {
    if (
      searchTerm &&
      !publisher.domain.toLowerCase().includes(searchTerm.toLowerCase())
    ) {
      return false;
    }
    if (filters.minDA && publisher.rank < Number.parseInt(filters.minDA))
      return false;
    if (filters.maxDA && publisher.rank > Number.parseInt(filters.maxDA))
      return false;
    if (
      filters.minPrice &&
      publisher.pricePerLink < Number.parseInt(filters.minPrice)
    )
      return false;
    if (
      filters.maxPrice &&
      publisher.pricePerLink > Number.parseInt(filters.maxPrice)
    )
      return false;
    if (
      filters.maxSpamScore &&
      publisher.spamScore > Number.parseInt(filters.maxSpamScore)
    )
      return false;
    return true;
  });

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const totalItems = filteredPublishers.length;
  const totalPages = Math.ceil(totalItems / pageSize);
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, totalItems);
  const paginatedPublishers = filteredPublishers.slice(startIndex, endIndex);

  const formatEtv = (num: number) => {
    if (num === null || num === undefined) return "N/A";
    return new Intl.NumberFormat("en-US", {
      notation: "compact",
      maximumFractionDigits: 1,
    }).format(num);
  };

  const getSpamScoreColor = (score: number) => {
    if (score <= 30)
      return "bg-green-100 text-green-800 border-green-200 hover:bg-green-100";
    if (score <= 60)
      return "bg-orange-100 text-orange-800 border-orange-200 hover:bg-orange-100";
    return "bg-red-100 text-red-800 border-red-200 hover:bg-red-100";
  };

  return (
    <div className="flex min-h-screen flex-col">
      <div className="py-5">
        <Card>
          <CardHeader>
            <CardTitle>Top Websites</CardTitle>
            <CardDescription>
              Explore top domains based on your category
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {/* Filters */}
              <div className="w-full grid grid-cols-4 gap-4 mb-4">
                <div className="col-span-1">
                  <Label htmlFor="search" className="mb-2 block">
                    Search
                  </Label>
                  <div className="flex gap-1">
                    <Input
                      id="search"
                      placeholder="Search..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="flex-grow"
                    />
                    <Button onClick={() => setCurrentPage(1)}>Search</Button>
                  </div>
                </div>

                <div className="col-span-1">
                  <Label htmlFor="niche" className="mb-2 block">
                    Niche
                  </Label>
                  <NicheSelector
                    categories={categories}
                    value={filters.niche}
                    onChange={(val) => {
                      setFilters({ ...filters, niche: val });
                      setTimeout(() => {
                        const params = new URLSearchParams(
                          searchParams.toString(),
                        );
                        if (val) params.set("niche", val);
                        else params.delete("niche");
                        router.push(`/client/publishers?${params.toString()}`);
                        setLoading(true);
                      }, 0);
                    }}
                  />
                </div>

                <div className="col-span-1">
                  <Label htmlFor="language" className="mb-2 block">
                    Language
                  </Label>
                  <select
                    id="language"
                    className="w-full rounded-md border border-input bg-background px-3 py-2 h-10"
                    value={filters.language}
                    onChange={(e) => {
                      setFilters({ ...filters, language: e.target.value });
                      setTimeout(() => {
                        const params = new URLSearchParams(
                          searchParams.toString(),
                        );
                        if (e.target.value)
                          params.set("language", e.target.value);
                        else params.delete("language");
                        router.push(`/client/publishers?${params.toString()}`);
                        setLoading(true);
                      }, 0);
                    }}
                  >
                    <option value="">All Languages</option>
                    {Object.keys(LANGUAGE_MAPPING).map((lang) => (
                      <option key={lang} value={lang}>
                        {lang}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="col-span-1">
                  <Label htmlFor="country" className="mb-2 block">
                    Country
                  </Label>
                  <select
                    id="country"
                    className="w-full rounded-md border border-input bg-background px-3 py-2 h-10"
                    value={filters.country}
                    onChange={(e) => {
                      setFilters({ ...filters, country: e.target.value });
                      setTimeout(() => {
                        const params = new URLSearchParams(
                          searchParams.toString(),
                        );
                        if (e.target.value)
                          params.set("country", e.target.value);
                        else params.delete("country");
                        router.push(`/client/publishers?${params.toString()}`);
                        setLoading(true);
                      }, 0);
                    }}
                  >
                    <option value="">All Countries</option>
                    {Object.keys(COUNTRY_MAPPING).map((country) => (
                      <option key={country} value={country}>
                        {country}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Range Filters */}
              <div className="w-full grid grid-cols-4 gap-4">
                <div className="col-span-1 flex gap-2">
                  <div className="flex-1">
                    <Label htmlFor="minDA" className="mb-2 block">
                      Min DA
                    </Label>
                    <Input
                      id="minDA"
                      type="number"
                      placeholder="e.g. 30"
                      value={filters.minDA}
                      onChange={(e) =>
                        setFilters({ ...filters, minDA: e.target.value })
                      }
                    />
                  </div>
                  <div className="flex-1">
                    <Label htmlFor="maxDA" className="mb-2 block">
                      Max DA
                    </Label>
                    <Input
                      id="maxDA"
                      type="number"
                      placeholder="e.g. 60"
                      value={filters.maxDA}
                      onChange={(e) =>
                        setFilters({ ...filters, maxDA: e.target.value })
                      }
                    />
                  </div>
                </div>

                {/* Price Range */}
                <div className="col-span-1 flex gap-2">
                  <div className="flex-1">
                    <Label htmlFor="minPrice" className="mb-2 block">
                      Min Price (€)
                    </Label>
                    <Input
                      id="minPrice"
                      type="number"
                      placeholder="e.g. 20"
                      value={filters.minPrice}
                      onChange={(e) =>
                        setFilters({ ...filters, minPrice: e.target.value })
                      }
                    />
                  </div>
                  <div className="flex-1">
                    <Label htmlFor="maxPrice" className="mb-2 block">
                      Max Price (€)
                    </Label>
                    <Input
                      id="maxPrice"
                      type="number"
                      placeholder="e.g. 100"
                      value={filters.maxPrice}
                      onChange={(e) =>
                        setFilters({ ...filters, maxPrice: e.target.value })
                      }
                    />
                  </div>
                </div>

                <div className="col-span-1">
                  <Label htmlFor="maxSpamScore" className="mb-2 block">
                    Max Spam %
                  </Label>
                  <Input
                    id="maxSpamScore"
                    type="number"
                    placeholder="e.g. 3"
                    value={filters.maxSpamScore}
                    onChange={(e) =>
                      setFilters({ ...filters, maxSpamScore: e.target.value })
                    }
                  />
                </div>

                <div className="col-span-1 flex gap-2 items-end">
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() => {
                      setFilters({
                        niche: "",
                        minDA: "",
                        maxDA: "",
                        minPrice: "",
                        maxPrice: "",
                        language: "",
                        country: "",
                        maxSpamScore: "",
                      });
                      setSearchTerm("");
                      router.push("/client/publishers");
                      setLoading(true);
                    }}
                  >
                    Reset
                  </Button>
                  <Button className="flex-1" onClick={applyFilters}>
                    Apply
                  </Button>
                </div>
              </div>
            </div>

            <div className="mt-6">
              <div className="rounded-md border">
                <div className="grid grid-cols-7 bg-muted p-4 font-medium">
                  <div className="col-span-1">Domain</div>
                  <div className="col-span-1">Niche</div>
                  <div>Organic ETV</div>
                  <div>Spam Score</div>
                  <div>Rank</div>
                  <div>Guest post price(€)</div>
                  <div className="text-right">Actions</div>
                </div>
                <div className="divide-y">
                  {loading ? (
                    <div className="p-8 text-center text-muted-foreground flex justify-center items-center">
                      <Loader2 className="h-6 w-6 animate-spin mr-2" />
                      Loading publishers...
                    </div>
                  ) : paginatedPublishers.length === 0 ? (
                    <div className="p-8 text-center text-muted-foreground">
                      No publishers found matching your criteria.
                    </div>
                  ) : (
                    paginatedPublishers.map((publisher) => {
                      const hasPackages =
                        publisher.pricing_tiers &&
                        (Array.isArray(publisher.pricing_tiers)
                          ? publisher.pricing_tiers
                          : []
                        ).length > 0;
                      return (
                        <div
                          key={publisher.id}
                          className="grid grid-cols-7 p-4 items-center"
                        >
                          <div className="col-span-1 font-medium">
                            <a
                              href={`https://${publisher.domain}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center hover:underline text-blue-600"
                            >
                              {publisher.domain}{" "}
                              <ExternalLink className="h-3 w-3 ml-1" />
                            </a>
                          </div>
                          <div className="col-span-1">
                            {publisher.niche || "N/A"}
                          </div>
                          <div>{formatEtv(publisher.organicEtv)}</div>
                          <div>
                            {publisher.spamScore !== null ? (
                              <Badge
                                variant="outline"
                                className={getSpamScoreColor(
                                  publisher.spamScore,
                                )}
                              >
                                {publisher.spamScore}
                              </Badge>
                            ) : (
                              "N/A"
                            )}
                          </div>
                          <div>{publisher.rank || "N/A"}</div>
                          <div>
                            {hasPackages
                              ? publisher.pricing_tiers[0]?.price
                              : publisher.post_price !== null &&
                                  publisher.post_price !== undefined
                                ? `${publisher.post_price} €`
                                : "N/A"}
                          </div>
                          <div className="flex gap-2 justify-end">
                            {hasPackages ? (
                              <Button
                                size="sm"
                                onClick={() => setViewingPublisher(publisher)}
                              >
                                View Packages
                              </Button>
                            ) : (
                              <Button
                                size="sm"
                                disabled={!publisher.post_price}
                                asChild={!!publisher.post_price}
                              >
                                {publisher.post_price ? (
                                  <Link
                                    href={`/client/orders/create?website_id=${publisher.id}&domain=${publisher.domain}&order_type=single&post_type=article-posting`}
                                  >
                                    Buy Post
                                  </Link>
                                ) : (
                                  <span>Buy Post</span>
                                )}
                              </Button>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>

            {/* Pagination Controls */}
            <div className="mt-6 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Label htmlFor="pageSize">Page Size:</Label>
                <select
                  id="pageSize"
                  className="rounded-md border border-input bg-background px-3 py-1 text-sm"
                  value={pageSize}
                  onChange={(e) => {
                    setPageSize(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                >
                  <option value={10}>10</option>
                  <option value={20}>20</option>
                  <option value={50}>50</option>
                </select>
                <span className="text-sm text-muted-foreground">
                  Showing {startIndex + 1}-{endIndex} of {totalItems} items
                </span>
              </div>

              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(1)}
                  disabled={currentPage === 1}
                >
                  First
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(currentPage - 1)}
                  disabled={currentPage === 1}
                >
                  Previous
                </Button>
                <span className="text-sm">
                  Page {currentPage} of {totalPages || 1}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(currentPage + 1)}
                  disabled={currentPage >= totalPages}
                >
                  Next
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(totalPages)}
                  disabled={currentPage >= totalPages}
                >
                  Last
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Publisher Package View Dialog */}
      <Dialog
        open={!!viewingPublisher}
        onOpenChange={(open) => {
          if (!open) setViewingPublisher(null);
        }}
      >
        <DialogContent className="sm:max-w-[700px] max-h-[85vh] overflow-y-auto p-0">
          <div className="p-6">
            <DialogHeader className="mb-2">
              <div className="flex justify-between items-start">
                <div>
                  <DialogTitle className="text-2xl font-semibold text-foreground">
                    Packages of{" "}
                    {viewingPublisher?.name || viewingPublisher?.domain}
                  </DialogTitle>
                  <DialogDescription className="text-muted-foreground mt-1 text-base">
                    Select a package to continue.
                  </DialogDescription>
                </div>
              </div>
            </DialogHeader>

            <div className="grid gap-6 py-2 mt-4">
              {viewingPublisher?.pricing_tiers &&
              (Array.isArray(viewingPublisher.pricing_tiers)
                ? viewingPublisher.pricing_tiers
                : []
              ).length > 0 ? (
                (Array.isArray(viewingPublisher.pricing_tiers)
                  ? viewingPublisher.pricing_tiers
                  : []
                ).map((pkg: any, idx: number) => {
                  let displayDesc = pkg.description || "";
                  if (typeof pkg.description === "object") {
                    try {
                      displayDesc =
                        pkg.description?.value ||
                        JSON.stringify(pkg.description);
                    } catch (e) {
                      displayDesc = "";
                    }
                  }

                  // Handle price parsing for the link
                  let pkgPrice = pkg.price;
                  if (typeof pkgPrice === "string") {
                    pkgPrice =
                      parseFloat(pkgPrice.replace(/[^0-9.]/g, "")) || 0;
                  }

                  return (
                    <div
                      key={idx}
                      className="border rounded-lg overflow-hidden flex flex-col hover:border-primary/50 transition-colors"
                    >
                      <div className="p-5 flex-1">
                        <div className="flex justify-between items-start mb-3">
                          <div className="flex flex-col gap-2">
                            <h4 className="font-semibold text-xl">
                              {pkg.tier_name ||
                                pkg.name ||
                                `Package ${idx + 1}`}
                            </h4>
                            <div className="flex gap-5">
                              <div className="flex items-center gap-1 font-normal text-md">
                                <LucidePencil className="size-4" />{" "}
                                {`${pkg?.guest_posts} posts` || "N/A"}
                              </div>
                              <div className="flex items-center gap-1 font-normal text-md">
                                <LucideTimer className="size-4" />{" "}
                                {pkg?.delivery_time || "N/A"}
                              </div>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="font-bold text-xl">{pkg.price}</div>
                            <Button size="sm" className="mt-2" asChild>
                              <Link
                                href={`/client/orders/create?website_id=${viewingPublisher.id}&domain=${viewingPublisher.domain}&package_name=${encodeURIComponent(pkg.tier_name || pkg.name || "")}&order_type=${orderType}&post_type=${postType}`}
                              >
                                Select
                              </Link>
                            </Button>
                          </div>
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
                    </div>
                  );
                })
              ) : (
                <div className="text-center text-muted-foreground py-8">
                  No packages available for this publisher.
                </div>
              )}
            </div>

            <DialogFooter className="mt-4 pt-4 border-t">
              <Button
                variant="outline"
                onClick={() => setViewingPublisher(null)}
              >
                Close
              </Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
