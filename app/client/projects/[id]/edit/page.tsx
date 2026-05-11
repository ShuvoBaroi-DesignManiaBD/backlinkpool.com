"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/components/auth-provider";
import { mockProjects } from "@/lib/mock-data";
import { useToast } from "@/components/ui/use-toast";

export default function EditProjectPage() {
  const router = useRouter();
  const params = useParams();
  const { user } = useAuth();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    domain: "",
    description: "",
    initialDomainAuthority: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Access control - redirect if not a client
  if (!user || user.role !== "client") {
    return (
      <div className="flex h-screen items-center justify-center">
        <p>You don't have access to this page. Please login as a client.</p>
      </div>
    );
  }

  // Fetch project data on component mount
  useEffect(() => {
    if (params.id) {
      // In a real app, this would be an API call to fetch the project
      const projectId = Array.isArray(params.id) ? params.id[0] : params.id;
      const project = mockProjects.find(p => p.id === projectId);
      
      if (project) {
        setFormData({
          name: project.name,
          domain: project.domain,
          description: project.description || "",
          initialDomainAuthority: project.initialDomainAuthority.toString(),
        });
      } else {
        // Project not found
        toast({
          title: "Project not found",
          description: "The project you're trying to edit doesn't exist.",
          variant: "destructive",
        });
        router.push("/client/projects");
      }
    }
  }, [params.id, router, toast]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Clear error when field is edited
    if (errors[name]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.name.trim()) {
      newErrors.name = "Project name is required";
    }
    
    if (!formData.domain.trim()) {
      newErrors.domain = "Domain is required";
    } else if (!/^[a-zA-Z0-9][a-zA-Z0-9-]{1,61}[a-zA-Z0-9]\.[a-zA-Z]{2,}$/.test(formData.domain.trim())) {
      newErrors.domain = "Please enter a valid domain name";
    }
    
    if (!formData.initialDomainAuthority.trim()) {
      newErrors.initialDomainAuthority = "Initial Domain Authority is required";
    } else if (isNaN(Number(formData.initialDomainAuthority)) || Number(formData.initialDomainAuthority) < 0 || Number(formData.initialDomainAuthority) > 100) {
      newErrors.initialDomainAuthority = "Domain Authority must be a number between 0 and 100";
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setIsLoading(true);
    
    // In a real app, this would be an API call to update the project
    // For now, we'll just simulate success and redirect
    setTimeout(() => {
      setIsLoading(false);
      toast({
        title: "Project Updated",
        description: "Your project has been successfully updated.",
      });
      router.push("/client/projects");
    }, 1500);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Edit Project</CardTitle>
          <CardDescription>Update your project details</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-4">
              <div>
                <Label htmlFor="name">Project Name</Label>
                <Input
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="My Website"
                  className={errors.name ? "border-destructive" : ""}
                />
                {errors.name && <p className="text-sm text-destructive mt-1">{errors.name}</p>}
              </div>
              
              <div>
                <Label htmlFor="domain">Domain</Label>
                <Input
                  id="domain"
                  name="domain"
                  value={formData.domain}
                  onChange={handleChange}
                  placeholder="example.com"
                  className={errors.domain ? "border-destructive" : ""}
                />
                {errors.domain && <p className="text-sm text-destructive mt-1">{errors.domain}</p>}
              </div>
              
              <div>
                <Label htmlFor="initialDomainAuthority">Initial Domain Authority</Label>
                <Input
                  id="initialDomainAuthority"
                  name="initialDomainAuthority"
                  value={formData.initialDomainAuthority}
                  onChange={handleChange}
                  placeholder="0-100"
                  className={errors.initialDomainAuthority ? "border-destructive" : ""}
                />
                {errors.initialDomainAuthority && <p className="text-sm text-destructive mt-1">{errors.initialDomainAuthority}</p>}
              </div>
              
              <div>
                <Label htmlFor="description">Description (Optional)</Label>
                <Textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Describe your project..."
                  rows={4}
                />
              </div>
            </div>
            
            <div className="flex justify-end space-x-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => router.push("/client/projects")}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading ? "Updating..." : "Update Project"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}