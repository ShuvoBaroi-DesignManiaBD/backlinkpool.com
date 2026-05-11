"use client"

import type React from "react"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeft, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/hooks/use-toast"
import { useAuth } from "@/components/auth-provider"
import DashboardNav from "@/components/dashboard-nav"

export default function AdminAddWriterPage() {
  const { user } = useAuth()
  const router = useRouter()
  const { toast } = useToast()
  const [isLoading, setIsLoading] = useState(false)

  if (!user || user.role !== "admin") {
    return (
      <div className="flex h-screen items-center justify-center">
        <p>You don't have access to this page. Please login as an admin.</p>
      </div>
    )
  }

  const handleAddWriter = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1500))

    toast({
      title: "Writer Added",
      description: "The new writer has been added successfully.",
    })

    setIsLoading(false)
    router.push("/admin/writers")
  }

  return (
    <div className="flex min-h-screen flex-col">
      <DashboardNav />

      <div className="container py-10">
        <div className="mb-4">
          <Button variant="outline" asChild>
            <Link href="/admin/writers">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Writers
            </Link>
          </Button>
        </div>

        <div className="mb-8">
          <h1 className="text-3xl font-bold">Add New Writer</h1>
          <p className="text-muted-foreground">Create a new writer account</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Writer Information</CardTitle>
            <CardDescription>Enter the details for the new writer</CardDescription>
          </CardHeader>
          <CardContent>
            <form id="addWriterForm" className="space-y-4" onSubmit={handleAddWriter}>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Writer Name</Label>
                  <Input id="name" placeholder="e.g. Alex Writer" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" placeholder="e.g. writer@example.com" required />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="country">Country</Label>
                  <Input id="country" placeholder="e.g. USA" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="experience">Years of Experience</Label>
                  <Input id="experience" type="number" placeholder="e.g. 3" required />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="specialties">Specialties</Label>
                <Input id="specialties" placeholder="e.g. Technology, Health, Finance" required />
                <p className="text-xs text-muted-foreground">Separate multiple specialties with commas</p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="bio">Writer Bio</Label>
                <Textarea
                  id="bio"
                  placeholder="Brief description of the writer's experience and expertise..."
                  rows={3}
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <Input id="password" type="password" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">Confirm Password</Label>
                  <Input id="confirmPassword" type="password" required />
                </div>
              </div>
            </form>
          </CardContent>
          <CardFooter>
            <Button type="submit" form="addWriterForm" disabled={isLoading}>
              {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              {isLoading ? "Adding Writer..." : "Add Writer"}
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  )
}

