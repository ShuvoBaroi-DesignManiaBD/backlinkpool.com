"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
} from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

type PublisherTab = "freelancer" | "agency" | "company";

const publisherTabs: { value: PublisherTab; label: string }[] = [
  { value: "freelancer", label: "Freelancer" },
  { value: "agency", label: "Agency" },
  { value: "company", label: "Company" },
];

type Publisher = {
  id: string;
  seller_name: string;
  profile_url: string;
  star_rating: number;
  total_reviews: number;
  pricing_tiers: { price: number; currency: string }[] | null;
  publisher_type: string | null;
};

const getPublisherType = (publisher: Publisher): PublisherTab | null => {
  const publisherType = publisher.publisher_type?.trim().toLowerCase();

  if (
    publisherType === "freelancer" ||
    publisherType === "agency" ||
    publisherType === "company"
  ) {
    return publisherType;
  }

  return null;
};

interface AdminPublishersClientProps {
  publishers: Publisher[];
}

export default function AdminPublishersClient({ publishers }: AdminPublishersClientProps) {
  const [activeTab, setActiveTab] = useState<PublisherTab>("freelancer");

  const publishersByType = useMemo(
    () => ({
      freelancer: publishers.filter(
        (publisher) => getPublisherType(publisher) === "freelancer"
      ),
      agency: publishers.filter(
        (publisher) => getPublisherType(publisher) === "agency"
      ),
      company: publishers.filter(
        (publisher) => getPublisherType(publisher) === "company"
      ),
    }),
    [publishers]
  );

  const filteredPublishers = publishersByType[activeTab];

  const getStartingPrice = (publisher: Publisher) => {
    if (!publisher.pricing_tiers || publisher.pricing_tiers.length === 0) return "N/A";
    const minPrice = Math.min(...publisher.pricing_tiers.map(t => t.price || 0));
    const currency = publisher.pricing_tiers[0]?.currency || "EUR";
    return `${minPrice} ${currency}`;
  };

  return (
    <div className="flex flex-col space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Publishers</h1>
          <p className="text-muted-foreground">Manage website publishers</p>
        </div>
        <Button asChild>
          <Link href="/admin/publishers/new">Add Publisher</Link>
        </Button>
      </div>

      <Tabs
        value={activeTab}
        onValueChange={(value) => setActiveTab(value as PublisherTab)}
        className="w-full"
      >
        <TabsList className="grid w-full grid-cols-3">
          {publisherTabs.map((tab) => (
            <TabsTrigger key={tab.value} value={tab.value}>
              {tab.label} ({publishersByType[tab.value].length})
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <Card>
        <CardContent className="p-0">
          <div className="rounded-md">
            <div className="grid grid-cols-7 bg-muted p-4 font-medium">
              <div className="col-span-1">Name</div>
              <div className="col-span-2">Profile URL</div>
              <div className="col-span-1">Rating</div>
              <div className="col-span-1">Reviews</div>
              <div className="col-span-1">Starting Price</div>
              <div className="col-span-1 text-right">Actions</div>
            </div>
            <div className="divide-y">
              {filteredPublishers.length === 0 ? (
                <div className="p-4 text-center text-muted-foreground">
                  No {activeTab} publishers found.
                </div>
              ) : (
                filteredPublishers.map((publisher) => (
                  <div
                    key={publisher.id}
                    className="grid grid-cols-7 p-4 items-center"
                  >
                    <div className="col-span-1 font-medium truncate pr-2" title={publisher.seller_name}>
                      {publisher.seller_name}
                    </div>
                    <div className="col-span-2 text-sm text-muted-foreground truncate pr-2">
                      <a href={publisher.profile_url} target="_blank" rel="noopener noreferrer" className="hover:underline">
                        {publisher.profile_url}
                      </a>
                    </div>
                    <div className="col-span-1">
                      {publisher.star_rating} ★
                    </div>
                    <div className="col-span-1">
                      {publisher.total_reviews}
                    </div>
                    <div className="col-span-1 font-medium text-green-600">
                      {getStartingPrice(publisher)}
                    </div>
                    <div className="col-span-1 text-right">
                      <Button variant="outline" size="sm" asChild>
                        <Link href={`/admin/publishers/${publisher.id}`}>
                          Manage
                        </Link>
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
