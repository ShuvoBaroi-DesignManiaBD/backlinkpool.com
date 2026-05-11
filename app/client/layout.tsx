import DashboardNav from "@/components/dashboard-nav";
import { DashboardTabs } from "../components/dashboard-tabs";
import ProtectedRoute from "@/components/protected-route";

export default function PublisherLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ProtectedRoute>
      <div className="flex min-h-screen flex-col">
        <DashboardNav />
        <div className="container py-10">
          <div className="flex flex-col space-y-6">
            {/* Dashboard Header */}
            <div className="mb-8">
              <h1 className="text-3xl font-bold">Client Dashboard</h1>
              <p className="text-muted-foreground">
                Find publishers and manage your backlink orders
              </p>
            </div>
            <DashboardTabs />
            {children}
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
