"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { 
  Loader2, 
  ShoppingCart, 
  Trash2, 
  ArrowRight, 
  Globe, 
  Info,
  ExternalLink 
} from "lucide-react";
import { toast } from "sonner";
import { useCart } from "../components/cart-provider";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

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

export default function CartPage() {
  const { refreshCart } = useCart();
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [removing, setRemoving] = useState<string | null>(null);

  const fetchItems = async () => {
    try {
      const response = await fetch("/api/cart/items");
      if (response.ok) {
        const data = await response.json();
        setItems(data.items || []);
      }
    } catch (error) {
      console.error("Error fetching cart items:", error);
      toast.error("Failed to load cart items");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const handleRemove = async (id: string) => {
    try {
      setRemoving(id);
      const response = await fetch(`/api/cart/items/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) throw new Error("Failed to remove item");

      setItems((prev) => prev.filter((item) => item.id !== id));
      await refreshCart();
      toast.success("Item removed from cart");
    } catch (error) {
      console.error("Error removing item:", error);
      toast.error("Failed to remove item");
    } finally {
      setRemoving(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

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
