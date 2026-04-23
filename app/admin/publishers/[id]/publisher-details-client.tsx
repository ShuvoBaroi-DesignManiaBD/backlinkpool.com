"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getProfile } from "@/app/actions/publisher/getProfile";
import { EditWebsiteDialog } from "./edit-website-dialog";

type Publisher = {
  id: string;
  seller_name: string;
  profile_url: string;
  package_features: { value: string }[];
  pricing_tiers: {
    price: number;
    currency: string;
    tier_name: string;
    features: { value: string }[];
    delivery_time: string;
  }[];
  star_rating: number;
  niche: string;
  total_reviews: number;
  created_at: string;
  status?: string;
  price_per_post: number | null;
  publisher_type: string | null;
  country: string | null;
  language: string | null;
  profile_id: string | null;
};

interface AdminPublisherDetailsClientProps {
  publisher: Publisher;
  websites: any[];
  orders: any[];
}

export default function AdminPublisherDetailsClient({
  publisher: initialPublisher,
  websites,
  orders,
}: AdminPublisherDetailsClientProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [isApproving, setIsApproving] = useState(false);
  const [publisher, setPublisher] = useState<Publisher>(initialPublisher);

  const [profile, setProfile] = useState<any | null>(null);
  useEffect(() => {
    getProfile(publisher.profile_id || "").then((data) => {
      setProfile(data[0] || null);
    });
  }, [publisher.profile_id]);

  // Pagination for websites
  const [websitesPage, setWebsitesPage] = useState(1);
  const websitesPerPage = 10;
  const paginatedWebsites = websites.slice(
    (websitesPage - 1) * websitesPerPage,
    websitesPage * websitesPerPage,
  );
  const totalWebsitesPages = Math.ceil(websites.length / websitesPerPage);

  // Pagination for orders
  const [ordersPage, setOrdersPage] = useState(1);
  const ordersPerPage = 10;
  const paginatedOrders = orders.slice(
    (ordersPage - 1) * ordersPerPage,
    ordersPage * ordersPerPage,
  );
  const totalOrdersPages = Math.ceil(orders.length / ordersPerPage);

  // Edit website dialog state
  const [editingWebsite, setEditingWebsite] = useState<any>(null);

  const handleSaveChanges = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    // In a real app, we would update the publisher in the DB here via server action
    await new Promise((resolve) => setTimeout(resolve, 1000));

    toast({
      title: "Changes Saved",
      description: "Publisher information has been updated successfully.",
    });

    setIsLoading(false);
  };

  const handleApprovePublisher = async () => {
    setIsApproving(true);

    // Simulate API call via server action
    await new Promise((resolve) => setTimeout(resolve, 1500));

    toast({
      title: "Publisher Approved",
      description:
        "The publisher has been approved and can now receive orders.",
    });

    setIsApproving(false);
    router.push("/admin/publishers");
  };

  // Helper to extract display values
  const getMinPrice = () => {
    if (publisher.pricing_tiers.length === 0 && !publisher.price_per_post) {
      return 0;
    }

    if (
      publisher?.publisher_type === "freelancer" &&
      publisher.pricing_tiers.length !== 0
    ) {
      return publisher?.pricing_tiers?.[0]?.price || 0;
    }

    if (
      publisher?.publisher_type !== "freelancer" &&
      publisher?.price_per_post !== null &&
      publisher?.price_per_post > 0
    ) {
      return publisher.price_per_post;
    }
  };

  console.log(
    "price",
    getMinPrice(),
    publisher,
    publisher?.publisher_type === "freelancer" &&
      publisher.pricing_tiers.length !== 0,
    publisher.pricing_tiers.length === 0 || !publisher.price_per_post,
    publisher?.publisher_type !== "freelancer" &&
      publisher?.price_per_post &&
      publisher?.price_per_post > 0,
    publisher?.pricing_tiers?.[0]?.price,
  );

  const getDescription = () => {
    if (!publisher.package_features || publisher.package_features.length === 0)
      return "No description available.";
    return publisher.package_features.map((f) => f.value).join("\n");
  };

  return (
    <div className="flex flex-col space-y-6">
      <div className="mb-4">
        <Button variant="outline" asChild>
          <Link href="/admin/publishers">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Publishers
          </Link>
        </Button>
      </div>

      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">{publisher.seller_name}</h1>
          <p className="text-muted-foreground">Manage publisher details</p>
        </div>
        {false && ( // Placeholder logic
          <Button onClick={handleApprovePublisher} disabled={isApproving}>
            {isApproving ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : null}
            {isApproving ? "Approving..." : "Approve Publisher"}
          </Button>
        )}
      </div>

      <Tabs defaultValue="profile" className="space-y-6">
        <TabsList>
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="websites">Websites</TabsTrigger>
          <TabsTrigger value="orders">Orders</TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Publisher Information</CardTitle>
                <CardDescription>
                  Basic information about the publisher
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form
                  id="publisherForm"
                  className="space-y-4"
                  onSubmit={handleSaveChanges}
                >
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">Publisher Name</Label>
                      <Input id="name" defaultValue={publisher.seller_name} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="username">Username</Label>
                      <Input
                        id="username"
                        defaultValue={profile?.username || ""}
                      />
                    </div>
                    {profile && profile?.email && (
                      <div className="col-span-2 space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <Input
                          className="font-semibold"
                          disabled
                          id="email"
                          defaultValue={profile?.email || ""}
                        />
                      </div>
                    )}
                    {publisher?.publisher_type === "freelancer" && (
                      <div className="space-y-2">
                        <Label htmlFor="website">Profile URL</Label>
                        <Input
                          id="website"
                          defaultValue={publisher.profile_url}
                        />
                      </div>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="niche">Niche</Label>
                      <Input
                        id="niche"
                        defaultValue={publisher?.niche || "General"}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="pricePerLink">
                        Price per Link (Starts at)
                      </Label>
                      <Input
                        id="pricePerLink"
                        type="number"
                        defaultValue={getMinPrice()}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="country">Country</Label>
                      <Input
                        id="country"
                        defaultValue={publisher?.country || "Unknown"}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="language">Language</Label>
                      <Input
                        id="language"
                        defaultValue={publisher?.language || "Unknown"}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="domainAuthority">Star Rating</Label>
                      <Input
                        id="domainAuthority"
                        type="number"
                        defaultValue={publisher.star_rating}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="spamScore">Total Reviews</Label>
                      <Input
                        id="spamScore"
                        type="number"
                        defaultValue={publisher.total_reviews}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="description">Package Features</Label>
                    <Textarea
                      id="description"
                      defaultValue={getDescription()}
                      rows={6}
                    />
                  </div>
                </form>
              </CardContent>
              <CardFooter>
                <Button type="submit" form="publisherForm" disabled={isLoading}>
                  {isLoading ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : null}
                  {isLoading ? "Saving..." : "Save Changes"}
                </Button>
              </CardFooter>
            </Card>

            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Pricing Tiers</CardTitle>
                  <CardDescription>
                    Available pricing packages from this publisher
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {publisher.pricing_tiers &&
                  publisher.pricing_tiers.length > 0 ? (
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Tier Name</TableHead>
                            <TableHead>Price</TableHead>
                            <TableHead>Delivery</TableHead>
                            <TableHead>Features</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {publisher.pricing_tiers.map((tier, index) => (
                            <TableRow key={index}>
                              <TableCell className="font-medium">
                                {tier.tier_name}
                              </TableCell>
                              <TableCell>
                                {tier.price} {tier.currency}
                              </TableCell>
                              <TableCell>{tier.delivery_time}</TableCell>
                              <TableCell className="text-xs text-muted-foreground">
                                <ul className="list-disc pl-3">
                                  {tier.features &&
                                    tier.features
                                      .slice(0, 3)
                                      .map((f, i) => (
                                        <li key={i}>{f.value}</li>
                                      ))}
                                  {tier.features &&
                                    tier.features.length > 3 && (
                                      <li>+{tier.features.length - 3} more</li>
                                    )}
                                </ul>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  ) : (
                    <p className="text-muted-foreground text-sm">
                      No pricing tiers available.
                    </p>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Performance Metrics</CardTitle>
                  <CardDescription>
                    Publisher performance statistics
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <dl className="space-y-4">
                    <div className="flex justify-between">
                      <dt className="font-medium">Total Reviews:</dt>
                      <dd>{publisher.total_reviews}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="font-medium">Added Date:</dt>
                      <dd>
                        {new Date(publisher.created_at).toLocaleDateString()}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="font-medium">Rating:</dt>
                      <dd>
                        <span className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium bg-green-100 text-green-800">
                          {publisher.star_rating} ★
                        </span>
                      </dd>
                    </div>
                  </dl>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Actions</CardTitle>
                  <CardDescription>Manage publisher account</CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                  <Button variant="outline" className="w-full justify-start">
                    Send Message to Publisher
                  </Button>
                  <Button variant="outline" className="w-full justify-start">
                    View Publisher Orders
                  </Button>
                  <Button
                    variant="destructive"
                    className="w-full justify-start"
                  >
                    Delete Publisher
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="websites" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Publisher Websites</CardTitle>
              <CardDescription>
                Websites added by this publisher
              </CardDescription>
            </CardHeader>
            <CardContent>
              {websites.length === 0 ? (
                <p className="text-muted-foreground text-sm">
                  No websites available.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Website URL</TableHead>
                        <TableHead>Name</TableHead>
                        <TableHead>Niche</TableHead>
                        <TableHead>DA</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {paginatedWebsites.map((website: any) => (
                        <TableRow key={website.id}>
                          <TableCell className="font-medium">
                            <a
                              href={website.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-blue-600 hover:underline"
                            >
                              {website.url}
                            </a>
                          </TableCell>
                          <TableCell>{website.name}</TableCell>
                          <TableCell>{website.niche}</TableCell>
                          <TableCell>{website.domain_authority}</TableCell>
                          <TableCell>
                            <span
                              className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${website.status === "Active" ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"}`}
                            >
                              {website.status}
                            </span>
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setEditingWebsite(website)}
                            >
                              Edit
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                  {totalWebsitesPages > 1 && (
                    <div className="flex items-center justify-end space-x-2 py-4">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          setWebsitesPage((p) => Math.max(1, p - 1))
                        }
                        disabled={websitesPage === 1}
                      >
                        Previous
                      </Button>
                      <div className="text-sm font-medium">
                        Page {websitesPage} of {totalWebsitesPages}
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          setWebsitesPage((p) =>
                            Math.min(totalWebsitesPages, p + 1),
                          )
                        }
                        disabled={websitesPage === totalWebsitesPages}
                      >
                        Next
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="orders" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Publisher Orders</CardTitle>
              <CardDescription>
                Orders received by this publisher
              </CardDescription>
            </CardHeader>
            <CardContent>
              {orders.length === 0 ? (
                <p className="text-muted-foreground text-sm">
                  No orders available.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Order ID</TableHead>
                        <TableHead>Client</TableHead>
                        <TableHead>Website</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Price</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {paginatedOrders.map((order: any) => (
                        <TableRow key={order.id}>
                          <TableCell
                            className="font-medium truncate max-w-[100px]"
                            title={order.id}
                          >
                            {order.id.substring(0, 8)}...
                          </TableCell>
                          <TableCell>{order.clientName}</TableCell>
                          <TableCell>{order.websiteName}</TableCell>
                          <TableCell>
                            {new Date(order.created_at).toLocaleDateString()}
                          </TableCell>
                          <TableCell>€{order.price}</TableCell>
                          <TableCell>
                            <span
                              className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${order.status === "Published" ? "bg-green-100 text-green-800" : "bg-blue-100 text-blue-800"}`}
                            >
                              {order.status}
                            </span>
                          </TableCell>
                          <TableCell className="text-right">
                            <Button variant="outline" size="sm" asChild>
                              <Link href={`/admin/orders/${order.id}`}>
                                View
                              </Link>
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                  {totalOrdersPages > 1 && (
                    <div className="flex items-center justify-end space-x-2 py-4">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setOrdersPage((p) => Math.max(1, p - 1))}
                        disabled={ordersPage === 1}
                      >
                        Previous
                      </Button>
                      <div className="text-sm font-medium">
                        Page {ordersPage} of {totalOrdersPages}
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          setOrdersPage((p) =>
                            Math.min(totalOrdersPages, p + 1),
                          )
                        }
                        disabled={ordersPage === totalOrdersPages}
                      >
                        Next
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {editingWebsite && (
        <EditWebsiteDialog
          website={editingWebsite}
          open={!!editingWebsite}
          onOpenChange={(open) => !open && setEditingWebsite(null)}
        />
      )}
    </div>
  );
}
