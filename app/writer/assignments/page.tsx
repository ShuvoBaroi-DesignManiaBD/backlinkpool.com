"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useAuth } from "@/components/auth-provider"
import DashboardNav from "@/components/dashboard-nav"

// Mock data for writer assignments
const mockAssignments = [
  {
    id: "ASG-001",
    clientName: "Sarah's SEO Agency",
    publisherName: "Tech Insights Blog",
    status: "In Progress",
    deadline: "2023-05-20",
    payment: 20,
    topic: "The Future of AI in Digital Marketing",
  },
  {
    id: "ASG-002",
    clientName: "Digital Marketing Pro",
    publisherName: "Health & Wellness Today",
    status: "Submitted",
    deadline: "2023-05-18",
    payment: 20,
    topic: "10 Ways to Improve Your Health with Technology",
  },
  {
    id: "ASG-003",
    clientName: "SEO Masters",
    publisherName: "Finance Matters",
    status: "Completed",
    deadline: "2023-05-10",
    payment: 20,
    topic: "Investment Strategies for 2023",
  },
]

export default function WriterAssignmentsPage() {
  const { user } = useAuth()

  if (!user || user.role !== "writer") {
    return (
      <div className="flex h-screen items-center justify-center">
        <p>You don't have access to this page. Please login as a writer.</p>
      </div>
    )
  }

  return (
      <div className="">
        <Card>
          <CardHeader>
            <CardTitle>All Assignments</CardTitle>
            <CardDescription>Manage your content writing assignments</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border">
              <div className="grid grid-cols-6 bg-muted p-4 font-medium">
                <div>Assignment ID</div>
                <div>Topic</div>
                <div>Publisher</div>
                <div>Deadline</div>
                <div>Status</div>
                <div>Actions</div>
              </div>
              <div className="divide-y">
                {mockAssignments.map((assignment) => (
                  <div key={assignment.id} className="grid grid-cols-6 p-4 items-center">
                    <div>{assignment.id}</div>
                    <div>{assignment.topic}</div>
                    <div>{assignment.publisherName}</div>
                    <div>{assignment.deadline}</div>
                    <div>
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          assignment.status === "Completed"
                            ? "bg-green-100 text-green-800"
                            : assignment.status === "Submitted"
                              ? "bg-blue-100 text-blue-800"
                              : "bg-yellow-100 text-yellow-800"
                        }`}
                      >
                        {assignment.status}
                      </span>
                    </div>
                    <div>
                      <Button variant="outline" size="sm" asChild>
                        <Link href={`/writer/assignments/${assignment.id}`}>View Details</Link>
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
  )
}

