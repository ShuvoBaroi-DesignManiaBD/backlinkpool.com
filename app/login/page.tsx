/**
 * Login Page Component
 *
 * This is the login page that provides:
 * - User authentication form
 * - Password visibility toggle
 * - Demo account information
 * - Error handling and toast notifications
 * - Navigation to registration and password recovery
 *
 * The page uses Framer Motion for smooth animations and transitions.
 *
 * @file app/login/page.tsx
 * @author Backlink Market
 */

"use client";

import type React from "react";

import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/components/auth-provider";
import MainNav from "@/components/main-nav";
import { Footer } from "@/components/footer";
import Header from "@/components/header";
import { motion } from "framer-motion";

/**
 * Login Page Component
 *
 * Provides the login interface with form handling and authentication
 * @returns {JSX.Element} Login page component
 */
export default function LoginPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <LoginContent />
    </Suspense>
  );
}

function LoginContent() {
  // Initialize hooks and state
  const { toast } = useToast();
  const { login } = useAuth();
  const searchParams = useSearchParams();
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  useEffect(() => {
    if (searchParams.get("verified") === "true") {
      // Clear the query param to avoid showing the toast again on refresh (optional but good UX)
      // For now just show toast
      setTimeout(() => {
        toast({
          title: "Email verified",
          description:
            "Your email has been verified successfully. Please login.",
        });
      }, 500);
    }
  }, [searchParams, toast]);

  /**
   * Handles form input changes
   * @param {React.ChangeEvent<HTMLInputElement>} e - Input change event
   */
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  /**
   * Handles form submission
   * - Prevents default form behavior
   * - Sets loading state
   * - Attempts login
   * - Shows success/error toast
   * @param {React.FormEvent} e - Form submission event
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      await login(formData.email, formData.password);

      setIsSuccess(true);
      toast({
        title: "Login successful",
        description: "You have been logged in successfully.",
      });

      // Redirect is handled in the auth provider
    } catch (error: any) {
      console.error("Login error:", error);
      let errorMessage = "Invalid email or password. Please try again.";

      if (error?.message?.includes("Email not confirmed")) {
        errorMessage =
          "Email not confirmed. Please check your inbox and verify your email address.";
      } else if (error?.message?.includes("Invalid login credentials")) {
        errorMessage = "Invalid email or password. Please try again.";
      } else if (error?.message) {
        errorMessage = error.message;
      }

      toast({
        title: "Login failed",
        description: errorMessage,
        variant: "destructive",
      });
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Header />

      {/* Login Form Container */}
      <div className="container flex flex-1 items-center justify-center py-32">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md"
        >
          <Card>
            <CardHeader className="space-y-1">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
              >
                <CardTitle className="text-2xl font-bold">
                  Login to your account
                </CardTitle>
                <CardDescription>
                  Enter your email and password to login
                </CardDescription>
              </motion.div>
            </CardHeader>
            <CardContent>
              {/* Demo Account Information */}
              {/* <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.3 }}
                className="mb-4 p-4 bg-muted rounded-md text-sm"
              >
                <p className="font-medium mb-1">Demo Accounts:</p>
                <ul className="space-y-1">
                  <li>
                    <strong>Publisher:</strong> publisher@example.com / password
                  </li>
                  <li>
                    <strong>Client:</strong> client@example.com / password
                  </li>
                  <li>
                    <strong>Writer:</strong> writer@example.com / password
                  </li>
                  {/* <li>
                    <strong>Client:</strong> client@example.com / password
                  </li> */}
                  {/* <li>
                    <strong>Writer:</strong> writer@example.com / password
                  </li>
                  <li>
                    <strong>Admin:</strong> admin@example.com / password
                  </li>
                </ul>
              </motion.div> */}

              {/* Login Form */}
              {isSuccess ? (
                <div className="flex flex-col items-center justify-center py-8 space-y-4">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  <p className="text-muted-foreground">Redirecting to your dashboard...</p>
                </div>
              ) : (
                <motion.form
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.4 }}
                  onSubmit={handleSubmit}
                  className="space-y-4"
                >
                  {/* Email Input */}
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="name@example.com"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                </div>

                {/* Password Input */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="password">Password</Label>
                    <Link
                      href="/forget-password"
                      className="text-sm text-primary underline-offset-4 hover:underline"
                    >
                      Forgot password?
                    </Link>
                  </div>
                  <div className="relative">
                    <Input
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="••••••••"
                      value={formData.password}
                      onChange={handleChange}
                      required
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4 text-muted-foreground" />
                      ) : (
                        <Eye className="h-4 w-4 text-muted-foreground" />
                      )}
                      <span className="sr-only">
                        {showPassword ? "Hide password" : "Show password"}
                      </span>
                    </Button>
                  </div>
                </div>

                {/* Submit Button */}
                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : null}
                  {isLoading ? "Logging in..." : "Login"}
                </Button>
              </motion.form>
              )}

              {/* Registration Link */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.5 }}
                className="mt-4 text-center text-sm"
              >
                Don&apos;t have an account?{" "}
                <Link
                  href="/register"
                  className="text-primary underline-offset-4 hover:underline"
                >
                  Register
                </Link>
              </motion.div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      <Footer />
    </div>
  );
}
