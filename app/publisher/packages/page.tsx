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
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2, Check } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Textarea } from "@/components/ui/textarea";

export default function PackagesPage() {
  const { user, supabase } = useAuth();
  const { toast } = useToast();
  const [isPublisherExist, setIsPublisherExist] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);

  const [packages, setPackages] = useState({
    basic: {
      price: "",
      deliveryTime: "",
      feature: "Write 500+ Words and Publish 1 Guest Post",
    },
    standard: {
      price: "",
      deliveryTime: "",
      feature: "Write 700+ Words and Publish 10 Guest Posts",
    },
    premium: {
      price: "",
      deliveryTime: "",
      feature: "Write 800+ Words and Publish 40 Guest Posts",
    },
  });

  console.log("packages", packages);
  useEffect(() => {
    async function loadPackages() {
      if (!user) return;

      try {
        const { data, error } = await supabase
          .from("publishers")
          .select("pricing_tiers")
          .eq("profile_id", user.id)
          .maybeSingle();
        console.log(data);
        if (data) {
          setIsPublisherExist(true);
        }
        if (error) throw error;

        if (
          data &&
          data.pricing_tiers &&
          Array.isArray(data.pricing_tiers) &&
          data.pricing_tiers.length > 0
        ) {
          const loadedPackages = { ...packages };

          data.pricing_tiers.forEach((tier: any) => {
            const name = tier.tier_name.toLowerCase();
            if (name === "basic" || name === "standard" || name === "premium") {
              loadedPackages[name] = {
                price: tier.price?.toString() || "",
                deliveryTime: tier.delivery_time?.replace(" days", "") || "",
                feature: tier.features?.[0]?.value || "",
              };
            }
          });

          setPackages(loadedPackages);
        }
      } catch (error) {
        console.error("Error loading packages:", error);
      } finally {
        setIsFetching(false);
      }
    }

    loadPackages();
  }, [user, supabase]);

  console.log("user", user);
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

  const handleSave = async () => {
    if (!user) return;

    // Validate all fields are filled
    const isFilled = Object.entries(packages).every(([tier, pkg]) => {
      return (
        pkg.price.trim() !== "" &&
        pkg.deliveryTime.trim() !== "" &&
        pkg.feature.trim() !== ""
      );
    });

    if (!isFilled) {
      toast({
        title: "Validation Error",
        description:
          "Please fill in all fields (Price, Delivery Time, and Features) for all packages.",
        variant: "destructive",
      });
      return;
    }

    // Validate price and delivery days are greater than 0
    const isValidNumbers = Object.entries(packages).every(([tier, pkg]) => {
      const price = Number(pkg.price);
      const deliveryTime = Number(pkg.deliveryTime);
      return price > 0 && deliveryTime > 0;
    });

    if (!isValidNumbers) {
      toast({
        title: "Validation Error",
        description: "Price and Delivery Days must be greater than 0.",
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
          features: [{ value: packages.basic.feature }],
          tier_name: "Basic",
          delivery_time: `${packages.basic.deliveryTime || 0} days`,
        },
        {
          price: Number(packages.standard.price) || 0,
          currency: "USD",
          features: [{ value: packages.standard.feature }],
          tier_name: "Standard",
          delivery_time: `${packages.standard.deliveryTime || 0} days`,
        },
        {
          price: Number(packages.premium.price) || 0,
          currency: "USD",
          features: [{ value: packages.premium.feature }],
          tier_name: "Premium",
          delivery_time: `${packages.premium.deliveryTime || 0} days`,
        },
      ];

      console.log("pricingTiers", pricingTiers, user);
      if (!isPublisherExist) {
        const { data, error } = await supabase.from("publishers").insert({
          seller_name: user?.name || user?.username || "Unknown",
          publisher_type: user?.publisher_type,
          profile_id: user.id,
          pricing_tiers: pricingTiers,
        });

        console.log("inserted data", data);

        if (error) throw error;

        toast({
          title: "Packages Saved",
          description: "Your pricing packages have been updated successfully.",
        });
      } else {
        const { data, error } = await supabase
          .from("publishers")
          .update({ pricing_tiers: pricingTiers })
          .eq("profile_id", user.id);

        console.log("updated data", data);

        if (error) throw error;

        toast({
          title: "Packages Saved",
          description: "Your pricing packages have been updated successfully.",
        });
      }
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

  return (
    <PageLayout isHeader={false} className="-mt-4">
      <div className="space-y-6">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Pricing Packages</h1>
          <p className="text-muted-foreground">
            Configure your offering tiers for clients
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Pricing Tiers</CardTitle>
            <CardDescription>
              Available pricing packages from this publisher
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-muted-foreground uppercase bg-muted/50 border-b">
                  <tr>
                    <th className="px-6 py-4 font-medium">Tier Name</th>
                    <th className="px-6 py-4 font-medium">Price (USD)</th>
                    <th className="px-6 py-4 font-medium">Delivery (Days)</th>
                    <th className="px-6 py-4 font-medium">Features</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {/* Basic Package */}
                  <tr className="bg-white dark:bg-zinc-950">
                    <td className="px-6 py-4 font-medium whitespace-nowrap">
                      Basic
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                        <Input
                          type="number"
                          placeholder="5"
                          className="w-24"
                          min="1"
                          value={packages.basic.price}
                          onChange={(e) =>
                            handleChange("basic", "price", e.target.value)
                          }
                        />
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                        <Input
                          type="number"
                          placeholder="2"
                          className="w-24"
                          min="1"
                          value={packages.basic.deliveryTime}
                          onChange={(e) =>
                            handleChange(
                              "basic",
                              "deliveryTime",
                              e.target.value,
                            )
                          }
                        />
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="w-full">
                        <Textarea
                          placeholder="Write 500+ Words and Publish 1 Guest Post"
                          className="min-h-[60px] text-sm resize-none"
                          value={packages.basic.feature}
                          onChange={(e) =>
                            handleChange("basic", "feature", e.target.value)
                          }
                        />
                      </div>
                    </td>
                  </tr>

                  {/* Standard Package */}
                  <tr className="bg-white dark:bg-zinc-950">
                    <td className="px-6 py-4 font-medium whitespace-nowrap">
                      Standard
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                        <Input
                          type="number"
                          placeholder="25"
                          className="w-24"
                          min="1"
                          value={packages.standard.price}
                          onChange={(e) =>
                            handleChange("standard", "price", e.target.value)
                          }
                        />
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                        <Input
                          type="number"
                          placeholder="3"
                          className="w-24"
                          min="1"
                          value={packages.standard.deliveryTime}
                          onChange={(e) =>
                            handleChange(
                              "standard",
                              "deliveryTime",
                              e.target.value,
                            )
                          }
                        />
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="w-full">
                        <Textarea
                          placeholder="Write 700+ Words and Publish 10 Guest Posts"
                          className="min-h-[60px] text-sm resize-none"
                          value={packages.standard.feature}
                          onChange={(e) =>
                            handleChange("standard", "feature", e.target.value)
                          }
                        />
                      </div>
                    </td>
                  </tr>

                  {/* Premium Package */}
                  <tr className="bg-white dark:bg-zinc-950">
                    <td className="px-6 py-4 font-medium whitespace-nowrap">
                      Premium
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                        <Input
                          type="number"
                          placeholder="50"
                          className="w-24"
                          min="1"
                          value={packages.premium.price}
                          onChange={(e) =>
                            handleChange("premium", "price", e.target.value)
                          }
                        />
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                        <Input
                          type="number"
                          placeholder="4"
                          className="w-24"
                          min="1"
                          value={packages.premium.deliveryTime}
                          onChange={(e) =>
                            handleChange(
                              "premium",
                              "deliveryTime",
                              e.target.value,
                            )
                          }
                        />
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="w-full">
                        <Textarea
                          placeholder="Write 800+ Words and Publish 40 Guest Posts"
                          className="min-h-[60px] text-sm resize-none"
                          value={packages.premium.feature}
                          onChange={(e) =>
                            handleChange("premium", "feature", e.target.value)
                          }
                        />
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </CardContent>
          <CardFooter className="flex justify-end border-t pt-6">
            <Button onClick={handleSave} disabled={isLoading}>
              {isLoading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Check className="mr-2 h-4 w-4" />
              )}
              {isLoading ? "Saving..." : "Save Packages"}
            </Button>
          </CardFooter>
        </Card>
      </div>
    </PageLayout>
  );
}
