"use client";

import { useState } from "react";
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
    status: "active",
    includesAiWriting: true,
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
    status: "active",
    includesAiWriting: false,
  },
  {
    id: "pub-003",
    name: "Finance Matters",
    niche: "Finance",
    country: "United Kingdom",
    language: "English",
    domainAuthority: 52,
    spamScore: 3,
    pricePerLink: 65,
    status: "active",
    includesAiWriting: true,
  },
  {
    id: "pub-004",
    name: "Travel Enthusiast",
    niche: "Travel",
    country: "Australia",
    language: "English",
    domainAuthority: 41,
    spamScore: 2,
    pricePerLink: 55,
    status: "active",
    includesAiWriting: false,
  },
  {
    id: "pub-005",
    name: "Cuisine World",
    niche: "Food",
    country: "France",
    language: "French",
    domainAuthority: 36,
    spamScore: 1,
    pricePerLink: 40,
    status: "active",
    includesAiWriting: true,
  },
  {
    id: "pub-006",
    name: "Digital Marketing Pro",
    niche: "Marketing",
    country: "Germany",
    language: "German",
    domainAuthority: 48,
    spamScore: 2,
    pricePerLink: 60,
    status: "active",
    includesAiWriting: false,
  },
  {
    id: "pub-007",
    name: "Fashion Forward",
    niche: "Fashion",
    country: "Italy",
    language: "Italian",
    domainAuthority: 39,
    spamScore: 1,
    pricePerLink: 45,
    status: "active",
    includesAiWriting: true,
  },
  {
    id: "pub-008",
    name: "Sports Central",
    niche: "Sports",
    country: "Spain",
    language: "Spanish",
    domainAuthority: 42,
    spamScore: 2,
    pricePerLink: 50,
    status: "active",
    includesAiWriting: false,
  },
  {
    id: "pub-009",
    name: "Eco Living",
    niche: "Environment",
    country: "Sweden",
    language: "Swedish",
    domainAuthority: 37,
    spamScore: 1,
    pricePerLink: 40,
    status: "active",
    includesAiWriting: true,
  },
  {
    id: "pub-010",
    name: "Business Insider",
    niche: "Business",
    country: "Netherlands",
    language: "Dutch",
    domainAuthority: 50,
    spamScore: 3,
    pricePerLink: 60,
    status: "active",
    includesAiWriting: false,
  },
];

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

  // Favorite publishers state
  const [favoritePublishers, setFavoritePublishers] = useState<string[]>([]);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const pageSizeOptions = [5, 10, 20, 50];

  if (!user || user.role !== "client") {
    return (
      <div className="flex h-screen items-center justify-center">
        <p>You don't have access to this page. Please login as a client.</p>
      </div>
    );
  }

  const filteredPublishers = mockPublishers.filter((publisher) => {
    // Search term filter
    if (
      searchTerm &&
      !publisher.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
      !publisher.niche.toLowerCase().includes(searchTerm.toLowerCase())
    ) {
      return false;
    }

    // Niche filter
    if (filters.niche && publisher.niche !== filters.niche) {
      return false;
    }

    // Min DA filter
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

    // Language filter
    if (filters.language && publisher.language !== filters.language) {
      return false;
    }

    // Country filter
    if (filters.country && publisher.country !== filters.country) {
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

  return (
    <div className="flex min-h-screen flex-col">
      <div className="py-5">
        <Card>
          <CardHeader>
            <CardTitle>Search Publishers</CardTitle>
            <CardDescription>
              Find the perfect website for your backlink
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
                    <Button>Search</Button>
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
                    <option value="Technology">Technology</option>
                    <option value="Health">Health</option>
                    <option value="Finance">Finance</option>
                    <option value="Travel">Travel</option>
                    <option value="Food">Food</option>
                    <option value="Marketing">Marketing</option>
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
                    <option value="English">English</option>
                    <option value="Spanish">Spanish</option>
                    <option value="French">French</option>
                    <option value="German">German</option>
                    <option value="Italian">Italian</option>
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
                    <option value="USA">USA</option>
                    <option value="UK">UK</option>
                    <option value="Canada">Canada</option>
                    <option value="Australia">Australia</option>
                    <option value="Germany">Germany</option>
                    <option value="Italy">Italy</option>
                    <option value="Japan">Japan</option>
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
                <div className="grid grid-cols-8 bg-muted p-4 font-medium">
                  <div className="col-span-2">Publisher</div>
                  <div>Niche</div>
                  <div>Country</div>
                  <div>Language</div>
                  <div>DA</div>
                  <div>Price</div>
                  <div>Actions</div>
                </div>
                <div className="divide-y">
                  {paginatedPublishers.map((publisher) => (
                    <div
                      key={publisher.id}
                      className="grid grid-cols-8 p-4 items-center"
                    >
                      <div className="col-span-2">{publisher.name}</div>
                      <div>{publisher.niche}</div>
                      <div>{publisher.country}</div>
                      <div>{publisher.language}</div>
                      <div>
                        {publisher.domainAuthority}{" "}
                        <span className="text-xs text-muted-foreground">
                          (Spam: {publisher.spamScore}%)
                        </span>
                      </div>
                      <div>
                        €{publisher.pricePerLink}
                        {publisher.includesAiWriting && (
                          <span className="ml-2 inline-flex items-center rounded-full bg-green-50 px-2 py-0.5 text-xs font-medium text-green-700">
                            AI included
                          </span>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" asChild>
                          <Link href={`/client/publishers/${publisher.id}`}>
                            Buy Link
                          </Link>
                        </Button>
                        <Button
                          size="sm"
                          variant={
                            favoritePublishers.includes(publisher.id)
                              ? "default"
                              : "outline"
                          }
                          onClick={() => {
                            if (favoritePublishers.includes(publisher.id)) {
                              setFavoritePublishers(
                                favoritePublishers.filter(
                                  (id) => id !== publisher.id
                                )
                              );
                            } else {
                              setFavoritePublishers([
                                ...favoritePublishers,
                                publisher.id,
                              ]);
                            }
                          }}
                        >
                          {favoritePublishers.includes(publisher.id)
                            ? "★"
                            : "☆"}
                        </Button>
                      </div>
                    </div>
                  ))}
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
