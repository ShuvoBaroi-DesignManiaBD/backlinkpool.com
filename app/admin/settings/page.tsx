"use client"

import type React from "react"

import { useState } from "react"
import { Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/hooks/use-toast"
import { useAuth } from "@/components/auth-provider"
import DashboardNav from "@/components/dashboard-nav"

export default function AdminSettingsPage() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [isLoading, setIsLoading] = useState(false)

  if (!user || user.role !== "admin") {
    return (
      <div className="flex h-screen items-center justify-center">
        <p>You don't have access to this page. Please login as an admin.</p>
      </div>
    )
  }

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1500))

    toast({
      title: "Settings Saved",
      description: "Platform settings have been updated successfully.",
    })

    setIsLoading(false)
  }

  return (
    <div className="flex min-h-screen flex-col">
      <DashboardNav />

      <div className="container py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Platform Settings</h1>
          <p className="text-muted-foreground">Manage marketplace settings</p>
        </div>

        <div className="grid gap-6">
          <Card>
            <CardHeader>
              <CardTitle>General Settings</CardTitle>
              <CardDescription>Configure marketplace settings</CardDescription>
            </CardHeader>
            <CardContent>
              <form className="space-y-4" onSubmit={handleSaveSettings}>
                <div className="space-y-2">
                  <Label htmlFor="platformName">Platform Name</Label>
                  <Input id="platformName" defaultValue="Backlink Marketplace" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="contentReviewFee">Content Review Fee (€)</Label>
                    <Input id="contentReviewFee" type="number" defaultValue="20" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="platformFee">Platform Fee (%)</Label>
                    <Input id="platformFee" type="number" defaultValue="10" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="supportEmail">Support Email</Label>
                  <Input id="supportEmail" type="email" defaultValue="support@backlinkmarketplace.com" />
                </div>
                <Button type="submit" disabled={isLoading}>
                  {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                  {isLoading ? "Saving..." : "Save Settings"}
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>API Integrations</CardTitle>
              <CardDescription>Configure third-party API integrations</CardDescription>
            </CardHeader>
            <CardContent>
              <form className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="semrushApiKey">SEMrush API Key</Label>
                  <Input id="semrushApiKey" type="password" defaultValue="••••••••••••••••" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="ahrefsApiKey">Ahrefs API Key</Label>
                  <Input id="ahrefsApiKey" type="password" defaultValue="••••••••••••••••" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="stripeApiKey">Stripe API Key</Label>
                  <Input id="stripeApiKey" type="password" defaultValue="••••••••••••••••" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="paypalClientId">PayPal Client ID</Label>
                  <Input id="paypalClientId" type="password" defaultValue="••••••••••••••••" />
                </div>
                <Button>Update API Keys</Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Email Templates</CardTitle>
              <CardDescription>Configure email notification templates</CardDescription>
            </CardHeader>
            <CardContent>
              <form className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="orderConfirmationTemplate">Order Confirmation Template</Label>
                  <Textarea
                    id="orderConfirmationTemplate"
                    rows={4}
                    defaultValue="Dear {{client_name}},\n\nThank you for your order #{{order_id}}. Your backlink order has been received and is now being processed.\n\nOrder Details:\n- Publisher: {{publisher_name}}\n- Price: €{{price}}\n\nWe will notify you when your content is ready for review or when your backlink has been published.\n\nRegards,\nBacklink Marketplace Team"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contentReadyTemplate">Content Ready Template</Label>
                  <Textarea
                    id="contentReadyTemplate"
                    rows={4}
                    defaultValue="Dear {{client_name}},\n\nThe content for your order #{{order_id}} is now ready for review. Please log in to your dashboard to review and approve the content.\n\nOrder Details:\n- Publisher: {{publisher_name}}\n- Topic: {{topic}}\n\nRegards,\nBacklink Marketplace Team"
                  />
                </div>
                <Button>Save Templates</Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

