import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2 } from "lucide-react";

export function EditWebsiteDialog({ website, open, onOpenChange }: { website: any, open: boolean, onOpenChange: (o: boolean) => void }) {
  const { toast } = useToast();
  
  const [isLoading, setIsLoading] = useState(false);
  console.log("website==>", website);
  const [formData, setFormData] = useState({
    name: website?.name || "",
    url: website?.url || "",
    niche: website?.niche || "",
    price_per_link: website?.price_per_link || 0,
    country: website?.country || "",
    language: website?.language || "",
    description: website?.description || "",
    status: website?.status || "Active",
    domain_authority: website?.domain_authority || 0,
    spam_score: website?.spam_score || 0,
    pricing_tiers: website?.packages || []
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === "price_per_link" || name === "domain_authority" || name === "spam_score" ? Number(value) : value
    }));
  };

  const handleStatusChange = (value: string) => {
    setFormData(prev => ({ ...prev, status: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    // Simulate API update
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    toast({
      title: "Website Updated",
      description: "The website information has been updated successfully."
    });
    
    setIsLoading(false);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Website</DialogTitle>
          <DialogDescription>
            Update website information and packages.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6 mt-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Website Name</Label>
              <Input id="name" name="name" value={formData.name} onChange={handleChange} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="url">Website URL</Label>
              <Input id="url" name="url" value={formData.url} onChange={handleChange} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="niche">Niche</Label>
              <Input id="niche" name="niche" value={formData.niche} onChange={handleChange} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="price_per_link">Price per Link</Label>
              <Input id="price_per_link" name="price_per_link" type="number" value={formData.price_per_link} onChange={handleChange} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="country">Country</Label>
              <Input id="country" name="country" value={formData.country} onChange={handleChange} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="language">Language</Label>
              <Input id="language" name="language" value={formData.language} onChange={handleChange} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="domain_authority">Domain Authority</Label>
              <Input id="domain_authority" name="domain_authority" type="number" value={formData.domain_authority} onChange={handleChange} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="spam_score">Spam Score</Label>
              <Input id="spam_score" name="spam_score" type="number" value={formData.spam_score} onChange={handleChange} required />
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={formData.status} onValueChange={handleStatusChange}>
                <SelectTrigger>
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Active">Active</SelectItem>
                  <SelectItem value="Pending">Pending</SelectItem>
                  <SelectItem value="Inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" name="description" rows={3} value={formData.description} onChange={handleChange} />
          </div>
          
          <div className="space-y-2">
            <Label>Packages (Pricing Tiers)</Label>
            <div className="border rounded-md p-4 bg-muted/20">
              {formData.pricing_tiers && formData.pricing_tiers.length > 0 ? (
                <div className="space-y-4">
                  {formData.pricing_tiers.map((tier: any, i: number) => (
                    <div key={i} className="flex flex-col gap-2 p-3 border rounded-md bg-background">
                      <div className="flex justify-between font-medium">
                        <span>{tier.tier_name}</span>
                        <span>{tier.price} {tier.currency}</span>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        Delivery: {tier.delivery_time}
                      </div>
                      <ul className="text-xs list-disc pl-4 mt-1 text-muted-foreground">
                        {tier.features?.map((f: any, idx: number) => (
                          <li key={idx}>{f.value}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No packages available.</p>
              )}
            </div>
          </div>
          
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Save Changes
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}