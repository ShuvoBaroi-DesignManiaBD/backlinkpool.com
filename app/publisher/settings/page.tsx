"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { motion } from "framer-motion";
import { mockWebsites } from "@/lib/mock-data";
import type { Website } from "@/lib/mock-data";
import { useAuth } from "@/components/auth-provider";
import { PageLayout } from "@/components/page-layout";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function Settings() {
  const { user } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [selectedWebsite, setSelectedWebsite] = useState<string | null>(null);
  const [websiteData, setWebsiteData] = useState<Website | null>(null);
  const [loading, setLoading] = useState(false);

  // Load selected website from URL query parameter or localStorage
  useEffect(() => {
    // Get the websiteId from URL query parameter
    const websiteIdParam = searchParams.get('websiteId');
    
    // Use the websiteId from URL or fallback to localStorage
    const websiteId = websiteIdParam || localStorage.getItem("selectedWebsite");
    
    if (websiteId) {
      setSelectedWebsite(websiteId);
      const website = mockWebsites.find((w: Website) => w.id === websiteId);
      if (website) {
        setWebsiteData(website);
      }
    }
  }, [searchParams]);

  // Handle website selection change
  const handleWebsiteChange = (websiteId: string) => {
    setSelectedWebsite(websiteId);
    localStorage.setItem("selectedWebsite", websiteId);
    
    // Update URL with the selected websiteId
    const params = new URLSearchParams(searchParams.toString());
    params.set('websiteId', websiteId);
    router.push(`/publisher/settings?${params.toString()}`);
    
    const website = mockWebsites.find((w: Website) => w.id === websiteId);
    if (website) {
      setWebsiteData(website);
    }
  };

  const handleSave = async () => {
    setLoading(true);
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setLoading(false);
  };

  if (!selectedWebsite) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="container mx-auto py-6"
      >
        <Card>
          <CardHeader>
            <CardTitle>Website Settings</CardTitle>
          </CardHeader>
          <CardContent>
            <p>
              Please select a website from the dashboard to manage its settings.
            </p>
          </CardContent>
        </Card>
      </motion.div>
    );
  }

  return (
    <PageLayout isHeader={false} className="-mt-4">
      <div className="space-y-6">
        <div>
          <h3 className="text-lg font-medium">Settings</h3>
          <p className="text-sm text-muted-foreground">
            Manage your website settings and preferences
          </p>
        </div>

        <Tabs defaultValue="website" className="space-y-4">
          <TabsList>
            <TabsTrigger value="website">Website Settings</TabsTrigger>
            <TabsTrigger value="account" asChild>
              <Link href="/publisher/account-settings">Account Settings</Link>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="website">
            <Card>
              <CardHeader>
                <CardTitle>Website Settings</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div>
                    <Label>Select Website</Label>
                    <Select
                      value={selectedWebsite}
                      onValueChange={handleWebsiteChange}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select a website" />
                      </SelectTrigger>
                      <SelectContent>
                        {mockWebsites.map((website: Website) => (
                          <SelectItem key={website.id} value={website.id}>
                            {website.name} - {website.url}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {websiteData && (
                    <>
                      <div>
                        <Label>Website URL</Label>
                        <Input value={websiteData.url} readOnly />
                      </div>

                      <div>
                        <Label>Niche</Label>
                        <Input value={websiteData.niche} readOnly />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label>Country</Label>
                          <Input value={websiteData.country} readOnly />
                        </div>
                        <div>
                          <Label>Language</Label>
                          <Input value={websiteData.language} readOnly />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label>Domain Authority</Label>
                          <Input value={websiteData.domainAuthority} readOnly />
                        </div>
                        <div>
                          <Label>Spam Score</Label>
                          <Input value={`${websiteData.spamScore}%`} readOnly />
                        </div>
                      </div>

                      <div>
                        <Label>Price per Link</Label>
                        <Input value={`€${websiteData.pricePerLink}`} readOnly />
                      </div>

                      <div>
                        <Label>Description</Label>
                        <Textarea
                          placeholder="Add a description of your website..."
                          className="h-32"
                          defaultValue={websiteData.description}
                        />
                      </div>

                      <div className="flex justify-end">
                        <Button onClick={handleSave} disabled={loading}>
                          {loading ? "Saving..." : "Save Changes"}
                        </Button>
                      </div>
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </PageLayout>
  );
}
