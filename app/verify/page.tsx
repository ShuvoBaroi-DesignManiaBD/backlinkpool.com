"use client";

import type React from "react";
import { useState, Suspense, useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Footer } from "@/components/footer";
import Header from "@/components/header";
import { motion } from "framer-motion";
import supabaseClient from "@/lib/supabase/client";

function VerifyContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState(searchParams.get("email") || "");
  const [code, setCode] = useState("");
  const [supabase] = useState(() => supabaseClient());
  const typeParam = searchParams.get("type") as any || "recovery";
  
  // Use a ref to prevent double verification in React 18 strict mode
  const hasVerified = useRef(false);

  useEffect(() => {
    const token = searchParams.get("token") || searchParams.get("token_hash");
    const type = searchParams.get("type") || "recovery";

    if (token && type && !hasVerified.current) {
      hasVerified.current = true;
      
      const verify = async () => {
        setIsLoading(true);
        try {
          // If token starts with pkce_, it's a token_hash
          const isPkce = token.startsWith("pkce_");

          const verifyParams: any = {
            type: type as any,
          };

          if (isPkce) {
            verifyParams.token_hash = token;
          } else {
            verifyParams.token = token;
            verifyParams.email = email;
          }

          const { error } = await supabase.auth.verifyOtp(verifyParams);

          if (error) throw error;

          if (type === "recovery") {
            toast({
              title: "Link verified",
              description: "You can now reset your password.",
            });
            router.push("/reset-password");
          } else {
            toast({
              title: "Email verified",
              description: "Your email has been successfully verified.",
            });
            await supabase.auth.signOut();
            router.push("/login?verified=true");
          }
        } catch (error: any) {
          console.error("Verification error:", error);
          toast({
            title: "Verification failed",
            description: error.message || "Invalid verification link. Please try again.",
            variant: "destructive",
          });
        } finally {
          setIsLoading(false);
        }
      };

      verify();
    }
  }, [searchParams, supabase, router, toast, email]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !code) {
      toast({
        title: "Missing fields",
        description: "Please enter both email and verification code.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);

    try {
      const { data, error } = await supabase.auth.verifyOtp({
        email,
        token: code,
        type: typeParam,
      });

      if (error) throw error;

      if (typeParam === "recovery") {
        toast({
          title: "Code verified",
          description: "You can now reset your password.",
        });
        router.push("/reset-password");
      } else {
        toast({
          title: "Email verified",
          description: "Your email has been successfully verified.",
        });
        await supabase.auth.signOut();
        router.push("/login?verified=true");
      }
    } catch (error: any) {
      console.error("Verification error:", error);
      toast({
        title: "Verification failed",
        description: error.message || "Invalid code. Please try again.",
        variant: "destructive",
      });
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <div className="container flex flex-1 items-center justify-center py-32">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md"
        >
          <Card>
            <CardHeader className="space-y-1">
              <CardTitle className="text-2xl font-bold">
                {typeParam === "recovery" ? "Reset your password" : "Verify your email"}
              </CardTitle>
              <CardDescription>
                {typeParam === "recovery" 
                  ? "Enter the 6-digit code sent to your email to reset your password" 
                  : "Enter the verification code sent to your email"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    placeholder="name@example.com"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="code">Verification Code</Label>
                  <div className="flex justify-center py-2">
                    <InputOTP
                      maxLength={6}
                      value={code}
                      onChange={(value) => setCode(value)}
                    >
                      <InputOTPGroup>
                        <InputOTPSlot index={0} />
                        <InputOTPSlot index={1} />
                        <InputOTPSlot index={2} />
                        <InputOTPSlot index={3} />
                        <InputOTPSlot index={4} />
                        <InputOTPSlot index={5} />
                      </InputOTPGroup>
                    </InputOTP>
                  </div>
                </div>
                <Button type="submit" className="w-full" disabled={isLoading || code.length !== 6}>
                  {isLoading ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : null}
                  {isLoading ? "Verifying..." : "Verify Code"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </motion.div>
      </div>
      <Footer />
    </div>
  );
}

export default function VerifyPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <VerifyContent />
    </Suspense>
  );
}
