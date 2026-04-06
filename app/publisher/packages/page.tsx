"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/components/auth-provider";
import { PageLayout } from "@/components/page-layout";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2, Plus, Edit } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  getPublisherWebsites,
  updateWebsitePackages,
} from "@/app/actions/websites";

interface Website {
  id: string;
  url: string;
  domainAuthority: number;
  pricing_tiers?: any[];
}

const DEFAULT_PACKAGES = {
  basic: {
    price: "",
    guestPosts: "1",
    deliveryTime: "2",
    feature: "Write 500+ Words and Publish 1 Guest Post",
  },
  standard: {
    price: "",
    guestPosts: "10",
    deliveryTime: "4",
    feature: "Write 700+ Words and Publish 10 Guest Posts",
  },
  premium: {
    price: "",
    guestPosts: "40",
    deliveryTime: "7",
    feature: "Write 800+ Words and Publish 40 Guest Posts",
  },
};

export default function PackagesPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [websites, setWebsites] = useState<Website[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);

  // Dialog State
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedWebsiteId, setSelectedWebsiteId] = useState<string>("");
  const [dialogMode, setDialogMode] = useState<"add" | "edit">("add");
  const [packages, setPackages] = useState(DEFAULT_PACKAGES);

  const loadWebsites = async () => {
    if (!user) return;
    setIsFetching(true);
    try {
      const { websites, error } = await getPublisherWebsites();
      if (error) throw new Error(error);
      if (websites) {
        setWebsites(websites as any);
      }
    } catch (error) {
      console.error("Error loading websites:", error);
    } finally {
      setIsFetching(false);
    }
  };

  useEffect(() => {
    loadWebsites();
  }, [user]);

  const handleChange = (
    pkg: "basic" | "standard" | "premium",
    field: string,
    value: string,
  ) => {
    setPackages((prev) => ({
      ...prev,
      [pkg]: {
        ...prev[pkg],
        [field]: value,
      },
    }));
  };

  const handleOpenDialog = (mode: "add" | "edit", website?: Website) => {
    setDialogMode(mode);
    if (mode === "edit" && website) {
      setSelectedWebsiteId(website.id);

      const loadedPackages = { ...DEFAULT_PACKAGES };
      if (website.pricing_tiers && Array.isArray(website.pricing_tiers)) {
        website.pricing_tiers.forEach((tier: any) => {
          const name = tier.tier_name.toLowerCase();
          if (name === "basic" || name === "standard" || name === "premium") {
            loadedPackages[name] = {
              price: tier.price?.toString() || "",
              guestPosts: tier.guest_posts?.toString() || "",
              deliveryTime: tier.delivery_time?.replace(" days", "") || "",
              feature: tier.features?.[0]?.value || "",
            };
          }
        });
      }
      setPackages(loadedPackages);
    } else {
      setSelectedWebsiteId("");
      setPackages(DEFAULT_PACKAGES);
    }
    setIsDialogOpen(true);
  };

  const handleSave = async () => {
    if (!selectedWebsiteId) {
      toast({
        title: "Validation Error",
        description: "Please select a website.",
        variant: "destructive",
      });
      return;
    }

    // Validate all fields are filled
    const isFilled = Object.entries(packages).every(([tier, pkg]) => {
      return (
        pkg.price.trim() !== "" &&
        pkg.guestPosts.trim() !== "" &&
        pkg.deliveryTime.trim() !== "" &&
        pkg.feature.trim() !== ""
      );
    });

    if (!isFilled) {
      toast({
        title: "Validation Error",
        description:
          "Please fill in all fields (Price, Guest Posts, Delivery Time, and Features) for all packages.",
        variant: "destructive",
      });
      return;
    }

    // Validate numbers are greater than 0
    const isValidNumbers = Object.entries(packages).every(([tier, pkg]) => {
      const price = Number(pkg.price);
      const guestPosts = Number(pkg.guestPosts);
      const deliveryTime = Number(pkg.deliveryTime);
      return price > 0 && guestPosts > 0 && deliveryTime > 0;
    });

    if (!isValidNumbers) {
      toast({
        title: "Validation Error",
        description:
          "Price, Guest Posts, and Delivery Days must be greater than 0.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);

    try {
      const pricingTiers = [
        {
          price: Number(packages.basic.price) || 0,
          currency: "USD",
          guest_posts: Number(packages.basic.guestPosts) || 0,
          features: [{ value: packages.basic.feature }],
          tier_name: "Basic",
          delivery_time: `${packages.basic.deliveryTime || 0} days`,
        },
        {
          price: Number(packages.standard.price) || 0,
          currency: "USD",
          guest_posts: Number(packages.standard.guestPosts) || 0,
          features: [{ value: packages.standard.feature }],
          tier_name: "Standard",
          delivery_time: `${packages.standard.deliveryTime || 0} days`,
        },
        {
          price: Number(packages.premium.price) || 0,
          currency: "USD",
          guest_posts: Number(packages.premium.guestPosts) || 0,
          features: [{ value: packages.premium.feature }],
          tier_name: "Premium",
          delivery_time: `${packages.premium.deliveryTime || 0} days`,
        },
      ];

      const result = await updateWebsitePackages(
        selectedWebsiteId,
        pricingTiers,
      );

      if (result.error) throw new Error(result.error);

      toast({
        title: "Packages Saved",
        description: "Pricing packages have been updated successfully.",
      });

      setIsDialogOpen(false);
      loadWebsites(); // Refresh list
    } catch (error: any) {
      console.error("Error saving packages:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to save packages.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (!user || user.role !== "publisher") {
    return (
      <div className="flex h-screen items-center justify-center">
        <p>You don't have access to this page. Please login as a publisher.</p>
      </div>
    );
  }

  const publisherType = user?.publisher_type?.toLowerCase() || "freelancer";
  if (publisherType !== "freelancer") {
    return (
      <div className="flex h-screen items-center justify-center">
        <p>This page is only available for freelancer publishers.</p>
      </div>
    );
  }

  const getTierPrice = (tiers: any[], tierName: string) => {
    if (!tiers || !Array.isArray(tiers)) return "-";
    const tier = tiers.find(
      (t) => t.tier_name.toLowerCase() === tierName.toLowerCase(),
    );
    return tier ? `$${tier.price}` : "-";
  };

  return (
    <PageLayout isHeader={false} className="-mt-4">
      <div className="space-y-6">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold">Pricing Packages</h1>
            <p className="text-muted-foreground">
              Configure offering tiers for your websites
            </p>
          </div>
          <Button onClick={() => handleOpenDialog("add")}>
            <Plus className="mr-2 h-4 w-4" />
            Add Packages for Website
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Website Packages</CardTitle>
            <CardDescription>
              List of your websites and their configured pricing tiers
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isFetching ? (
              <div className="flex justify-center py-8">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-xs text-muted-foreground uppercase bg-muted/50 border-b">
                    <tr>
                      <th className="px-6 py-4 font-medium">Website</th>
                      <th className="px-6 py-4 font-medium">DA</th>
                      <th className="px-6 py-4 font-medium">Basic Price</th>
                      <th className="px-6 py-4 font-medium">Standard Price</th>
                      <th className="px-6 py-4 font-medium">Premium Price</th>
                      <th className="px-6 py-4 font-medium text-right">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {websites.length === 0 ? (
                      <tr>
                        <td
                          colSpan={6}
                          className="px-6 py-8 text-center text-muted-foreground"
                        >
                          No websites found. Please add a website first.
                        </td>
                      </tr>
                    ) : (
                      websites.map((website) => (
                        <tr
                          key={website.id}
                          className="bg-white dark:bg-zinc-950 hover:bg-muted/30"
                        >
                          <td className="px-6 py-4 font-medium">
                            {website.url}
                          </td>
                          <td className="px-6 py-4">
                            {website.domainAuthority || "N/A"}
                          </td>
                          <td className="px-6 py-4">
                            {getTierPrice(website.pricing_tiers || [], "basic")}
                          </td>
                          <td className="px-6 py-4">
                            {getTierPrice(
                              website.pricing_tiers || [],
                              "standard",
                            )}
                          </td>
                          <td className="px-6 py-4">
                            {getTierPrice(
                              website.pricing_tiers || [],
                              "premium",
                            )}
                          </td>
                          <td className="px-6 py-4 text-right">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleOpenDialog("edit", website)}
                            >
                              <Edit className="h-4 w-4 mr-2" />
                              Edit
                            </Button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {dialogMode === "add"
                ? "Add Packages for Website"
                : "Edit Website Packages"}
            </DialogTitle>
            <DialogDescription>
              Configure the Basic, Standard, and Premium tiers.
            </DialogDescription>
          </DialogHeader>

          <div className="py-4 space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-medium">Select Website</label>
              <Select
                value={selectedWebsiteId}
                onValueChange={setSelectedWebsiteId}
                disabled={dialogMode === "edit"}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Choose a website" />
                </SelectTrigger>
                <SelectContent>
                  {websites.map((w) => (
                    <SelectItem key={w.id} value={w.id}>
                      {w.url}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="overflow-x-auto border rounded-lg">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-muted-foreground uppercase bg-muted/50 border-b">
                  <tr>
                    <th className="px-4 py-3 font-medium">Tier Name</th>
                    <th className="px-4 py-3 font-medium">Price (USD)</th>
                    <th className="px-4 py-3 font-medium">Guest Posts</th>
                    <th className="px-4 py-3 font-medium">Delivery (Days)</th>
                    <th className="px-4 py-3 font-medium">Features</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {(["basic", "standard", "premium"] as const).map((tier) => (
                    <tr key={tier} className="bg-white dark:bg-zinc-950">
                      <td className="px-4 py-3 font-medium capitalize whitespace-nowrap">
                        {tier}
                      </td>
                      <td className="px-4 py-3">
                        <Input
                          type="number"
                          placeholder="Price"
                          className="w-24"
                          min="1"
                          value={packages[tier].price}
                          onChange={(e) =>
                            handleChange(tier, "price", e.target.value)
                          }
                        />
                      </td>
                      <td className="px-4 py-3">
                        <Input
                          type="number"
                          placeholder="Posts"
                          className="w-24"
                          min="1"
                          value={packages[tier].guestPosts}
                          onChange={(e) =>
                            handleChange(tier, "guestPosts", e.target.value)
                          }
                        />
                      </td>
                      <td className="px-4 py-3">
                        <Input
                          type="number"
                          placeholder="Days"
                          className="w-24"
                          min="1"
                          value={packages[tier].deliveryTime}
                          onChange={(e) =>
                            handleChange(tier, "deliveryTime", e.target.value)
                          }
                        />
                      </td>
                      <td className="px-4 py-3">
                        <Textarea
                          placeholder="Features description"
                          className="min-h-[60px] text-sm resize-none min-w-[200px]"
                          value={packages[tier].feature}
                          onChange={(e) =>
                            handleChange(tier, "feature", e.target.value)
                          }
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Save Packages
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </PageLayout>
  );
}
