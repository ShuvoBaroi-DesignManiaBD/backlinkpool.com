"use client";

import { Bell, User, Globe, Plus, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useAuth } from "@/components/auth-provider";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState, useEffect } from "react";
import { mockWebsites } from "@/lib/mock-data";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function PublisherHeader() {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const websiteId = searchParams.get("websiteId");

  // Initialize with websiteId from URL or first website if none is selected
  const [selectedWebsiteId, setSelectedWebsiteId] = useState<string | null>(
    websiteId || (mockWebsites.length > 0 ? mockWebsites[0].id : null)
  );

  // Update selected website when URL param changes or set first website if none is selected
  useEffect(() => {
    if (websiteId) {
      setSelectedWebsiteId(websiteId);
    } else if (mockWebsites.length > 0 && !selectedWebsiteId) {
      // Auto-select first website and update URL if no website is selected
      const firstWebsiteId = mockWebsites[0].id;
      setSelectedWebsiteId(firstWebsiteId);

      // Update URL with the first website ID
      const params = new URLSearchParams(searchParams.toString());
      params.set("websiteId", firstWebsiteId);
      router.push(`${pathname}?${params.toString()}`);
    }
  }, [websiteId, pathname, searchParams, router, selectedWebsiteId]);

  // Handle website selection change
  const handleWebsiteChange = (value: string) => {
    setSelectedWebsiteId(value);
    // Create a new URL with the current pathname and updated websiteId parameter
    const params = new URLSearchParams(searchParams.toString());
    params.set("websiteId", value);
    router.push(`${pathname}?${params.toString()}`);
  };

  const publisherType = user?.publisher_type?.toLowerCase() || "freelancer";
  const canAddWebsite = publisherType !== "freelancer";
  const showWebsiteSelector = publisherType !== "freelancer";

  return (
    <header className="sticky top-0 z-40 flex h-16 items-center gap-4 border-b bg-white dark:bg-zinc-950 px-6 shadow-sm">
      <div className="flex-1 flex items-center gap-4">
        {showWebsiteSelector && (
          <div className="w-64">
            <Select
              value={selectedWebsiteId || ""}
              onValueChange={handleWebsiteChange}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select a website" />
              </SelectTrigger>
              <SelectContent>
                {mockWebsites.map((website) => (
                  <SelectItem key={website.id} value={website.id}>
                    <div className="flex items-center">
                      <Globe className="mr-2 h-4 w-4 text-muted-foreground" />
                      {website.name}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
        {canAddWebsite && (
          <Button asChild size="sm">
            <Link href="/publisher/websites/new">
              <Plus className="mr-1 h-4 w-4" /> Add Website
            </Link>
          </Button>
        )}
      </div>
      
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-5 w-5 text-muted-foreground" />
          <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-red-600" />
          <span className="sr-only">Notifications</span>
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="relative h-9 w-9 rounded-full">
              <Avatar className="h-9 w-9">
                <AvatarFallback className="bg-secondary text-secondary-foreground">
                  {user?.name?.[0]?.toUpperCase() || "P"}
                </AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>My Account</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href="/publisher/settings">Profile</Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/publisher/payments">Billing</Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => logout()} className="text-red-600 cursor-pointer">
              <LogOut className="mr-2 h-4 w-4" />
              Logout
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
