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

export default function WriterOnboarding() {
  return (
    <div className="container max-w-5xl py-10">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold tracking-tight">Writer Onboarding</h1>
        <p className="mt-2 text-muted-foreground">Complete these steps to join our network of content writers</p>
      </div>

      <Stepper className="mx-auto max-w-3xl">
        <StepperHeader>
          <StepperStep step={1} active>
            <StepperTitle>Personal Information</StepperTitle>
            <StepperDescription>Tell us about yourself</StepperDescription>
          </StepperStep>
          <StepperStep step={2}>
            <StepperTitle>Writing Experience</StepperTitle>
            <StepperDescription>Share your expertise</StepperDescription>
          </StepperStep>
          <StepperStep step={3}>
            <StepperTitle>Writing Samples</StepperTitle>
            <StepperDescription>Upload your best work</StepperDescription>
          </StepperStep>
          <StepperStep step={4}>
            <StepperTitle>Payment Setup</StepperTitle>
            <StepperDescription>Configure payment details</StepperDescription>
          </StepperStep>
        </StepperHeader>

        <StepperContent className="mt-8">
          <Card>
            <CardHeader>
              <CardTitle>Personal Information</CardTitle>
              <CardDescription>Tell us about yourself so we can match you with the right projects</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label htmlFor="first-name" className="text-sm font-medium">
                    First Name
                  </label>
                  <input
                    id="first-name"
                    type="text"
                    placeholder="First Name"
                    className="w-full rounded-md border border-input bg-background px-3 py-2"
                  />
                </div>
                <div className="space-y-2">
                  <label htmlFor="last-name" className="text-sm font-medium">
                    Last Name
                  </label>
                  <input
                    id="last-name"
                    type="text"
                    placeholder="Last Name"
                    className="w-full rounded-md border border-input bg-background px-3 py-2"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label htmlFor="email" className="text-sm font-medium">
                  Email Address
                </label>
                <input
                  id="email"
                  type="email"
                  placeholder="your.email@example.com"
                  className="w-full rounded-md border border-input bg-background px-3 py-2"
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="location" className="text-sm font-medium">
                  Location
                </label>
                <input
                  id="location"
                  type="text"
                  placeholder="City, Country"
                  className="w-full rounded-md border border-input bg-background px-3 py-2"
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="languages" className="text-sm font-medium">
                  Languages
                </label>
                <select id="languages" className="w-full rounded-md border border-input bg-background px-3 py-2">
                  <option value="">Select primary language</option>
                  <option value="english">English</option>
                  <option value="spanish">Spanish</option>
                  <option value="french">French</option>
                  <option value="german">German</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </CardContent>
            <CardFooter className="flex justify-between">
              <Button variant="outline" asChild>
                <Link href="/dashboard">Cancel</Link>
              </Button>
              <Button asChild>
                <Link href="/onboarding/writer?step=2">
                  Continue <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </CardFooter>
          </Card>
        </StepperContent>

        <StepperFooter className="mt-8">
          <div className="rounded-lg border bg-card p-6">
            <h3 className="text-lg font-medium">Benefits for writers</h3>
            <Separator className="my-4" />
            <ul className="space-y-3">
              <li className="flex items-start">
                <CheckCircle className="mr-2 h-5 w-5 text-primary" />
                <span>Access to a steady stream of writing projects</span>
              </li>
              <li className="flex items-start">
                <CheckCircle className="mr-2 h-5 w-5 text-primary" />
                <span>Competitive pay rates based on your expertise</span>
              </li>
              <li className="flex items-start">
                <CheckCircle className="mr-2 h-5 w-5 text-primary" />
                <span>Flexible schedule - work when it suits you</span>
              </li>
              <li className="flex items-start">
                <CheckCircle className="mr-2 h-5 w-5 text-primary" />
                <span>Build your portfolio with diverse content projects</span>
              </li>
            </ul>
          </div>
        </StepperFooter>
      </Stepper>
    </div>
  )
}

