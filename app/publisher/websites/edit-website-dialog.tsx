"use client";

import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Loader2, RefreshCw } from "lucide-react";
import { updateWebsite, reanalyzeWebsite } from "@/app/actions/websites";

interface Website {
  id: string;
  url: string;
  name: string;
  niche: string;
  country: string;
  language: string;
  domainAuthority: number;
  spamScore: number;
  pricePerLink: number;
  ordersCompleted: number;
  status: "Active" | "Pending" | "Inactive" | string;
  description?: string;
  monthlyVisitors?: number;
  backlinks?: number;
}

interface EditWebsiteDialogProps {
  website: Website | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdated: (updatedWebsite: Website) => void;
}

export function EditWebsiteDialog({ website, isOpen, onClose, onUpdated }: EditWebsiteDialogProps) {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [isReanalyzing, setIsReanalyzing] = useState(false);
  const [formData, setFormData] = useState<Partial<Website>>({});

  useEffect(() => {
    if (website) {
      setFormData({
        name: website.name,
        url: website.url,
        niche: website.niche,
        country: website.country,
        language: website.language,
        pricePerLink: website.pricePerLink,
        description: website.description,
      });
    }
  }, [website]);

  const isPending = website?.status === "Pending";

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (isPending) return;
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === "pricePerLink" ? Number(value) : value,
    }));
  };

  const handleNicheChange = (value: string) => {
    if (isPending) return;
    setFormData((prev) => ({ ...prev, niche: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isPending) {
      toast({
        title: "Website Pending Review",
        description: "You cannot edit this website until it's approved by an admin.",
        variant: "destructive",
      });
      return;
    }

    if (!website) return;

    setIsLoading(true);
    const result = await updateWebsite(website.id, {
      name: formData.name,
      url: formData.url,
      niche: formData.niche,
      country: formData.country,
      language: formData.language,
      pricePerLink: formData.pricePerLink,
      description: formData.description,
    });

    setIsLoading(false);

    if (result.success) {
      toast({
        title: "Website Updated",
        description: "Your website information has been updated successfully.",
      });
      onUpdated({ ...website, ...formData } as Website);
      onClose();
    } else {
      toast({
        title: "Update Failed",
        description: result.error || "An error occurred while updating the website.",
        variant: "destructive",
      });
    }
  };

  const handleReanalyze = async () => {
    if (!website) return;
    setIsReanalyzing(true);
    
    toast({
      title: "Reanalyzing Website",
      description: "Fetching latest metrics...",
    });

    const result = await reanalyzeWebsite(website.id);
    
    setIsReanalyzing(false);

    if (result.success && result.data) {
      toast({
        title: "Analysis Complete",
        description: "Website metrics have been updated.",
      });
      onUpdated({
        ...website,
        domainAuthority: result.data.domainAuthority,
        spamScore: result.data.spamScore,
        backlinks: result.data.backlinksCount,
        monthlyVisitors: result.data.monthlyVisitors,
      });
    } else {
      toast({
        title: "Analysis Failed",
        description: result.error || "An error occurred while reanalyzing.",
        variant: "destructive",
      });
    }
  };

  if (!website) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Website</DialogTitle>
          <DialogDescription>
            {isPending
              ? "This website is pending admin approval and cannot be edited"
              : "Update your website information"}
          </DialogDescription>
        </DialogHeader>
        
        <form id="editWebsiteForm" className="space-y-6 py-4" onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Website/Section Name</Label>
              <Input
                id="name"
                name="name"
                value={formData.name || ""}
                onChange={handleChange}
                required
                disabled={isPending}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="url">Website URL</Label>
              <div className="flex gap-2">
                <Input
                  id="url"
                  name="url"
                  value={formData.url || ""}
                  onChange={handleChange}
                  required
                  disabled={isPending}
                  className="flex-1"
                />
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={handleReanalyze}
                  disabled={isReanalyzing}
                  title="Reanalyze website metrics"
                >
                  {isReanalyzing ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">Click the refresh icon to reanalyze SEO metrics.</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="niche">Niche</Label>
              <Select
                value={formData.niche}
                onValueChange={handleNicheChange}
                disabled={isPending}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a niche" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Technology">Technology</SelectItem>
                  <SelectItem value="Health">Health</SelectItem>
                  <SelectItem value="Finance">Finance</SelectItem>
                  <SelectItem value="Travel">Travel</SelectItem>
                  <SelectItem value="Food">Food</SelectItem>
                  <SelectItem value="Fashion">Fashion</SelectItem>
                  <SelectItem value="Sports">Sports</SelectItem>
                  <SelectItem value="Entertainment">Entertainment</SelectItem>
                  <SelectItem value="Education">Education</SelectItem>
                  <SelectItem value="Business">Business</SelectItem>
                  <SelectItem value="Lifestyle">Lifestyle</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="pricePerLink">Price per Link (€)</Label>
              <Input
                id="pricePerLink"
                name="pricePerLink"
                type="number"
                value={formData.pricePerLink || ""}
                onChange={handleChange}
                required
                disabled={isPending}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="country">Country</Label>
                <Input
                  id="country"
                  name="country"
                  value={formData.country || ""}
                  onChange={handleChange}
                  required
                  disabled={isPending}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="language">Language</Label>
                <Input
                  id="language"
                  name="language"
                  value={formData.language || ""}
                  onChange={handleChange}
                  required
                  disabled={isPending}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Website Description</Label>
              <Textarea
                id="description"
                name="description"
                rows={3}
                value={formData.description || ""}
                onChange={handleChange}
                required
                disabled={isPending}
              />
            </div>
          </div>
        </form>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="editWebsiteForm" disabled={isLoading || isPending}>
            {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Save Changes"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
