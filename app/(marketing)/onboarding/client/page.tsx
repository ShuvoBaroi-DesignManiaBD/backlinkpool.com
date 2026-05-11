import Link from "next/link"
import { ArrowRight, CheckCircle } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import {
  Stepper,
  StepperContent,
  StepperDescription,
  StepperFooter,
  StepperHeader,
  StepperStep,
  StepperTitle,
} from "@/components/ui/stepper"

export default function ClientOnboarding() {
  return (
    <div className="container max-w-5xl py-10">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold tracking-tight">Client Onboarding</h1>
        <p className="mt-2 text-muted-foreground">
          Complete these steps to start acquiring quality backlinks for your websites
        </p>
      </div>

      <Stepper className="mx-auto max-w-3xl">
        <StepperHeader>
          <StepperStep step={1} active>
            <StepperTitle>Business Information</StepperTitle>
            <StepperDescription>Tell us about your business</StepperDescription>
          </StepperStep>
          <StepperStep step={2}>
            <StepperTitle>Link Requirements</StepperTitle>
            <StepperDescription>Define your backlink needs</StepperDescription>
          </StepperStep>
          <StepperStep step={3}>
            <StepperTitle>Budget Setup</StepperTitle>
            <StepperDescription>Set your budget preferences</StepperDescription>
          </StepperStep>
          <StepperStep step={4}>
            <StepperTitle>Payment Method</StepperTitle>
            <StepperDescription>Add payment details</StepperDescription>
          </StepperStep>
        </StepperHeader>

        <StepperContent className="mt-8">
          <Card>
            <CardHeader>
              <CardTitle>Business Information</CardTitle>
              <CardDescription>
                Tell us about your business so we can match you with the right publishers
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label htmlFor="company-name" className="text-sm font-medium">
                  Company Name
                </label>
                <input
                  id="company-name"
                  type="text"
                  placeholder="Your Company Name"
                  className="w-full rounded-md border border-input bg-background px-3 py-2"
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="business-type" className="text-sm font-medium">
                  Business Type
                </label>
                <select id="business-type" className="w-full rounded-md border border-input bg-background px-3 py-2">
                  <option value="">Select business type</option>
                  <option value="agency">SEO Agency</option>
                  <option value="brand">Brand/Business</option>
                  <option value="freelancer">Freelancer</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div className="space-y-2">
                <label htmlFor="industry" className="text-sm font-medium">
                  Primary Industry
                </label>
                <select id="industry" className="w-full rounded-md border border-input bg-background px-3 py-2">
                  <option value="">Select an industry</option>
                  <option value="technology">Technology</option>
                  <option value="health">Health & Wellness</option>
                  <option value="finance">Finance</option>
                  <option value="travel">Travel</option>
                  <option value="ecommerce">E-commerce</option>
                  <option value="education">Education</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div className="space-y-2">
                <label htmlFor="website-url" className="text-sm font-medium">
                  Main Website URL
                </label>
                <input
                  id="website-url"
                  type="url"
                  placeholder="https://example.com"
                  className="w-full rounded-md border border-input bg-background px-3 py-2"
                />
              </div>
            </CardContent>
            <CardFooter className="flex justify-between">
              <Button variant="outline" asChild>
                <Link href="/dashboard">Cancel</Link>
              </Button>
              <Button asChild>
                <Link href="/onboarding/client?step=2">
                  Continue <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </CardFooter>
          </Card>
        </StepperContent>

        <StepperFooter className="mt-8">
          <div className="rounded-lg border bg-card p-6">
            <h3 className="text-lg font-medium">Benefits for clients</h3>
            <Separator className="my-4" />
            <ul className="space-y-3">
              <li className="flex items-start">
                <CheckCircle className="mr-2 h-5 w-5 text-primary" />
                <span>Access to high-quality, relevant websites for backlinks</span>
              </li>
              <li className="flex items-start">
                <CheckCircle className="mr-2 h-5 w-5 text-primary" />
                <span>Transparent pricing with no hidden fees</span>
              </li>
              <li className="flex items-start">
                <CheckCircle className="mr-2 h-5 w-5 text-primary" />
                <span>Streamlined content approval process</span>
              </li>
              <li className="flex items-start">
                <CheckCircle className="mr-2 h-5 w-5 text-primary" />
                <span>Detailed reporting and link tracking</span>
              </li>
            </ul>
          </div>
        </StepperFooter>
      </Stepper>
    </div>
  )
}

