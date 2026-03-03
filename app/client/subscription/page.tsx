"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/auth-provider";
import { updateSubscription } from "@/app/actions/subscription";
import { motion } from "framer-motion";
import { Check, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { loadStripe } from "@stripe/stripe-js";
import { Elements } from "@stripe/react-stripe-js";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import CheckoutForm from "../wallet/components/checkout-form";

const publishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
const stripePromise = publishableKey ? loadStripe(publishableKey) : null;

const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5 },
};

const staggerContainer = {
  animate: {
    transition: {
      staggerChildren: 0.2,
    },
  },
};

export default function SubscriptionPage() {
  const { user, supabase, refreshUser } = useAuth();
  const { toast } = useToast();
  const router = useRouter();
  const [currentPlan, setCurrentPlan] = useState<string>("starter");
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState<string | null>(null);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [amountToPay, setAmountToPay] = useState<number>(0);
  const [pendingPlan, setPendingPlan] = useState<string | null>(null);

  const fetchPlan = async () => {
    if (!user) return;
    
    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();
        
      if (error) throw error;
      
      setCurrentPlan(data.subscription_plan || "starter");
    } catch (error) {
      console.error("Error fetching subscription:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlan();
  }, [user, supabase]);

  const handleUpgrade = async (plan: string, price: number) => {
    setProcessing(plan);
    setPendingPlan(plan);
    setAmountToPay(price);

    if (price === 0) {
      try {
        const result = await updateSubscription(plan);
        
        if (result.error) {
          toast({
            title: "Error",
            description: result.error,
            variant: "destructive",
          });
        } else {
          setCurrentPlan(plan); // Optimistic UI update
          await refreshUser();  // Update global context
          router.refresh();     // Refresh server components
          
          toast({
            title: "Success",
            description: `Successfully switched to ${plan.charAt(0).toUpperCase() + plan.slice(1)} plan.`,
          });
        }
      } catch (error) {
        toast({
          title: "Error",
          description: "Something went wrong. Please try again.",
          variant: "destructive",
        });
      } finally {
        setProcessing(null);
        setPendingPlan(null);
      }
    } else {
      try {
        const response = await fetch("/api/create-subscription-intent", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ plan }),
        });
        
        const data = await response.json();
        
        if (data.error) {
          throw new Error(data.error);
        }
        
        setClientSecret(data.clientSecret);
        setIsPaymentModalOpen(true);
      } catch (error: any) {
        toast({
          title: "Error",
          description: error.message || "Failed to initiate payment",
          variant: "destructive",
        });
        setProcessing(null);
        setPendingPlan(null);
      }
    }
  };

  const handlePaymentSuccess = async () => {
    setIsPaymentModalOpen(false);
    setClientSecret(null);
    await updateSubscription(pendingPlan || "starter");
    
    // Update local state immediately
    if (pendingPlan) {
      setCurrentPlan(pendingPlan);
    }
    
    // Refresh user data globally and refresh server components
    await refreshUser();
    router.refresh();
    
    if (pendingPlan) {
      toast({
        title: "Subscription Updated",
        description: `Your subscription has been upgraded to ${pendingPlan}.`,
      });
    }
    setProcessing(null);
    setPendingPlan(null);
    // Optionally refresh user session here if needed
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[50vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const plans = [
    {
      id: "starter",
      name: "Starter",
      price: "0",
      description: "Perfect for individuals and small businesses just starting with SEO",
      features: [
        "Up to 3 projects",
        "DA up to 50",
        "Premium content creation",
        "Email support",
      ],
    },
    {
      id: "professional",
      name: "Professional",
      price: "299",
      description: "Ideal for growing businesses and established SEO agencies",
      features: [
        "AI planning tool",
        "AI analytics",
        "Up to 10 projects",
        "Up to 15 landing pages per project",
        "DA up to 80",
        "Premium content creation",
        "Email support",
      ],
      popular: true,
    },
    {
      id: "enterprise",
      name: "Enterprise",
      price: "999",
      description: "For large agencies and businesses with extensive SEO needs",
      features: [
        "AI planning tool",
        "AI analytics",
        "Unlimited projects",
        "Unlimited landing pages",
        "No limits for DA",
        "Premium content creation",
        "Advanced SEO reporting",
        "White label reporting",
        "API access",
      ],
    },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">Subscription Plan</h1>
        <p className="text-muted-foreground">
          Manage your subscription and billing details
        </p>
      </div>

      <motion.div
        className="grid gap-8 md:grid-cols-3"
        variants={staggerContainer}
        initial="initial"
        animate="animate"
      >
        {plans.map((plan) => {
          const isCurrent = currentPlan === plan.id;
          const isProcessing = processing === plan.id;
          
          return (
            <motion.div key={plan.id} variants={fadeInUp} className="flex h-full">
              <Card 
                className={`flex flex-col w-full relative ${
                  isCurrent 
                    ? "border-primary shadow-lg ring-1 ring-primary" 
                    : plan.popular 
                      ? "border-primary/50 shadow-md" 
                      : "shadow-sm hover:shadow-md transition-shadow"
                }`}
              >
                {plan.popular && !isCurrent && (
                  <div className="absolute top-0 right-0 -mt-2 -mr-2">
                    <Badge className="bg-primary text-primary-foreground">
                      Most Popular
                    </Badge>
                  </div>
                )}
                {isCurrent && (
                  <div className="absolute top-0 right-0 -mt-2 -mr-2">
                    <Badge variant="secondary" className="bg-green-100 text-green-800 hover:bg-green-100">
                      Current Plan
                    </Badge>
                  </div>
                )}
                
                <CardHeader>
                  <CardTitle className="text-xl">{plan.name}</CardTitle>
                  <div className="mt-4 flex items-baseline text-4xl font-extrabold">
                    €{plan.price}
                    <span className="ml-1 text-xl font-medium text-muted-foreground">
                      /month
                    </span>
                  </div>
                  <CardDescription className="mt-2 min-h-[40px]">
                    {plan.description}
                  </CardDescription>
                </CardHeader>
                
                <CardContent className="flex-1">
                  <ul className="space-y-3">
                    {plan.features.map((feature, i) => (
                      <li key={i} className="flex items-start">
                        <Check className="mr-2 h-5 w-5 text-primary shrink-0" />
                        <span className="text-sm">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
                
                <CardFooter>
                  <Button
                    className="w-full"
                    variant={isCurrent ? "outline" : "default"}
                    disabled={isCurrent || !!processing}
                    onClick={() => handleUpgrade(plan.id, parseInt(plan.price))}
                  >
                    {isProcessing ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Processing...
                      </>
                    ) : isCurrent ? (
                      "Current Plan"
                    ) : (
                      plan.id === "starter" ? "Downgrade to Starter" : `Upgrade to ${plan.name}`
                    )}
                  </Button>
                </CardFooter>
              </Card>
            </motion.div>
          );
        })}
      </motion.div>

      <Dialog open={isPaymentModalOpen} onOpenChange={(open) => {
        if (!open) {
          setIsPaymentModalOpen(false);
          setProcessing(null);
          setPendingPlan(null);
        }
      }}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Upgrade to {pendingPlan ? pendingPlan.charAt(0).toUpperCase() + pendingPlan.slice(1) : ''}</DialogTitle>
          </DialogHeader>
          {clientSecret && stripePromise && (
            <Elements
              stripe={stripePromise}
              options={{
                clientSecret,
                appearance: { theme: "stripe" },
              }}
            >
              <CheckoutForm
                amount={amountToPay}
                onSuccess={handlePaymentSuccess}
                returnUrl={typeof window !== 'undefined' ? `${window.location.origin}/client/subscription` : undefined}
              />
            </Elements>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
