"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/components/auth-provider";
import { mockProjects } from "@/lib/mock-data";

export default function NewProjectPage() {
  const router = useRouter();
  const { user } = useAuth();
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
    
    // In a real app, this would be an API call to create the project
    // For now, we'll just simulate success and redirect
    
    // Redirect to projects page after "creating" the project
    router.push("/client/projects");
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Create New Project</CardTitle>
          <CardDescription>Add a new domain to track and improve</CardDescription>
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
                  placeholder="My Website SEO"
                  className={errors.name ? "border-red-500" : ""}
                />
                {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name}</p>}
              </div>
              
              <div>
                <Label htmlFor="domain">Domain</Label>
                <Input
                  id="domain"
                  name="domain"
                  value={formData.domain}
                  onChange={handleChange}
                  placeholder="example.com"
                  className={errors.domain ? "border-red-500" : ""}
                />
                {errors.domain && <p className="text-red-500 text-sm mt-1">{errors.domain}</p>}
                <p className="text-sm text-muted-foreground mt-1">Enter domain without http:// or www</p>
              </div>
              
              <div>
                <Label htmlFor="initialDomainAuthority">Current Domain Authority</Label>
                <Input
                  id="initialDomainAuthority"
                  name="initialDomainAuthority"
                  type="number"
                  min="0"
                  max="100"
                  value={formData.initialDomainAuthority}
                  onChange={handleChange}
                  placeholder="0-100"
                  className={errors.initialDomainAuthority ? "border-red-500" : ""}
                />
                {errors.initialDomainAuthority && <p className="text-red-500 text-sm mt-1">{errors.initialDomainAuthority}</p>}
              </div>
              
              <div>
                <Label htmlFor="description">Description (Optional)</Label>
                <Textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Describe your project goals..."
                  rows={4}
                />
              </div>
            </div>
            
            <div className="flex justify-end space-x-2">
              <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
              <Button type="submit">Create Project</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}