"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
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
import { useAuth } from "@/components/auth-provider";
import { ExternalLink, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

// Mapping for Niche to DataForSEO Category Code
const NICHE_MAPPING: Record<string, number> = {
  Technology: 13420, // Computers & Electronics
  Health: 13423,
  Finance: 13422,
  Travel: 13421, // Arts & Entertainment (closest proxy)
  Food: 13423, // Health (often related)
  Marketing: 13418, // Business & Industrial
  Fashion: 13424, // Shopping
  Sports: 13421, // Arts & Entertainment
  Environment: 13418, // Business & Industrial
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

type Publisher = {
  id: string; // Use domain as ID
  name: string; // Use domain as name
  domain: string;
  niche: string; // Inferred from filter or "Various"
  country: string; // Inferred from filter or "Various"
  language: string; // Inferred from filter or "Various"
  domainAuthority: number; // Mapped from Rank or ETV (or just keep as property)
  organicEtv: number;
  spamScore: number;
  rank: number;
  pricePerLink: number; // Mocked
  status: string;
  includesAiWriting: boolean;
};

export default function ClientPublishersPage() {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");
  const [filters, setFilters] = useState({
    niche: "",
    minDA: "",
    maxDA: "",
    minPrice: "",
    maxPrice: "",
    language: "",
    country: "",
    maxSpamScore: "",
  });

  const [publishers, setPublishers] = useState<Publisher[]>([]);
  const [loading, setLoading] = useState(false);

  // Favorite publishers state
  const [favoritePublishers, setFavoritePublishers] = useState<string[]>([]);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10); // Default to 10 to match design
  const pageSizeOptions = [5, 10, 20, 50];

  useEffect(() => {
    fetchPublishers();
  }, [filters.niche, filters.country, filters.language]);

  const fetchPublishers = async () => {
    setLoading(true);
    try {
      const now = new Date();
      const oneMonthAgo = new Date();
      oneMonthAgo.setMonth(now.getMonth() - 1);
      
      const formatDate = (date: Date) => date.toISOString().split('T')[0];

      // Determine category code(s)
      let categoryCode: number | number[] = 13418; // Default Business
      if (filters.niche && NICHE_MAPPING[filters.niche]) {
        categoryCode = NICHE_MAPPING[filters.niche];
      } else {
        // If no niche selected, fetch from multiple main categories to show variety
        categoryCode = [13418, 13420, 13422, 13423];
      }

      // Determine location code
      let locationCode = 2840; // Default USA
      if (filters.country && COUNTRY_MAPPING[filters.country]) {
        locationCode = COUNTRY_MAPPING[filters.country];
      }

      // Determine language code
      let languageCode = "en"; // Default English
      if (filters.language && LANGUAGE_MAPPING[filters.language]) {
        languageCode = LANGUAGE_MAPPING[filters.language];
      }

      const response = await fetch("/api/top-websites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category_code: categoryCode,
          location_code: locationCode,
          language_code: languageCode,
          first_date: formatDate(oneMonthAgo),
          second_date: formatDate(now),
          topN: 100 // Fetch enough for pagination
        }),
      });

      if (!response.ok) throw new Error("Failed to fetch publishers");
      const data = await response.json();
      
      const mappedPublishers: Publisher[] = (data.domains || []).map((item: any) => ({
        id: item.domain,
        name: item.domain,
        domain: item.domain,
        niche: filters.niche || "Various",
        country: filters.country || "USA",
        language: filters.language || "English",
        domainAuthority: item.rank ? Math.max(0, 100 - Math.floor(item.rank / 100)) : 0, // Mock DA from Rank
        organicEtv: item.organic_etv || 0,
        spamScore: item.spam_score || 0,
        rank: item.rank || 0,
        pricePerLink: 42, // Fixed price as per LandingPageDetails
        status: "active",
        includesAiWriting: true, // Default to true
      }));

      setPublishers(mappedPublishers);
      setCurrentPage(1); // Reset to first page on new fetch
    } catch (error) {
      console.error("Error fetching publishers:", error);
      toast.error("Failed to load publishers");
    } finally {
      setLoading(false);
    }
  };

  if (!user || user.role !== "client") {
    return (
      <div className="flex h-screen items-center justify-center">
        <p>You don't have access to this page. Please login as a client.</p>
      </div>
    );
  }

  const filteredPublishers = publishers.filter((publisher) => {
    // Search term filter
    if (
      searchTerm &&
      !publisher.domain.toLowerCase().includes(searchTerm.toLowerCase())
    ) {
      return false;
    }

    // Min DA filter (using mapped domainAuthority or maybe just ignore?)
    // Let's use the mapped DA for now to keep the filter "working"
    if (
      filters.minDA &&
      publisher.domainAuthority < Number.parseInt(filters.minDA)
    ) {
      return false;
    }

    // Max DA filter
    if (
      filters.maxDA &&
      publisher.domainAuthority > Number.parseInt(filters.maxDA)
    ) {
      return false;
    }

    // Min price filter
    if (
      filters.minPrice &&
      publisher.pricePerLink < Number.parseInt(filters.minPrice)
    ) {
      return false;
    }

    // Max price filter
    if (
      filters.maxPrice &&
      publisher.pricePerLink > Number.parseInt(filters.maxPrice)
    ) {
      return false;
    }

    // Max spam score filter
    if (
      filters.maxSpamScore &&
      publisher.spamScore > Number.parseInt(filters.maxSpamScore)
    ) {
      return false;
    }

    return true;
  });

  // Pagination logic
  const totalItems = filteredPublishers.length;
  const totalPages = Math.ceil(totalItems / pageSize);
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, totalItems);
  const paginatedPublishers = filteredPublishers.slice(startIndex, endIndex);

  const formatEtv = (num: number) => {
    if (num === null || num === undefined) return "N/A";
    return new Intl.NumberFormat('en-US', {
      notation: "compact",
      maximumFractionDigits: 1
    }).format(num);
  };

  const getSpamScoreColor = (score: number) => {
    if (score <= 30) return "bg-green-100 text-green-800 border-green-200 hover:bg-green-100";
    if (score <= 60) return "bg-orange-100 text-orange-800 border-orange-200 hover:bg-orange-100";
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
              {/* First row: Search, Niche, Language, Country */}
              <div className="w-full grid grid-cols-4 gap-4 mb-4">
                {/* Search */}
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

                {/* Niche */}
                <div className="col-span-1">
                  <Label htmlFor="niche" className="mb-2 block">
                    Niche
                  </Label>
                  <select
                    id="niche"
                    className="w-full rounded-md border border-input bg-background px-3 py-2 h-10"
                    value={filters.niche}
                    onChange={(e) =>
                      setFilters({ ...filters, niche: e.target.value })
                    }
                  >
                    <option value="">All Niches</option>
                    {Object.keys(NICHE_MAPPING).map((niche) => (
                        <option key={niche} value={niche}>{niche}</option>
                    ))}
                  </select>
                </div>

                {/* Language */}
                <div className="col-span-1">
                  <Label htmlFor="language" className="mb-2 block">
                    Language
                  </Label>
                  <select
                    id="language"
                    className="w-full rounded-md border border-input bg-background px-3 py-2 h-10"
                    value={filters.language}
                    onChange={(e) =>
                      setFilters({ ...filters, language: e.target.value })
                    }
                  >
                    <option value="">All Languages</option>
                    {Object.keys(LANGUAGE_MAPPING).map((lang) => (
                        <option key={lang} value={lang}>{lang}</option>
                    ))}
                  </select>
                </div>

                {/* Country */}
                <div className="col-span-1">
                  <Label htmlFor="country" className="mb-2 block">
                    Country
                  </Label>
                  <select
                    id="country"
                    className="w-full rounded-md border border-input bg-background px-3 py-2 h-10"
                    value={filters.country}
                    onChange={(e) =>
                      setFilters({ ...filters, country: e.target.value })
                    }
                  >
                    <option value="">All Countries</option>
                    {Object.keys(COUNTRY_MAPPING).map((country) => (
                        <option key={country} value={country}>{country}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Second row: DA Range, Price Range, Spam Score, Reset */}
              <div className="w-full grid grid-cols-4 gap-4">
                {/* DA Range */}
                <div className="col-span-1 flex gap-2">
                  <div className="flex-1">
                    <Label htmlFor="minDA" className="mb-2 block">
                      Min DA
                    </Label>
                    <Input
                      id="minDA"
                      type="number"
                      placeholder="e.g. 30"
                      className="w-full"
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
                      className="w-full"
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
                      className="w-full"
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
                      className="w-full"
                      value={filters.maxPrice}
                      onChange={(e) =>
                        setFilters({ ...filters, maxPrice: e.target.value })
                      }
                    />
                  </div>
                </div>

                {/* Max Spam Score */}
                <div className="col-span-1">
                  <Label htmlFor="maxSpamScore" className="mb-2 block">
                    Max Spam %
                  </Label>
                  <Input
                    id="maxSpamScore"
                    type="number"
                    placeholder="e.g. 3"
                    className="w-full"
                    value={filters.maxSpamScore}
                    onChange={(e) =>
                      setFilters({ ...filters, maxSpamScore: e.target.value })
                    }
                  />
                </div>

                {/* Reset Button */}
                <div className="col-span-1">
                  <Label className="mb-2 block opacity-0">Reset</Label>
                  <Button
                    variant="outline"
                    className="w-full"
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
                      setCurrentPage(1);
                    }}
                  >
                    Reset Filters
                  </Button>
                </div>
              </div>
            </div>

            <div className="mt-6">
              <div className="rounded-md border">
                <div className="grid grid-cols-5 bg-muted p-4 font-medium">
                  <div className="col-span-1">Domain</div>
                  <div>Organic ETV</div>
                  <div>Spam Score</div>
                  <div>Rank</div>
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
                    paginatedPublishers.map((publisher) => (
                    <div
                      key={publisher.id}
                      className="grid grid-cols-5 p-4 items-center"
                    >
                      <div className="col-span-1 font-medium">
                        <a 
                            href={`https://${publisher.domain}`} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="flex items-center hover:underline text-blue-600"
                          >
                            {publisher.domain} <ExternalLink className="h-3 w-3 ml-1" />
                        </a>
                      </div>
                      <div>{formatEtv(publisher.organicEtv)}</div>
                      <div>
                        {publisher.spamScore !== null ? (
                             <Badge 
                               variant="outline" 
                               className={getSpamScoreColor(publisher.spamScore)}
                             >
                               {publisher.spamScore}
                             </Badge>
                          ) : "N/A"}
                      </div>
                      <div>{publisher.rank || "N/A"}</div>
                      <div className="flex gap-2 justify-end">
                        <Button size="sm" asChild>
                          <Link href={`/client/orders/create?domain=${publisher.domain}&price=${publisher.pricePerLink}&type=article-posting`}>
                            Buy Post
                          </Link>
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-8 w-8 p-0"
                        >
                           <span className="sr-only">More</span>
                           {/* Add dropdown or other actions if needed, for now just placeholder or remove */}
                           ...
                        </Button>
                      </div>
                    </div>
                  ))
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
                    setCurrentPage(1); // Reset to first page when changing page size
                  }}
                >
                  {pageSizeOptions.map((size) => (
                    <option key={size} value={size}>
                      {size}
                    </option>
                  ))}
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
    </div>
  );
}
