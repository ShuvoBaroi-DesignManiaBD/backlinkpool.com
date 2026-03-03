"use client";

import { useState } from "react";
import {
  PaymentElement,
  useStripe,
  useElements,
} from "@stripe/react-stripe-js";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";

export default function CheckoutForm({ amount, onSuccess, returnUrl }: { amount: number, onSuccess: () => void, returnUrl?: string }) {
  const stripe = useStripe();
  const elements = useElements();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setIsLoading(true);
    setMessage(null);

    const { error } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: returnUrl || `${window.location.origin}/client/wallet`,
      },
      redirect: "if_required",
    });

    if (error) {
      const errorMessage = error.message ?? "An unexpected error occurred.";
      setMessage(errorMessage);
      toast({
        title: "Payment Failed",
        description: errorMessage,
        variant: "destructive",
      });
      setIsLoading(false);
    } else {
      // Payment succeeded on the client side
      // The webhook will handle the balance update
      toast({
        title: "Payment Successful",
        description: `€${amount} payment processed. Updating balance...`,
      });
      // Delay calling onSuccess to allow webhook time to process (though polling is better)
      setTimeout(() => {
        setIsLoading(false);
        onSuccess();
      }, 2000);
    }
  };

  return (
    <form id="payment-form" onSubmit={handleSubmit}>
      {!isReady && (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      )}
      <div className={!isReady ? "hidden" : ""}>
        <PaymentElement 
          id="payment-element" 
          options={{ layout: "tabs" }} 
          onReady={() => setIsReady(true)}
        />
      </div>
      
      {message && (
        <div className="bg-destructive/15 text-destructive text-sm p-3 rounded-md mt-4">
          {message}
        </div>
      )}
      
      <Button
        disabled={isLoading || !stripe || !elements || !isReady}
        id="submit"
        className="w-full mt-4"
      >
        {isLoading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Processing...
          </>
        ) : (
          `Pay €${amount}`
        )}
      </Button>
    </form>
  );
}
