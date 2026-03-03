"use client";

import * as React from "react";
import { Check, ExternalLink, User, Star, FileText, Search, ArrowRight, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";

export interface Publisher {
  id: string;
  seller_name: string;
  profile_url: string | null;
  profile_id: string | null;
  package_features: any[] | null;
  pricing_tiers: any[] | null;
  star_rating: number | null;
  total_reviews: number | null;
  // Merged from profiles if needed, but primarily from publishers table
  full_name?: string; 
}

interface PublisherSelectorProps {
  publishers: Publisher[];
  onAssign: (publisherId: string) => Promise<void>;
  isAssigning: boolean;
  currentPublisherId?: string | null;
}

export function PublisherSelector({
  publishers,
  onAssign,
  isAssigning,
  currentPublisherId,
}: PublisherSelectorProps) {
  const [open, setOpen] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [selectedPublisher, setSelectedPublisher] = React.useState<Publisher | null>(null);
  const [viewDetailsPublisher, setViewDetailsPublisher] = React.useState<Publisher | null>(null);
  const [selectedTierIndex, setSelectedTierIndex] = React.useState<number>(0);

  // Initialize selected publisher if provided
  React.useEffect(() => {
    if (currentPublisherId) {
      const found = publishers.find((pub) => pub.id === currentPublisherId);
      if (found) setSelectedPublisher(found);
    }
  }, [currentPublisherId, publishers]);

  // Reset tier selection when details dialog opens
  React.useEffect(() => {
    if (viewDetailsPublisher) {
      setSelectedTierIndex(0);
    }
  }, [viewDetailsPublisher]);

  // Filter publishers based on search query
  const filteredPublishers = React.useMemo(() => {
    if (!searchQuery) return publishers;
    const lowerQuery = searchQuery.toLowerCase();
    return publishers.filter((pub) => 
      pub.seller_name.toLowerCase().includes(lowerQuery) || 
      pub.full_name?.toLowerCase().includes(lowerQuery)
    );
  }, [publishers, searchQuery]);

  const handleAssign = async (publisher: Publisher) => {
    await onAssign(publisher.id);
    setSelectedPublisher(publisher);
    setOpen(false);
  };

  const getLowestPrice = (tiers: any[] | null) => {
    if (!tiers || !Array.isArray(tiers) || tiers.length === 0) return null;
    const prices = tiers.map(t => Number(t.price)).filter(p => !isNaN(p));
    if (prices.length === 0) return null;
    return Math.min(...prices);
  };

  return (
    <div className="space-y-4">
      {/* Trigger Button / Current Selection Display */}
      {!selectedPublisher ? (
        <Button 
          variant="outline" 
          className="w-full justify-between"
          onClick={() => setOpen(true)}
        >
          <span className="text-muted-foreground">Select a publisher...</span>
          <Search className="ml-2 h-4 w-4 opacity-50" />
        </Button>
      ) : (
        <div className="rounded-lg border p-4 bg-background shadow-sm">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-4 flex-1 min-w-0">
              <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-lg shrink-0">
                {selectedPublisher.seller_name.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-bold text-sm truncate" title={selectedPublisher.seller_name}>
                    {selectedPublisher.seller_name}
                  </span>
                  <Badge variant="secondary" className="text-xs font-semibold px-2 py-0.5 gap-1 bg-yellow-100 text-yellow-800 border-yellow-200">
                    <Star className="h-3 w-3 fill-yellow-600 text-yellow-600" />
                    {selectedPublisher.star_rating || 0}
                  </Badge>
                </div>
                <div className="text-sm text-muted-foreground flex items-center gap-1">
                  <User className="h-3.5 w-3.5" />
                  {selectedPublisher.total_reviews || 0} reviews
                </div>
              </div>
            </div>
            <Button 
              variant="outline" 
              size="sm" 
              className="shrink-0 font-medium"
              onClick={() => setOpen(true)}
              disabled={isAssigning}
            >
              Change
            </Button>
          </div>
        </div>
      )}

      {/* Main Selection Dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-[800px] max-h-[85vh] flex flex-col p-0 gap-0">
          <DialogHeader className="px-6 py-4 border-b">
            <DialogTitle>Select Publisher</DialogTitle>
            <DialogDescription>
              Browse and select a publisher for this order.
            </DialogDescription>
            <div className="pt-4">
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by name..."
                  className="pl-9"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
          </DialogHeader>
          
          <div className="flex-1 overflow-auto">
            <Table>
              <TableHeader className="bg-muted/50 sticky top-0 z-10">
                <TableRow>
                  <TableHead className="w-[250px]">Publisher</TableHead>
                  <TableHead className="w-[120px]">Rating</TableHead>
                  <TableHead className="w-[120px]">Pricing</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredPublishers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="h-24 text-center">
                      No publishers found.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredPublishers.map((publisher) => {
                    const lowestPrice = getLowestPrice(publisher.pricing_tiers);
                    const isSelected = currentPublisherId === publisher.id;

                    return (
                      <TableRow key={publisher.id} className={isSelected ? "bg-muted/30" : ""}>
                        <TableCell>
                          <div className="flex flex-col">
                            <span className="font-medium">{publisher.seller_name}</span>
                            {publisher.full_name && (
                               <span className="text-xs text-muted-foreground">{publisher.full_name}</span>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1.5">
                            <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                            <span className="font-medium">{publisher.star_rating || 0}</span>
                            <span className="text-muted-foreground text-xs">({publisher.total_reviews || 0})</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          {lowestPrice !== null ? (
                            <span className="font-medium">From €{lowestPrice}</span>
                          ) : (
                            <span className="text-muted-foreground text-xs">Custom</span>
                          )}
                        </TableCell>
                        <TableCell className="text-right space-x-2">
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => setViewDetailsPublisher(publisher)}
                          >
                            Details
                          </Button>
                          <Button 
                            size="sm"
                            disabled={isAssigning || isSelected}
                            onClick={() => handleAssign(publisher)}
                          >
                            {isAssigning && isSelected ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : isSelected ? (
                              <>
                                <Check className="mr-1 h-3 w-3" />
                                Assigned
                              </>
                            ) : (
                              "Assign"
                            )}
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
          
          <DialogFooter className="px-6 py-4 border-t">
            <Button variant="outline" onClick={() => setOpen(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Publisher Details View Dialog (Nested or Separate) */}
      <Dialog open={!!viewDetailsPublisher} onOpenChange={(open) => !open && setViewDetailsPublisher(null)}>
        <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle>Publisher Details</DialogTitle>
            <DialogDescription>
              Review full publisher profile and offerings.
            </DialogDescription>
          </DialogHeader>
          
          {viewDetailsPublisher && (
            <ScrollArea className="flex-1 pr-4 -mr-4 overflow-auto">
              <div className="space-y-6 py-4">
                {/* Header Info */}
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <h3 className="text-xl font-bold flex items-center gap-2">
                      <User className="h-5 w-5 text-primary" />
                      {viewDetailsPublisher.seller_name}
                    </h3>
                    {viewDetailsPublisher.profile_url && (
                      <a 
                        href={viewDetailsPublisher.profile_url} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-sm text-muted-foreground hover:underline flex items-center gap-1"
                      >
                        Profile Link
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                  <div className="text-right">
                    <div className="flex items-center gap-1 justify-end font-bold text-lg">
                       <Star className="h-4 w-4 fill-current text-yellow-500" />
                       {viewDetailsPublisher.star_rating || 0}
                    </div>
                    <span className="text-xs text-muted-foreground">{viewDetailsPublisher.total_reviews || 0} reviews</span>
                  </div>
                </div>

                <Separator />

                {/* Pricing Tiers & Details */}
                {viewDetailsPublisher.pricing_tiers && Array.isArray(viewDetailsPublisher.pricing_tiers) && viewDetailsPublisher.pricing_tiers.length > 0 ? (
                   <div className="space-y-4">
                      <h4 className="text-sm font-semibold flex items-center gap-2">
                        <FileText className="h-4 w-4" />
                        Pricing Tiers
                      </h4>
                      
                      {/* Tiers Selection Grid */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                        {viewDetailsPublisher.pricing_tiers.map((tier: any, idx: number) => (
                          <div 
                            key={idx} 
                            className={cn(
                              "relative p-3 rounded-lg border text-sm cursor-pointer transition-all",
                              selectedTierIndex === idx 
                                ? "bg-primary/5 border-primary ring-1 ring-primary" 
                                : "bg-secondary/20 hover:bg-secondary/30 hover:border-primary/50"
                            )}
                            onClick={() => setSelectedTierIndex(idx)}
                          >
                            <div className="font-semibold">{tier.tier_name || `Tier ${idx + 1}`}</div>
                            <div className="text-lg font-bold text-primary mt-1">
                              {tier.price != null ? `${tier.price} ${tier.currency || '€'}` : 'N/A'}
                            </div>
                            {selectedTierIndex === idx && (
                              <div className="absolute top-3 right-3">
                                <Check className="h-4 w-4 text-primary" />
                              </div>
                            )}
                          </div>
                        ))}
                      </div>

                      {/* Selected Tier Details */}
                      {viewDetailsPublisher.pricing_tiers[selectedTierIndex] && (
                        <div className="bg-muted/30 rounded-lg p-4 border mt-2 animate-in fade-in-50">
                          <h5 className="font-semibold text-sm mb-3 flex items-center gap-2">
                            Package Details: <span className="text-primary">{viewDetailsPublisher.pricing_tiers[selectedTierIndex].tier_name}</span>
                          </h5>
                          
                          <div className="space-y-3 text-sm">
                            <div className="flex items-center justify-between border-b pb-2">
                              <span className="text-muted-foreground">Delivery Time</span>
                              <span className="font-medium">{viewDetailsPublisher.pricing_tiers[selectedTierIndex].delivery_time || "Not specified"}</span>
                            </div>
                            
                            {viewDetailsPublisher.pricing_tiers[selectedTierIndex].features && 
                             Array.isArray(viewDetailsPublisher.pricing_tiers[selectedTierIndex].features) && 
                             viewDetailsPublisher.pricing_tiers[selectedTierIndex].features.length > 0 && (
                              <div className="space-y-2 pt-1">
                                <span className="text-muted-foreground text-xs uppercase tracking-wider font-semibold">Includes</span>
                                <ul className="space-y-1.5">
                                  {viewDetailsPublisher.pricing_tiers[selectedTierIndex].features.map((feature: any, fIdx: number) => {
                                    const featureText = typeof feature === 'string' 
                                      ? feature 
                                      : (feature.value || feature.text || JSON.stringify(feature));
                                    
                                    return (
                                      <li key={fIdx} className="flex items-start gap-2">
                                        <Check className="h-3.5 w-3.5 text-green-600 mt-0.5 shrink-0" />
                                        <span>{featureText}</span>
                                      </li>
                                    );
                                  })}
                                </ul>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                   </div>
                ) : (
                  <div className="p-4 border border-dashed rounded-lg text-center text-sm text-muted-foreground">
                    No pricing tiers information available.
                  </div>
                )}

                 {/* Features */}
                 {viewDetailsPublisher.package_features && Array.isArray(viewDetailsPublisher.package_features) && viewDetailsPublisher.package_features.length > 0 && (
                   <div className="space-y-3">
                      <h4 className="text-sm font-semibold flex items-center gap-2">
                        <Check className="h-4 w-4" />
                        Features
                      </h4>
                      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
                       {viewDetailsPublisher.package_features.map((feature: any, idx: number) => {
                         const featureText = typeof feature === 'string' 
                           ? feature 
                           : (feature.value || feature.text || JSON.stringify(feature));
                         
                         return (
                           <li key={idx} className="flex items-start gap-2">
                             <div className="mt-1.5 h-1.5 w-1.5 rounded-full bg-primary shrink-0" />
                             <span>{featureText}</span>
                           </li>
                         );
                       })}
                      </ul>
                   </div>
                )}

              </div>
            </ScrollArea>
          )}

          <DialogFooter className="mt-4 pt-4 border-t gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setViewDetailsPublisher(null)}>Close</Button>
            {viewDetailsPublisher && (
              <Button 
                onClick={() => {
                  setViewDetailsPublisher(null);
                  handleAssign(viewDetailsPublisher);
                }}
                disabled={isAssigning || viewDetailsPublisher.id === currentPublisherId}
              >
                {viewDetailsPublisher.id === currentPublisherId ? "Assigned" : "Assign Publisher"}
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
