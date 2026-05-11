"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useAuth } from "@/components/auth-provider"
import DashboardNav from "@/components/dashboard-nav"

// Mock data for writers
const mockWriters = [
  {
    id: "WRI-001",
    name: "Alex Writer",
    status: "Active",
    date: "2023-05-01",
    assignmentsCompleted: 1,
    rating: 4.8,
  },
]

export default function AdminWritersPage() {
  const { user } = useAuth()

  if (!user || user.role !== "admin") {
    return (
      <div className="flex h-screen items-center justify-center">
        <p>You don't have access to this page. Please login as an admin.</p>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen flex-col">
      <DashboardNav />

      <div className="container py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Writers</h1>
          <p className="text-muted-foreground">Manage content writers</p>
        </div>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>All Writers</CardTitle>
              <CardDescription>Manage content writers</CardDescription>
            </div>
            <Button asChild>
              <Link href="/admin/writers/new">Add Writer</Link>
            </Button>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border">
              <div className="grid grid-cols-6 bg-muted p-4 font-medium">
                <div>ID</div>
                <div>Name</div>
                <div>Status</div>
                <div>Assignments</div>
                <div>Rating</div>
                <div>Actions</div>
              </div>
              <div className="divide-y">
                {mockWriters.map((writer) => (
                  <div key={writer.id} className="grid grid-cols-6 p-4 items-center">
                    <div>{writer.id}</div>
                    <div>{writer.name}</div>
                    <div>
                      <span className="inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-800">
                        {writer.status}
                      </span>
                    </div>
                    <div>{writer.assignmentsCompleted}</div>
                    <div>{writer.rating}/5</div>
                    <div>
                      <Button variant="outline" size="sm" asChild>
                        <Link href={`/admin/writers/${writer.id}`}>Manage</Link>
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

