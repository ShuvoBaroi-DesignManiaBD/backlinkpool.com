"use client";

import { useState, useEffect } from "react";
import { PageLayout } from "@/components/page-layout";
import { Button } from "@/components/ui/button";
import { Plus, ChevronLeft, ChevronRight, Search } from "lucide-react";
import Link from "next/link";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Website } from "@/lib/mock-data";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/auth-provider";
import { Input } from "@/components/ui/input";
import { getPublisherWebsites, deleteWebsite } from "@/app/actions/websites";
import { useToast } from "@/components/ui/use-toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { EditWebsiteDialog } from "./edit-website-dialog";

// Default items per page
const DEFAULT_ITEMS_PER_PAGE = 10;
const PAGE_SIZE_OPTIONS = [5, 10, 25, 50];

export default function PublisherWebsitesPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(DEFAULT_ITEMS_PER_PAGE);
  const [allWebsites, setAllWebsites] = useState<Website[]>([]);
  const [filteredWebsites, setFilteredWebsites] = useState<Website[]>([]);
  const [filters, setFilters] = useState({
    status: "all",
    niche: "all",
    minDA: "",
    maxDA: "",
    minPrice: "",
    maxPrice: "",
    search: "",
    sortBy: "none",
  });

  const [editingWebsite, setEditingWebsite] = useState<Website | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);

  const { toast } = useToast();
  const [deletingWebsite, setDeletingWebsite] = useState<Website | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Fetch real data
  useEffect(() => {
    async function loadWebsites() {
      if (!user) return;
      setIsLoading(true);
      const { websites, error } = await getPublisherWebsites();
      if (websites) {
        setAllWebsites(websites as Website[]);
        setFilteredWebsites(websites as Website[]);
      } else {
        console.error(error);
      }
      setIsLoading(false);
    }
    loadWebsites();
  }, [user]);

  // Get unique niches from websites
  const getUniqueNiches = () => {
    const niches = allWebsites.map((website) => website.niche);
    return [...new Set(niches)];
  };

  // Get min and max values for DA and price
  const getMinMaxValues = () => {
    let minDA = Infinity;
    let maxDA = 0;
    let minPrice = Infinity;
    let maxPrice = 0;

    allWebsites.forEach((website) => {
      minDA = Math.min(minDA, website.domainAuthority);
      maxDA = Math.max(maxDA, website.domainAuthority);
      minPrice = Math.min(minPrice, website.pricePerLink);
      maxPrice = Math.max(maxPrice, website.pricePerLink);
    });

    return { minDA, maxDA, minPrice, maxPrice };
  };

  // Apply filters whenever they change
  useEffect(() => {
    let filtered = allWebsites.filter((website) => {
      // Search filter (case insensitive)
      const searchLower = filters.search.toLowerCase();
      const matchesSearch =
        !filters.search ||
        website.name.toLowerCase().includes(searchLower) ||
        website.url.toLowerCase().includes(searchLower);

      // Status filter
      const matchesStatus =
        !filters.status ||
        filters.status === "all" ||
        website.status === filters.status;

      // Niche filter
      const matchesNiche =
        !filters.niche ||
        filters.niche === "all" ||
        website.niche === filters.niche;

      // Domain Authority range filter
      const matchesDA =
        (!filters.minDA || website.domainAuthority >= Number(filters.minDA)) &&
        (!filters.maxDA || website.domainAuthority <= Number(filters.maxDA));

      // Price range filter
      const matchesPrice =
        (!filters.minPrice ||
          website.pricePerLink >= Number(filters.minPrice)) &&
        (!filters.maxPrice || website.pricePerLink <= Number(filters.maxPrice));

      return (
        matchesSearch &&
        matchesStatus &&
        matchesNiche &&
        matchesDA &&
        matchesPrice
      );
    });

    // Apply sorting
    if (filters.sortBy !== "none") {
      filtered = [...filtered].sort((a, b) => {
        if (filters.sortBy === "orders-high-to-low") {
          return b.ordersCompleted - a.ordersCompleted;
        } else if (filters.sortBy === "orders-low-to-high") {
          return a.ordersCompleted - b.ordersCompleted;
        }
        return 0;
      });
    }

    setFilteredWebsites(filtered);
    setCurrentPage(1); // Reset to first page when filters change
  }, [filters, allWebsites]);

  const handleFilterChange = (name: string, value: string) => {
    setFilters((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFilters((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const resetFilters = () => {
    setFilters({
      status: "all",
      niche: "all",
      minDA: "",
      maxDA: "",
      minPrice: "",
      maxPrice: "",
      search: "",
      sortBy: "none",
    });
  };

  const totalPages = Math.ceil(filteredWebsites.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentWebsites = filteredWebsites.slice(startIndex, endIndex);

  const handlePreviousPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  const handlePageSizeChange = (value: string) => {
    setItemsPerPage(Number(value));
    setCurrentPage(1); // Reset to first page when changing page size
  };

  const handleEditClick = (website: Website) => {
    setEditingWebsite(website);
    setIsEditDialogOpen(true);
  };

  const handleDeleteClick = (website: Website) => {
    setDeletingWebsite(website);
  };

  const handleConfirmDelete = async () => {
    if (!deletingWebsite) return;

    setIsDeleting(true);
    const { error } = await deleteWebsite(deletingWebsite.id);

    if (error) {
      toast({
        title: "Error",
        description: error,
        variant: "destructive",
      });
    } else {
      toast({
        title: "Success",
        description: "Website deleted successfully",
      });
      setAllWebsites((prev) => prev.filter((w) => w.id !== deletingWebsite.id));
      setFilteredWebsites((prev) =>
        prev.filter((w) => w.id !== deletingWebsite.id),
      );
    }

    setIsDeleting(false);
    setDeletingWebsite(null);
  };

  const handleWebsiteUpdated = (updatedWebsite: Website) => {
    setAllWebsites((prev) =>
      prev.map((w) => (w.id === updatedWebsite.id ? updatedWebsite : w)),
    );
    setFilteredWebsites((prev) =>
      prev.map((w) => (w.id === updatedWebsite.id ? updatedWebsite : w)),
    );
  };

  if (!user || user.role !== "publisher") {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-4">
        <h1 className="text-2xl font-bold mb-4">Access Denied</h1>
        <p className="text-muted-foreground mb-4">
          You need to be logged in as a publisher to access this page.
        </p>
        <Button asChild>
          <a href="/login">Login</a>
        </Button>
      </div>
    );
  }

  const publisherType = user?.publisher_type?.toLowerCase() || "freelancer";
  const canAddWebsite = publisherType !== "freelancer";

  if (isLoading) {
    return (
      <PageLayout isHeader={false} className="-mt-4">
        <div className="flex h-[50vh] items-center justify-center">
          <p className="text-muted-foreground">Loading websites...</p>
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout isHeader={false} className="-mt-4">
      <div className="space-y-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>My Websites</CardTitle>
              <CardDescription>
                Manage your websites and their metrics
              </CardDescription>
            </div>
            {canAddWebsite && (
              <Button asChild>
                <Link href="/publisher/websites/new">
                  <Plus className="mr-2 h-4 w-4" />
                  Add Website
                </Link>
              </Button>
            )}
          </CardHeader>
          <CardContent>
            {/* Filter Section */}
            <div className="mb-6 p-4 border rounded-md bg-muted/30">
              <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
                <div>
                  <Label htmlFor="status">Status</Label>
                  <Select
                    value={filters.status}
                    onValueChange={(value) =>
                      handleFilterChange("status", value)
                    }
                  >
                    <SelectTrigger id="status" className="w-full">
                      <SelectValue placeholder="All Statuses" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Statuses</SelectItem>
                      <SelectItem value="Active">Active</SelectItem>
                      <SelectItem value="Pending">Pending</SelectItem>
                      <SelectItem value="Inactive">Inactive</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="niche">Niche</Label>
                  <Select
                    value={filters.niche}
                    onValueChange={(value) =>
                      handleFilterChange("niche", value)
                    }
                  >
                    <SelectTrigger id="niche" className="w-full">
                      <SelectValue placeholder="All Niches" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Niches</SelectItem>
                      {getUniqueNiches().map((niche) => (
                        <SelectItem key={niche} value={niche}>
                          {niche}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="da-range">Domain Authority</Label>
                  <div className="flex space-x-2">
                    <Input
                      id="min-da"
                      name="minDA"
                      type="number"
                      placeholder="Min"
                      value={filters.minDA}
                      onChange={handleInputChange}
                      className="w-1/2"
                    />
                    <Input
                      id="max-da"
                      name="maxDA"
                      type="number"
                      placeholder="Max"
                      value={filters.maxDA}
                      onChange={handleInputChange}
                      className="w-1/2"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="price-range">Price (€)</Label>
                  <div className="flex space-x-2">
                    <Input
                      id="min-price"
                      name="minPrice"
                      type="number"
                      placeholder="Min"
                      value={filters.minPrice}
                      onChange={handleInputChange}
                      className="w-1/2"
                    />
                    <Input
                      id="max-price"
                      name="maxPrice"
                      type="number"
                      placeholder="Max"
                      value={filters.maxPrice}
                      onChange={handleInputChange}
                      className="w-1/2"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="sort">Sort By</Label>
                  <Select
                    value={filters.sortBy}
                    onValueChange={(value) =>
                      handleFilterChange("sortBy", value)
                    }
                  >
                    <SelectTrigger id="sort" className="w-full">
                      <SelectValue placeholder="Sort By" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">No Sorting</SelectItem>
                      <SelectItem value="orders-high-to-low">
                        Orders: High to Low
                      </SelectItem>
                      <SelectItem value="orders-low-to-high">
                        Orders: Low to High
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="search">Search</Label>
                  <div className="relative">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="search"
                      name="search"
                      type="text"
                      placeholder="Search websites..."
                      value={filters.search}
                      onChange={handleInputChange}
                      className="pl-8"
                    />
                  </div>
                </div>
              </div>

              <div className="mt-4 flex justify-end">
                <Button
                  variant="outline"
                  onClick={resetFilters}
                  size="sm"
                  className="ml-2"
                >
                  Reset Filters
                </Button>
              </div>
            </div>

            <div className="rounded-md border">
              <div className="grid grid-cols-8 bg-muted p-4 text-sm font-medium">
                <div className="col-span-2">Website</div>
                <div>Niche</div>
                <div>DA</div>
                <div>Price</div>
                <div>Orders</div>
                <div>Status</div>
                <div>Actions</div>
              </div>
              <div className="divide-y">
                {currentWebsites.map((website) => (
                  <div
                    key={website.id}
                    className="grid grid-cols-8 p-4 text-sm items-center"
                  >
                    <div className="col-span-2">
                      <div className="font-medium">{website.name}</div>
                      <div className="text-muted-foreground">{website.url}</div>
                    </div>
                    <div>{website.niche}</div>
                    <div>{website.domainAuthority}</div>
                    <div>€{website.pricePerLink}</div>
                    <div>{website.ordersCompleted}</div>
                    <div>
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          website.status === "Active"
                            ? "bg-green-100 text-green-800"
                            : "bg-yellow-100 text-yellow-800"
                        }`}
                      >
                        {website.status}
                      </span>
                    </div>
                    <div className="flex space-x-3">
                      <button
                        onClick={() => handleEditClick(website)}
                        className="text-sm font-medium text-foreground hover:underline"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() =>
                          router.push(
                            `/publisher/website-stats?websiteId=${website.id}`,
                          )
                        }
                        className="text-sm font-medium text-blue-600 hover:underline"
                      >
                        View Stats
                      </button>
                      <button
                        onClick={() => handleDeleteClick(website)}
                        className="text-sm font-medium text-red-600 hover:underline"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-between px-4 py-4 border-t">
                <div className="flex items-center space-x-2">
                  <div className="text-sm text-muted-foreground">Show</div>
                  <Select
                    value={itemsPerPage.toString()}
                    onValueChange={handlePageSizeChange}
                  >
                    <SelectTrigger className="w-[70px]">
                      <SelectValue placeholder={itemsPerPage} />
                    </SelectTrigger>
                    <SelectContent>
                      {PAGE_SIZE_OPTIONS.map((size) => (
                        <SelectItem key={size} value={size.toString()}>
                          {size}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <div className="text-sm text-muted-foreground">per page</div>
                </div>
                <div className="text-sm text-muted-foreground">
                  Showing {startIndex + 1} to{" "}
                  {Math.min(endIndex, filteredWebsites.length)} of{" "}
                  {filteredWebsites.length} websites
                </div>
                <div className="flex items-center space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handlePreviousPage}
                    disabled={currentPage === 1}
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Previous
                  </Button>
                  <div className="text-sm">
                    Page {currentPage} of {totalPages}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleNextPage}
                    disabled={currentPage === totalPages}
                  >
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <EditWebsiteDialog
        website={editingWebsite}
        isOpen={isEditDialogOpen}
        onClose={() => setIsEditDialogOpen(false)}
        onUpdated={handleWebsiteUpdated}
      />

      <AlertDialog
        open={!!deletingWebsite}
        onOpenChange={(open) => {
          if (!open && !isDeleting) setDeletingWebsite(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Are you sure you want to delete this website?
            </AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete{" "}
              <span className="font-medium text-foreground">
                {deletingWebsite?.name}
              </span>{" "}
              and all of its associated data.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <Button
              variant="destructive"
              onClick={handleConfirmDelete}
              disabled={isDeleting}
            >
              {isDeleting ? "Deleting..." : "Delete"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </PageLayout>
  );
}
