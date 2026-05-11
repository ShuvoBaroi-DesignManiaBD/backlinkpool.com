import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import DashboardNav from "@/components/dashboard-nav";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function InvoiceLoading() {
  return (
    <div className="flex min-h-screen flex-col">
      <DashboardNav />

      <div className="container py-10">
        <div className="flex items-center justify-between mb-8">
          <Button variant="outline" size="sm" asChild>
            <Link href="/publisher/payments">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Payments
            </Link>
          </Button>

          <div className="flex space-x-2">
            <Skeleton className="h-9 w-24" />
            <Skeleton className="h-9 w-32" />
          </div>
        </div>

        <Card className="mb-8">
          <CardHeader>
            <div className="flex justify-between items-start">
              <div>
                <Skeleton className="h-8 w-48 mb-2" />
                <Skeleton className="h-4 w-64" />
              </div>
              <div className="text-right">
                <Skeleton className="h-6 w-20 ml-auto mb-2" />
                <Skeleton className="h-4 w-32 ml-auto mb-1" />
                <Skeleton className="h-4 w-32 ml-auto" />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-8 mb-8">
              <div>
                <Skeleton className="h-5 w-16 mb-2" />
                <Skeleton className="h-4 w-40 mb-1" />
                <Skeleton className="h-4 w-40 mb-1" />
                <Skeleton className="h-4 w-40 mb-1" />
                <Skeleton className="h-4 w-40" />
              </div>
              <div>
                <Skeleton className="h-5 w-16 mb-2" />
                <Skeleton className="h-4 w-40 mb-1" />
                <Skeleton className="h-4 w-40 mb-1" />
                <Skeleton className="h-4 w-40 mb-1" />
                <Skeleton className="h-4 w-40" />
              </div>
            </div>

            <Skeleton className="h-1 w-full my-6" />

            <div className="mb-6">
              <Skeleton className="h-5 w-32 mb-4" />
              <div className="rounded-md border">
                <div className="grid grid-cols-12 bg-muted p-4">
                  <Skeleton className="h-4 w-24 col-span-6" />
                  <Skeleton className="h-4 w-16 col-span-2 mx-auto" />
                  <Skeleton className="h-4 w-16 col-span-2 mx-auto" />
                  <Skeleton className="h-4 w-16 col-span-2 ml-auto" />
                </div>
                <div className="p-4">
                  <Skeleton className="h-4 w-full mb-4" />
                  <Skeleton className="h-4 w-full" />
                </div>
              </div>
            </div>

            <div className="flex justify-end">
              <div className="w-64 space-y-2">
                <div className="flex justify-between">
                  <Skeleton className="h-4 w-16" />
                  <Skeleton className="h-4 w-16" />
                </div>
                <div className="flex justify-between">
                  <Skeleton className="h-4 w-16" />
                  <Skeleton className="h-4 w-16" />
                </div>
                <Skeleton className="h-1 w-full" />
                <div className="flex justify-between">
                  <Skeleton className="h-5 w-16" />
                  <Skeleton className="h-5 w-16" />
                </div>
              </div>
            </div>

            <div className="mt-8">
              <Skeleton className="h-4 w-32 mb-2" />
              <Skeleton className="h-4 w-full mb-1" />
              <Skeleton className="h-4 w-full mb-1" />
              <Skeleton className="h-4 w-64 mt-4" />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
