"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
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
import { useAuth } from "@/components/auth-provider";
import { TrendingUp, Globe, Search, Plus, ArrowRight } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default function ClientProjectsPage() {
  const { user, supabase } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchProjects() {
      if (!user) return;

      try {
        const { data, error } = await supabase
          .from("projects")
          .select("*")
          .order("created_at", { ascending: false });

        if (data) {
          const mappedProjects = data.map((p) => ({
            ...p,
            domainAuthority: p.domain_authority || 0,
            initialDomainAuthority: p.domain_authority || 0, // In real app, might fetch history to find initial
            spamScore: p.spam_score || 0,
            backlinksCount: p.backlinks_count || 0,
          }));
          setProjects(mappedProjects);
        }
      } catch (error) {
        console.error("Error fetching projects:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchProjects();
  }, [user, supabase]);

  // Access control - redirect if not a client
  if (!user || user.role !== "client") {
    return (
      <div className="flex h-screen items-center justify-center">
        <p>You don't have access to this page. Please login as a client.</p>
      </div>
    );
  }

  // Filter projects based on search term
  const filteredProjects = projects.filter((project) => {
    if (
      searchTerm &&
      !project.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
      !project.domain.toLowerCase().includes(searchTerm.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  // Calculate DA improvement percentage
  const calculateImprovement = (current: number, initial: number) => {
    if (initial === 0) return "0.0";
    const improvement = ((current - initial) / initial) * 100;
    return improvement.toFixed(1);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle>My Projects</CardTitle>
              <CardDescription>
                Manage your domains and track their performance
              </CardDescription>
            </div>
            <Button asChild>
              <Link href="/client/projects/new">
                <Plus className="mr-1 h-4 w-4" /> Add New Project
              </Link>
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex justify-between items-center mb-6">
            <div
              className="flex items-end gap-2"
              style={{ minWidth: "220px", maxWidth: "300px" }}
            >
              <div className="w-full">
                <Label htmlFor="search" className="mb-2 block">
                  Search Projects
                </Label>
                <Input
                  id="search"
                  placeholder="Search by name or domain..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <div>
                <Button variant="outline" size="icon">
                  <Search className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>

          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Project Name</TableHead>
                  <TableHead>Domain</TableHead>
                  <TableHead>DA</TableHead>
                  <TableHead>Backlinks</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8">
                      Loading projects...
                    </TableCell>
                  </TableRow>
                ) : filteredProjects.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      className="text-center py-8 text-muted-foreground"
                    >
                      No projects found. Create your first project!
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredProjects.map((project) => (
                    <TableRow key={project.id}>
                      <TableCell className="font-medium">
                        {project.name}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center text-muted-foreground">
                          <Globe className="h-3 w-3 mr-1" />
                          {project.domain}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center">
                          <span className="font-bold mr-2">
                            {project.domainAuthority}
                          </span>
                          <span
                            className={`text-xs flex items-center ${
                              Number(
                                calculateImprovement(
                                  project.domainAuthority,
                                  project.initialDomainAuthority,
                                ),
                              ) > 0
                                ? "text-green-500"
                                : "text-muted-foreground"
                            }`}
                          >
                            {Number(
                              calculateImprovement(
                                project.domainAuthority,
                                project.initialDomainAuthority,
                              ),
                            ) > 0 && <TrendingUp className="h-3 w-3 mr-1" />}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>{project.backlinksCount}</TableCell>
                      <TableCell>
                        <span
                          className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                            project.status === "Active"
                              ? "bg-green-100 text-green-800"
                              : project.status === "Paused"
                                ? "bg-yellow-100 text-yellow-800"
                                : "bg-gray-100 text-gray-800"
                          }`}
                        >
                          {project.status}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button size="sm" asChild>
                          <Link href={`/client/projects/${project.id || ''}`}>
                            View Details <ArrowRight className="ml-1 h-3 w-3" />
                          </Link>
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
