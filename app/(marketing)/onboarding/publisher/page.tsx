import Link from "next/link";
import { ArrowRight, CheckCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  Stepper,
  StepperContent,
  StepperDescription,
  StepperFooter,
  StepperHeader,
  StepperStep,
  StepperTitle,
} from "@/components/ui/stepper";

export default function PublisherOnboarding() {
  return (
    <div className="container max-w-5xl py-10">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold tracking-tight">
          Publisher Onboarding
        </h1>
        <p className="mt-2 text-muted-foreground">
          Complete these steps to start monetizing your website with quality
          backlinks
        </p>
      </div>

      <Stepper className="mx-auto max-w-3xl">
        <StepperHeader>
          <StepperStep step={1} active>
            <StepperTitle>Website Information</StepperTitle>
            <StepperDescription>Add your website details</StepperDescription>
          </StepperStep>
          <StepperStep step={2}>
            <StepperTitle>Traffic & Metrics</StepperTitle>
            <StepperDescription>Share your site metrics</StepperDescription>
          </StepperStep>
          <StepperStep step={3}>
            <StepperTitle>Content Guidelines</StepperTitle>
            <StepperDescription>Set your content rules</StepperDescription>
          </StepperStep>
          <StepperStep step={4}>
            <StepperTitle>Payment Setup</StepperTitle>
            <StepperDescription>Configure payment details</StepperDescription>
          </StepperStep>
        </StepperHeader>

        <StepperContent className="mt-8">
          <Card>
            <CardHeader>
              <CardTitle>Website Information</CardTitle>
              <CardDescription>
                Tell us about your website so we can match you with the right
                clients
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label htmlFor="website-url" className="text-sm font-medium">
                  Website URL
                </label>
                <input
                  id="website-url"
                  type="url"
                  placeholder="https://example.com"
                  className="w-full rounded-md border border-input bg-background px-3 py-2"
                />
              </div>
              <div className="space-y-2">
                <label
                  htmlFor="website-category"
                  className="text-sm font-medium"
                >
                  Website Category
                </label>
                <select
                  id="website-category"
                  className="w-full rounded-md border border-input bg-background px-3 py-2"
                >
                  <option value="">Select a category</option>
                  <option value="technology">Technology</option>
                  <option value="health">Health & Wellness</option>
                  <option value="finance">Finance</option>
                  <option value="travel">Travel</option>
                  <option value="lifestyle">Lifestyle</option>
                  <option value="business">Business</option>
                  <option value="education">Education</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div className="space-y-2">
                <label
                  htmlFor="website-description"
                  className="text-sm font-medium"
                >
                  Website Description
                </label>
                <textarea
                  id="website-description"
                  placeholder="Describe your website content and audience"
                  className="min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2"
                />
              </div>
            </CardContent>
            <CardFooter className="flex justify-between">
              <Button variant="outline" asChild>
                <Link href="/dashboard">Cancel</Link>
              </Button>
              <Button asChild>
                <Link href="/onboarding/publishers?step=2">
                  Continue <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </CardFooter>
          </Card>
        </StepperContent>

        <StepperFooter className="mt-8">
          <div className="rounded-lg border bg-card p-6">
            <h3 className="text-lg font-medium">
              Benefits of being a publisher
            </h3>
            <Separator className="my-4" />
            <ul className="space-y-3">
              <li className="flex items-start">
                <CheckCircle className="mr-2 h-5 w-5 text-primary" />
                <span>Monetize your website with high-quality backlinks</span>
              </li>
              <li className="flex items-start">
                <CheckCircle className="mr-2 h-5 w-5 text-primary" />
                <span>Control what content appears on your site</span>
              </li>
              <li className="flex items-start">
                <CheckCircle className="mr-2 h-5 w-5 text-primary" />
                <span>Receive payment directly to your preferred account</span>
              </li>
              <li className="flex items-start">
                <CheckCircle className="mr-2 h-5 w-5 text-primary" />
                <span>Access to a network of SEO agencies and clients</span>
              </li>
            </ul>
          </div>
        </StepperFooter>
      </Stepper>
    </div>
  );
}
