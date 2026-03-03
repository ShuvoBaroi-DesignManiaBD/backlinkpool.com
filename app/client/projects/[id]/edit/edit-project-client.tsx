"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/use-toast";
import { updateProject } from "@/app/actions/projects";

interface EditProjectClientProps {
  initialData: {
    id: string;
    name: string;
    domain: string;
    description: string;
    initialDomainAuthority: string;
  };
}

export default function EditProjectClient({ initialData }: EditProjectClientProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState(initialData);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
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
    
    if (!formData.initialDomainAuthority.toString().trim()) {
      newErrors.initialDomainAuthority = "Initial Domain Authority is required";
    } else if (isNaN(Number(formData.initialDomainAuthority)) || Number(formData.initialDomainAuthority) < 0 || Number(formData.initialDomainAuthority) > 100) {
      newErrors.initialDomainAuthority = "Domain Authority must be a number between 0 and 100";
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setIsLoading(true);
    
    try {
      const form = new FormData();
      form.append("id", formData.id);
      form.append("name", formData.name);
      form.append("domain", formData.domain);
      form.append("description", formData.description);
      form.append("initialDomainAuthority", formData.initialDomainAuthority);

      const result = await updateProject(form);

      if (result?.error) {
        toast({
          title: "Error",
          description: result.error,
          variant: "destructive",
        });
      } else {
        toast({
          title: "Project Updated",
          description: "Your project has been successfully updated.",
        });
        // Redirect handled by server action, but fallback here
        // router.push("/client/projects");
      }
    } catch (error) {
      console.error("Error updating project:", error);
      toast({
        title: "Error",
        description: "Something went wrong.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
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
