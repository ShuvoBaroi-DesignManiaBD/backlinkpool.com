"use client"

import type React from "react"

import { useState } from "react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { ArrowLeft, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/hooks/use-toast"
import { useAuth } from "@/components/auth-provider"
import DashboardNav from "@/components/dashboard-nav"

// Mock data for writers
const mockWriters = {
  "WRI-001": {
    id: "WRI-001",
    name: "Alex Writer",
    status: "Active",
    date: "2023-05-01",
    assignmentsCompleted: 1,
    rating: 4.8,
    email: "writer@example.com",
    specialties: ["Technology", "Health", "Finance"],
    experience: 3,
    bio: "Experienced content writer specializing in technology, health, and finance topics. I create engaging, SEO-optimized content that drives traffic and conversions.",
    country: "USA",
  },
}

export default function AdminWriterDetailPage() {
  const { user } = useAuth()
  const params = useParams()
  const router = useRouter()
  const { toast } = useToast()
  const [isLoading, setIsLoading] = useState(false)

  const writerId = params.id as string
  const writer = mockWriters[writerId as keyof typeof mockWriters]

  if (!user || user.role !== "admin") {
    return (
      <div className="flex h-screen items-center justify-center">
        <p>You don't have access to this page. Please login as an admin.</p>
      </div>
    )
  }

  if (!writer) {
    return (
      <div className="flex min-h-screen flex-col">
        <DashboardNav />
        <div className="container py-10">
          <div className="flex flex-col items-center justify-center py-20">
            <h1 className="text-2xl font-bold">Writer not found</h1>
            <p className="text-muted-foreground mt-2">The writer you're looking for doesn't exist.</p>
            <Button className="mt-4" asChild>
              <Link href="/admin/writers">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Writers
              </Link>
            </Button>
          </div>
        </div>
      </div>
    )
  }

  const handleSaveChanges = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1500))

    toast({
      title: "Changes Saved",
      description: "Writer information has been updated successfully.",
    })

    setIsLoading(false)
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
          <h1 className="text-3xl font-bold">{writer.name}</h1>
          <p className="text-muted-foreground">Manage writer details</p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Writer Information</CardTitle>
              <CardDescription>Basic information about the writer</CardDescription>
            </CardHeader>
            <CardContent>
              <form id="writerForm" className="space-y-4" onSubmit={handleSaveChanges}>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Writer Name</Label>
                    <Input id="name" defaultValue={writer.name} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" type="email" defaultValue={writer.email} />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="country">Country</Label>
                    <Input id="country" defaultValue={writer.country} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="experience">Years of Experience</Label>
                    <Input id="experience" type="number" defaultValue={writer.experience} />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="specialties">Specialties</Label>
                  <Input id="specialties" defaultValue={writer.specialties.join(", ")} />
                  <p className="text-xs text-muted-foreground">Separate multiple specialties with commas</p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="bio">Writer Bio</Label>
                  <Textarea id="bio" defaultValue={writer.bio} rows={3} />
                </div>
              </form>
            </CardContent>
            <CardFooter>
              <Button type="submit" form="writerForm" disabled={isLoading}>
                {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                {isLoading ? "Saving..." : "Save Changes"}
              </Button>
            </CardFooter>
          </Card>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Performance Metrics</CardTitle>
                <CardDescription>Writer performance statistics</CardDescription>
              </CardHeader>
              <CardContent>
                <dl className="space-y-4">
                  <div className="flex justify-between">
                    <dt className="font-medium">Assignments Completed:</dt>
                    <dd>{writer.assignmentsCompleted}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="font-medium">Rating:</dt>
                    <dd>{writer.rating}/5</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="font-medium">Registration Date:</dt>
                    <dd>{writer.date}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="font-medium">Status:</dt>
                    <dd>
                      <span className="inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-800">
                        {writer.status}
                      </span>
                    </dd>
                  </div>
                </dl>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Assignments</CardTitle>
                <CardDescription>Recent assignments</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="rounded-md border">
                  <div className="grid grid-cols-3 bg-muted p-4 font-medium">
                    <div>Assignment</div>
                    <div>Date</div>
                    <div>Status</div>
                  </div>
                  <div className="divide-y">
                    <div className="grid grid-cols-3 p-4 items-center">
                      <div>Investment Strategies for 2023</div>
                      <div>2023-05-10</div>
                      <div>
                        <span className="inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-800">
                          Completed
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Actions</CardTitle>
                <CardDescription>Manage writer account</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button variant="outline" className="w-full justify-start" asChild>
                  <Link href={`/admin/orders?writer=${writer.id}`}>View Writer Assignments</Link>
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  Send Message to Writer
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  Reset Password
                </Button>
                <Button variant="destructive" className="w-full justify-start">
                  Suspend Account
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}

