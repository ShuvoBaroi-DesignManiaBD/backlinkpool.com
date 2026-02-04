"use client";

import { useState } from "react";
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
import { createClient } from "@/lib/supabase/client";
import {
  getBacklinksForProject,
  getAverageDA,
  getDoFollowPercentage,
} from "@/lib/mock-backlinks";
import {
  TrendingUp,
  Globe,
  Search,
  Plus,
  ExternalLink,
  ExternalLinkIcon,
  CheckCircle,
  XCircle,
  Calendar,
  Store,
  FileText,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { useEffect } from "react";

export default function ClientProjectsPage() {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProject, setSelectedProject] = useState<any>(null);
  const supabase = createClient();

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
            initialDomainAuthority: p.domain_authority || 0,
            spamScore: p.spam_score || 0,
            backlinksCount: p.backlinks_count || 0,
            domainAuthorityHistory: [
              {
                date: new Date(p.created_at).toLocaleDateString(),
                value: p.domain_authority || 0,
              },
            ],
          }));
          setProjects(mappedProjects);
          if (mappedProjects.length > 0) {
            setSelectedProject(mappedProjects[0]);
          }
        }
      } catch (error) {
        console.error("Error fetching projects:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchProjects();
  }, [user]);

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
    const improvement = ((current - initial) / initial) * 100;
    return improvement.toFixed(1);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>My Projects</CardTitle>
          <CardDescription>
            Manage your domains and track their performance
          </CardDescription>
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
                <Button>
                  <Search className="h-4 w-4" />
                </Button>
              </div>
            </div>
            {/* <Button asChild>
              <Link href="/client/projects/new">
                <Plus className="mr-1 h-4 w-4" /> Add New Project
              </Link>
            </Button> */}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Projects List */}
            <div className="md:col-span-1 space-y-4">
              {filteredProjects.map((project) => (
                <Card
                  key={project.id}
                  className={`cursor-pointer hover:border-primary ${selectedProject?.id === project.id ? "border-primary" : ""}`}
                  onClick={() => setSelectedProject(project)}
                >
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-medium">{project.name}</h3>
                        <div className="flex items-center text-sm text-muted-foreground">
                          <Globe className="h-3 w-3 mr-1" />
                          {project.domain}
                        </div>
                      </div>
                      <div className="flex items-center text-sm font-medium">
                        <TrendingUp
                          className={`h-4 w-4 mr-1 ${Number(calculateImprovement(project.domainAuthority, project.initialDomainAuthority)) > 0 ? "text-green-500" : "text-red-500"}`}
                        />
                        {calculateImprovement(
                          project.domainAuthority,
                          project.initialDomainAuthority,
                        )}
                        %
                      </div>
                    </div>
                    <div className="mt-2 flex justify-between text-sm">
                      <span>DA: {project.domainAuthority}</span>
                      <span>Backlinks: {project.backlinksCount}</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
              {filteredProjects.length === 0 && (
                <div className="text-center py-8">
                  <p className="text-muted-foreground">
                    No projects found. Create your first project!
                  </p>
                </div>
              )}
            </div>

            {/* Project Details */}
            <div className="md:col-span-2">
              {selectedProject ? (
                <Card>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle>{selectedProject.name}</CardTitle>
                        <CardDescription className="flex items-center">
                          <Globe className="h-3 w-3 mr-1" />
                          {selectedProject.domain}
                          <a
                            href={`https://${selectedProject.domain}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="ml-1 inline-flex items-center text-blue-500 hover:text-blue-700"
                          >
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        </CardDescription>
                      </div>
                      <div className="flex space-x-2">
                        <Button size="sm" variant="outline" asChild>
                          <Link
                            href={`/client/projects/${selectedProject.id}/edit`}
                          >
                            Edit
                          </Link>
                        </Button>
                        <Button size="sm" asChild>
                          <Link href="/client/publishers">Add Backlink</Link>
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                      <Card>
                        <CardContent className="p-4">
                          <div className="text-sm font-medium text-muted-foreground">
                            Domain Authority
                          </div>
                          <div className="text-2xl font-bold">
                            {selectedProject.domainAuthority}
                          </div>
                          <div className="text-xs text-muted-foreground flex items-center">
                            <TrendingUp
                              className={`h-3 w-3 mr-1 ${Number(calculateImprovement(selectedProject.domainAuthority, selectedProject.initialDomainAuthority)) > 0 ? "text-green-500" : "text-red-500"}`}
                            />
                            {calculateImprovement(
                              selectedProject.domainAuthority,
                              selectedProject.initialDomainAuthority,
                            )}
                            % from initial
                          </div>
                        </CardContent>
                      </Card>
                      <Card>
                        <CardContent className="p-4">
                          <div className="text-sm font-medium text-muted-foreground">
                            Spam Score
                          </div>
                          <div className="text-2xl font-bold">
                            {selectedProject.spamScore}/10
                          </div>
                          <div className="text-xs text-muted-foreground">
                            Lower scores are better
                          </div>
                        </CardContent>
                      </Card>
                      <Card>
                        <CardContent className="p-4">
                          <div className="text-sm font-medium text-muted-foreground">
                            Backlinks
                          </div>
                          <div className="text-2xl font-bold">
                            {selectedProject.backlinksCount}
                          </div>
                          <div className="text-xs text-muted-foreground flex items-center justify-between">
                            <span>Total backlinks added</span>
                            <span className="font-medium">
                              {getDoFollowPercentage(selectedProject.id)}%
                              doFollow
                            </span>
                          </div>
                        </CardContent>
                      </Card>
                    </div>

                    {/* Project Details Tabs */}
                    <div className="mt-6">
                      <Tabs defaultValue="da-history">
                        <TabsList className="grid w-full grid-cols-2">
                          <TabsTrigger value="da-history">
                            DA History
                          </TabsTrigger>
                          <TabsTrigger value="backlinks">Backlinks</TabsTrigger>
                        </TabsList>

                        {/* Domain Authority History Tab */}
                        <TabsContent value="da-history" className="mt-4">
                          <h3 className="text-lg font-medium mb-4">
                            Domain Authority Progress
                          </h3>
                          <div className="h-72">
                            <ResponsiveContainer width="100%" height="100%">
                              <LineChart
                                data={selectedProject.domainAuthorityHistory}
                                margin={{
                                  top: 5,
                                  right: 30,
                                  left: 20,
                                  bottom: 5,
                                }}
                              >
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="date" />
                                <YAxis domain={[0, 100]} />
                                <Tooltip />
                                <Legend />
                                <Line
                                  type="monotone"
                                  dataKey="value"
                                  name="Domain Authority"
                                  stroke="#8884d8"
                                  activeDot={{ r: 8 }}
                                />
                              </LineChart>
                            </ResponsiveContainer>
                          </div>
                        </TabsContent>

                        {/* Backlinks Tab */}
                        <TabsContent value="backlinks" className="mt-4">
                          <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg font-medium">
                              Backlinks Details
                            </h3>
                            <div className="flex items-center gap-2">
                              <Badge
                                variant="outline"
                                className="flex items-center gap-1"
                              >
                                <span className="font-medium">Avg. DA:</span>{" "}
                                {getAverageDA(selectedProject.id)}
                              </Badge>
                              <Badge
                                variant="outline"
                                className="flex items-center gap-1"
                              >
                                <span className="font-medium">doFollow:</span>{" "}
                                {getDoFollowPercentage(selectedProject.id)}%
                              </Badge>
                            </div>
                          </div>

                          <div className="rounded-md border">
                            <Table>
                              <TableHeader>
                                <TableRow>
                                  <TableHead>Publisher</TableHead>
                                  <TableHead>Anchor Text</TableHead>
                                  <TableHead className="hidden md:table-cell">
                                    Target URL
                                  </TableHead>
                                  <TableHead className="hidden md:table-cell">
                                    Date Added
                                  </TableHead>
                                  <TableHead>Status & Order</TableHead>
                                  <TableHead className="text-right">
                                    DA
                                  </TableHead>
                                </TableRow>
                              </TableHeader>
                              <TableBody>
                                {getBacklinksForProject(selectedProject.id).map(
                                  (backlink) => (
                                    <TableRow key={backlink.id}>
                                      <TableCell>
                                        <div className="font-medium">
                                          <Link
                                            href={`/client/publishers/${backlink.publisherId}`}
                                            className="hover:text-primary hover:underline flex items-center gap-1"
                                            title="Click to view publisher profile"
                                          >
                                            {backlink.publisherName}
                                            <Store className="h-3 w-3 ml-1 text-muted-foreground" />
                                          </Link>
                                        </div>
                                        <div className="text-xs text-muted-foreground flex items-center">
                                          <a
                                            href={backlink.publisherUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="flex items-center hover:text-primary truncate max-w-[120px] md:max-w-none"
                                          >
                                            {
                                              new URL(backlink.publisherUrl)
                                                .hostname
                                            }
                                            <ExternalLinkIcon className="h-3 w-3 ml-1" />
                                          </a>
                                        </div>
                                      </TableCell>
                                      <TableCell>
                                        <div className="font-medium truncate max-w-[100px] md:max-w-[200px]">
                                          {backlink.anchorText}
                                        </div>
                                        <div className="text-xs text-muted-foreground">
                                          {backlink.doFollow ? (
                                            <span className="flex items-center text-green-600">
                                              <CheckCircle className="h-3 w-3 mr-1" />{" "}
                                              doFollow
                                            </span>
                                          ) : (
                                            <span className="flex items-center text-amber-600">
                                              <XCircle className="h-3 w-3 mr-1" />{" "}
                                              noFollow
                                            </span>
                                          )}
                                        </div>
                                      </TableCell>
                                      <TableCell className="hidden md:table-cell">
                                        <a
                                          href={backlink.targetUrl}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="text-sm hover:text-primary truncate block max-w-[200px]"
                                        >
                                          {backlink.targetUrl.replace(
                                            /^https?:\/\//,
                                            "",
                                          )}
                                        </a>
                                      </TableCell>
                                      <TableCell className="hidden md:table-cell">
                                        <div className="flex items-center text-sm">
                                          <Calendar className="h-3 w-3 mr-1 text-muted-foreground" />
                                          {backlink.dateAdded}
                                        </div>
                                      </TableCell>
                                      <TableCell>
                                        <div className="flex flex-col gap-1">
                                          <Badge
                                            variant={
                                              backlink.status === "Active"
                                                ? "success"
                                                : backlink.status === "Pending"
                                                  ? "warning"
                                                  : "destructive"
                                            }
                                            className="text-xs"
                                          >
                                            {backlink.status}
                                          </Badge>
                                          <Link
                                            href={`/client/orders/${backlink.orderId}`}
                                            className="text-xs text-muted-foreground hover:text-primary flex items-center gap-1"
                                            title="Click to view order details"
                                          >
                                            <FileText className="h-3 w-3" />
                                            View Order
                                          </Link>
                                        </div>
                                      </TableCell>
                                      <TableCell className="text-right font-medium">
                                        {backlink.domainAuthority}
                                      </TableCell>
                                    </TableRow>
                                  ),
                                )}
                              </TableBody>
                            </Table>
                          </div>
                        </TabsContent>
                      </Tabs>
                    </div>

                    {/* Project Description */}
                    {selectedProject.description && (
                      <div className="mt-6">
                        <h3 className="text-lg font-medium mb-2">
                          Description
                        </h3>
                        <p className="text-muted-foreground">
                          {selectedProject.description}
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ) : (
                <Card>
                  <CardContent className="p-8 text-center">
                    <p className="text-muted-foreground">
                      Select a project to view details
                    </p>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
