"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { WebsiteStats } from "../components/website-stats";
import { mockWebsites } from "@/lib/mock-data";
import { PageLayout } from "@/components/page-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useEffect } from "react";

export default function WebsiteStatsPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const websiteId = searchParams.get('websiteId');
  
  // Find the selected website or default to the first one if none is selected
  const selectedWebsite = websiteId 
    ? mockWebsites.find(w => w.id === websiteId) 
    : (mockWebsites.length > 0 ? mockWebsites[0] : null);

  // Automatically redirect to the first website if no websiteId is provided
  useEffect(() => {
    if (!websiteId && mockWebsites.length > 0) {
      const firstWebsiteId = mockWebsites[0].id;
      // Create a new URL with the current pathname and the first website ID
      const params = new URLSearchParams(searchParams.toString());
      params.set('websiteId', firstWebsiteId);
      router.push(`${window.location.pathname}?${params.toString()}`);
    }
  }, [websiteId, searchParams, router]);

  return (
    <PageLayout isHeader={false} className="-mt-4">
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Website Stats</CardTitle>
          </CardHeader>
          <CardContent>
            <WebsiteStats website={selectedWebsite} />
          </CardContent>
        </Card>
      </div>
    </PageLayout>
  );
}