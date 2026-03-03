"use client";

import { useState } from "react";
import Link from "next/link";
import { 
  Loader2, 
  ShoppingCart, 
  Trash2, 
  ArrowRight, 
  ExternalLink,
  Info
} from "lucide-react";
import { toast } from "sonner";
import { useCart } from "../components/cart-provider";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { removeFromCart } from "@/app/actions/cart";

interface CartItem {
  id: string;
  cart_id: string;
  project_id: string;
  landing_page_id: string | null;
  domain: string;
  product_type: string;
  price: number;
  is_pro: boolean;
  created_at: string;
}

interface CartClientProps {
  initialItems: CartItem[];
}

export default function CartClient({ initialItems }: CartClientProps) {
  const { refreshCart } = useCart();
  const [items, setItems] = useState<CartItem[]>(initialItems);
  const [removing, setRemoving] = useState<string | null>(null);

  const handleRemove = async (id: string) => {
    try {
      setRemoving(id);
      
      const result = await removeFromCart(id);

      if (result.error) {
        throw new Error(result.error);
      }

      setItems((prev) => prev.filter((item) => item.id !== id));
      await refreshCart(); // Keep the header badge in sync
      toast.success("Item removed from cart");
    } catch (error) {
      console.error("Error removing item:", error);
      toast.error("Failed to remove item");
    } finally {
      setRemoving(null);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <ShoppingCart className="h-6 w-6" />
          Shopping Cart
          <Badge variant="secondary" className="ml-2">
            {items.length} items
          </Badge>
        </h1>
      </div>

      {items.length === 0 ? (
        <Card className="text-center py-12">
          <CardContent className="space-y-4">
            <div className="flex justify-center">
              <ShoppingCart className="h-12 w-12 text-muted-foreground/50" />
            </div>
            <h3 className="text-lg font-medium">Your cart is empty</h3>
            <p className="text-muted-foreground max-w-sm mx-auto">
              Browse our marketplace to find high-quality backlinks for your projects.
            </p>
            <Button asChild className="mt-4">
              <Link href="/client/projects">Browse Projects</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6">
          {items.map((item) => (
            <Card key={item.id} className="overflow-hidden transition-all hover:shadow-md">
              <CardContent className="p-0">
                <div className="flex flex-col md:flex-row">
                  <div className="flex-1 p-6 space-y-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="text-xl font-semibold flex items-center gap-2">
                          {item.domain}
                          <a
                            href={`https://${item.domain}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-muted-foreground hover:text-primary transition-colors"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </a>
                        </h3>
                        <div className="flex items-center gap-2 mt-2">
                          <Badge variant={item.is_pro ? "default" : "outline"}>
                            {item.product_type === "article-posting"
                              ? "Article Posting"
                              : "Link Insertion"}
                          </Badge>
                          {item.is_pro && (
                            <Badge variant="secondary" className="bg-green-100 text-green-800 hover:bg-green-200 border-green-200">
                              PRO
                            </Badge>
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold">
                          ${item.price.toFixed(2)}
                        </div>
                      </div>
                    </div>
                    
                    <div className="text-sm text-muted-foreground flex items-center gap-2">
                      <Info className="h-4 w-4" />
                      <span>
                        Added on {new Date(item.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                  
                  <div className="bg-muted/30 border-t md:border-t-0 md:border-l p-6 flex flex-col justify-center gap-3 min-w-[200px]">
                    <Button 
                      className="w-full" 
                      asChild
                    >
                      <Link 
                        href={`/client/orders/create?domain=${item.domain}&price=${item.price}&type=${item.product_type}&projectId=${item.project_id}`}
                      >
                        Proceed to Buy <ArrowRight className="ml-2 h-4 w-4" />
                      </Link>
                    </Button>
                    <Button
                      variant="outline"
                      className="w-full text-destructive hover:text-destructive border-destructive/20 hover:bg-destructive/10"
                      onClick={() => handleRemove(item.id)}
                      disabled={removing === item.id}
                    >
                      {removing === item.id ? (
                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      ) : (
                        <Trash2 className="h-4 w-4 mr-2" />
                      )}
                      Remove
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
