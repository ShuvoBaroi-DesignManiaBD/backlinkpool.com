/**
 * Registration Page Component
 *
 * This is the registration page that provides:
 * - Multi-step registration form
 * - Role-based form fields (Publisher, Client, Writer)
 * - Password visibility toggle
 * - Form validation
 * - Error handling and toast notifications
 *
 * The page uses Framer Motion for smooth animations and transitions between steps.
 *
 * @file app/register/page.tsx
 * @author Backlink Market
 */

"use client";

import type React from "react";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Loader2, Check, ChevronsUpDown } from "lucide-react";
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
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { COUNTRIES } from "@/lib/countries";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/components/auth-provider";
import MainNav from "@/components/main-nav";
import { Footer } from "@/components/footer";
import Header from "@/components/header";
import { motion, AnimatePresence } from "framer-motion";

/**
 * Registration Page Component
 *
 * Provides a multi-step registration form with role-based fields
 * @returns {JSX.Element} Registration page component
 */
export default function RegisterPage() {
  // Initialize hooks and state
  const router = useRouter();
  const { toast } = useToast();
  const { register } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [countryOpen, setCountryOpen] = useState(false);
  const [step, setStep] = useState(1);
  const [isSuccess, setIsSuccess] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "client",
    // Publisher specific fields
    publisherType: "Freelancer",
    website: "",
    niche: "",
    country: "",
    language: "",
    // Client specific fields
    company: "",
    // Writer specific fields
    specialties: "",
    experience: "",
  });

  /**
   * Handles form input changes
   * @param {React.ChangeEvent<HTMLInputElement>} e - Input change event
   */
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  /**
   * Handles role selection changes
   * @param {string} value - Selected role value
   */
  const handleRoleChange = (value: string) => {
    setFormData((prev) => ({ ...prev, role: value }));
  };

  /**
   * Handles moving to the next step
   * - Validates required fields
   * - Shows error toast if validation fails
   * - Moves to role-specific step if validation passes
   */
  const handleNextStep = () => {
    // Validate first step
    if (
      !formData.name ||
      !formData.email ||
      !formData.password ||
      !formData.role
    ) {
      toast({
        title: "Missing information",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    // Move to role-specific step
    setStep(2);
  };

  /**
   * Handles form submission
   * - Prevents default form behavior
   * - Sets loading state
   * - Validates role-specific fields
   * - Attempts registration
   * - Shows success/error toast
   * @param {React.FormEvent} e - Form submission event
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // Validate based on role
      if (
        formData.role === "publisher" &&
        formData.publisherType !== "Freelancer" &&
        (!formData.website || !formData.niche)
      ) {
        throw new Error("Please fill in all required publisher fields");
      } else if (formData.role === "client" && !formData.company) {
        throw new Error("Please fill in all required client fields");
      } else if (
        formData.role === "writer" &&
        (!formData.specialties || !formData.experience)
      ) {
        throw new Error("Please fill in all required writer fields");
      }

      // Process registration
      await register(formData);

      setIsSuccess(true);
      toast({
        title: "Registration successful",
        description:
          "Your account has been created. Please check your email for the verification code.",
      });

      // If we are here, it means no error was thrown.
      // If auto-login happened, redirect happened in register().
      // If email confirmation is required, register() will redirect to /verify-email.
    } catch (error: any) {
      console.error("Registration error:", error);
      let errorMessage = "Please check your information and try again.";

      if (error?.message?.includes("User already registered")) {
        errorMessage =
          "An account with this email already exists. Please login instead.";
      } else if (error instanceof Error) {
        errorMessage = error.message;
      }

      toast({
        title: "Registration failed",
        description: errorMessage,
        variant: "destructive",
      });
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Header />

      {/* Registration Form Container */}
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
                  Create an account
                </CardTitle>
                <CardDescription>
                  {step === 1
                    ? "Enter your information to create an account"
                    : `Complete your ${formData.role} profile`}
                </CardDescription>
              </motion.div>
            </CardHeader>
            <CardContent>
              {isSuccess ? (
                <div className="flex flex-col items-center justify-center py-8 space-y-4">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  <p className="text-muted-foreground text-center">Registration successful. Please wait...</p>
                </div>
              ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <AnimatePresence mode="wait">
                  {step === 1 ? (
                    <motion.div
                      key="step1"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      transition={{ duration: 0.3 }}
                    >
                      {/* Step 1: Basic Information */}
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="name">Full Name</Label>
                          <Input
                            id="name"
                            name="name"
                            placeholder="John Doe"
                            value={formData.name}
                            onChange={handleChange}
                            required
                          />
                        </div>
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
                        <div className="space-y-2">
                          <Label htmlFor="password">Password</Label>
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
                                {showPassword
                                  ? "Hide password"
                                  : "Show password"}
                              </span>
                            </Button>
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label>Role</Label>
                          <RadioGroup
                            value={formData.role}
                            onValueChange={handleRoleChange}
                            className="grid grid-cols-3 gap-4"
                          >
                            <div>
                              <RadioGroupItem
                                value="publisher"
                                id="publisher"
                                className="peer sr-only"
                              />
                              <Label
                                htmlFor="publisher"
                                className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary"
                              >
                                <svg
                                  xmlns="http://www.w3.org/2000/svg"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="2"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  className="h-6 w-6 mb-2"
                                >
                                  <path d="M12 2H2v10l9.29 9.29c.94.94 2.48.94 3.42 0l6.58-6.58c.94-.94.94-2.48 0-3.42L12 2Z" />
                                  <path d="M7 7h.01" />
                                </svg>
                                Publisher
                              </Label>
                            </div>
                            <div>
                              <RadioGroupItem
                                value="client"
                                id="client"
                                className="peer sr-only"
                              />
                              <Label
                                htmlFor="client"
                                className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary"
                              >
                                <svg
                                  xmlns="http://www.w3.org/2000/svg"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="2"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  className="h-6 w-6 mb-2"
                                >
                                  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                                  <circle cx="9" cy="7" r="4" />
                                  <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                                  <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                                </svg>
                                Client
                              </Label>
                            </div>
                            <div>
                              <RadioGroupItem
                                value="writer"
                                id="writer"
                                className="peer sr-only"
                              />
                              <Label
                                htmlFor="writer"
                                className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary"
                              >
                                <svg
                                  xmlns="http://www.w3.org/2000/svg"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="2"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  className="h-6 w-6 mb-2"
                                >
                                  <path d="M12 20h9" />
                                  <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                                </svg>
                                Writer
                              </Label>
                            </div>
                          </RadioGroup>
                        </div>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="step2"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      transition={{ duration: 0.3 }}
                    >
                      {/* Step 2: Role-Specific Information */}
                      <div className="space-y-4">
                        {formData.role === "publisher" && (
                          <>
                            <div className="space-y-2">
                              <Label htmlFor="publisherType">You are a</Label>
                              <Select
                                value={formData.publisherType}
                                onValueChange={(value) =>
                                  setFormData((prev) => ({
                                    ...prev,
                                    publisherType: value,
                                  }))
                                }
                              >
                                <SelectTrigger id="publisherType">
                                  <SelectValue placeholder="Select type" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="Freelancer">
                                    Freelancer
                                  </SelectItem>
                                  <SelectItem value="Agency">Agency</SelectItem>
                                  <SelectItem value="Company">
                                    Company
                                  </SelectItem>
                                </SelectContent>
                              </Select>
                            </div>

                            {formData.publisherType === "Company" && (
                              <>
                                <div className="space-y-2">
                                  <Label htmlFor="website">Website URL</Label>
                                  <Input
                                    id="website"
                                    name="website"
                                    type="url"
                                    placeholder="https://example.com"
                                    value={formData.website}
                                    onChange={handleChange}
                                    required
                                  />
                                </div>
                                <div className="space-y-2">
                                  <Label htmlFor="niche">Website Niche</Label>
                                  <Input
                                    id="niche"
                                    name="niche"
                                    placeholder="Technology, Health, etc."
                                    value={formData.niche}
                                    onChange={handleChange}
                                    required
                                  />
                                </div>
                              </>
                            )}

                            {formData.publisherType === "Agency" && (
                              <>
                                <div className="space-y-2">
                                  <Label htmlFor="website">
                                    Primary domain
                                  </Label>
                                  <Input
                                    id="website"
                                    name="website"
                                    type="url"
                                    placeholder="https://example.com"
                                    value={formData.website}
                                    onChange={handleChange}
                                    required
                                  />
                                </div>
                                <div className="space-y-2">
                                  <Label htmlFor="niche">Niche</Label>
                                  <Input
                                    id="niche"
                                    name="niche"
                                    placeholder="Technology, Health, etc."
                                    value={formData.niche}
                                    onChange={handleChange}
                                    required
                                  />
                                </div>
                              </>
                            )}

                            <div className="space-y-2 flex flex-col">
                              <Label htmlFor="country">Country</Label>
                              <Popover
                                open={countryOpen}
                                onOpenChange={setCountryOpen}
                              >
                                <PopoverTrigger asChild>
                                  <Button
                                    variant="outline"
                                    role="combobox"
                                    aria-expanded={countryOpen}
                                    className={cn(
                                      "w-full justify-between",
                                      !formData.country &&
                                        "text-muted-foreground",
                                    )}
                                  >
                                    {formData.country
                                      ? COUNTRIES.find(
                                          (country) =>
                                            country === formData.country,
                                        )
                                      : "Select country"}
                                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                  </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
                                  <Command>
                                    <CommandInput placeholder="Search country..." />
                                    <CommandList>
                                      <CommandEmpty>
                                        No country found.
                                      </CommandEmpty>
                                      <CommandGroup>
                                        {COUNTRIES.map((country) => (
                                          <CommandItem
                                            key={country}
                                            value={country}
                                            onSelect={(currentValue) => {
                                              setFormData((prev) => ({
                                                ...prev,
                                                country: country,
                                              }));
                                              setCountryOpen(false);
                                            }}
                                          >
                                            <Check
                                              className={cn(
                                                "mr-2 h-4 w-4",
                                                formData.country === country
                                                  ? "opacity-100"
                                                  : "opacity-0",
                                              )}
                                            />
                                            {country}
                                          </CommandItem>
                                        ))}
                                      </CommandGroup>
                                    </CommandList>
                                  </Command>
                                </PopoverContent>
                              </Popover>
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="language">Primary Language</Label>
                              <Input
                                id="language"
                                name="language"
                                placeholder="English"
                                value={formData.language}
                                onChange={handleChange}
                              />
                            </div>
                          </>
                        )}

                        {formData.role === "client" && (
                          <div className="space-y-2">
                            <Label htmlFor="company">Company Name</Label>
                            <Input
                              id="company"
                              name="company"
                              placeholder="Your Company"
                              value={formData.company}
                              onChange={handleChange}
                              required
                            />
                          </div>
                        )}

                        {formData.role === "writer" && (
                          <>
                            <div className="space-y-2">
                              <Label htmlFor="specialties">
                                Writing Specialties
                              </Label>
                              <Input
                                id="specialties"
                                name="specialties"
                                placeholder="Technology, Health, Finance, etc."
                                value={formData.specialties}
                                onChange={handleChange}
                                required
                              />
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="experience">
                                Years of Experience
                              </Label>
                              <Input
                                id="experience"
                                name="experience"
                                type="number"
                                placeholder="3"
                                value={formData.experience}
                                onChange={handleChange}
                                required
                              />
                            </div>
                          </>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Navigation Buttons */}
                <div className="flex gap-4">
                  {step === 1 ? (
                    <Button
                      type="button"
                      className="w-full"
                      onClick={handleNextStep}
                    >
                      Next
                    </Button>
                  ) : (
                    <>
                      <Button
                        type="button"
                        variant="outline"
                        className="w-full"
                        onClick={() => setStep(1)}
                      >
                        Back
                      </Button>
                      <Button
                        type="submit"
                        className="w-full"
                        disabled={isLoading}
                      >
                        {isLoading ? (
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        ) : null}
                        {isLoading ? "Creating account..." : "Create account"}
                      </Button>
                    </>
                  )}
                </div>
              </form>
              )}

              {/* Login Link */}
              <div className="mt-4 text-center text-sm">
                Already have an account?{" "}
                <Link
                  href="/login"
                  className="text-primary underline-offset-4 hover:underline"
                >
                  Login
                </Link>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      <Footer />
    </div>
  );
}
