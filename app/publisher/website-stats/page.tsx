import { redirect } from "next/navigation";
import { WebsiteStats } from "../components/website-stats";
import { getPublisherWebsites } from "@/app/actions/websites";
import { PageLayout } from "@/components/page-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function WebsiteStatsPage(props: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const searchParams = await props.searchParams;
  const websiteId = searchParams?.websiteId as string | undefined;

  const { websites, error } = await getPublisherWebsites();

  if (error || !websites) {
    return (
      <PageLayout isHeader={false} className="-mt-4">
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Website Stats</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-red-500">Failed to load websites: {error}</p>
            </CardContent>
          </Card>
        </div>
      </PageLayout>
    );
  }

  // Automatically redirect to the first website if no websiteId is provided
  if (!websiteId && websites.length > 0) {
    redirect(`/publisher/website-stats?websiteId=${websites[0].id}`);
  }

  // Find the selected website
  const selectedWebsite = websiteId
    ? websites.find((w) => w.id === websiteId)
    : websites.length > 0
      ? websites[0]
      : null;

  return (
    <PageLayout isHeader={false} className="-mt-4">
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Website Stats</CardTitle>
          </CardHeader>
          <CardContent>
            <WebsiteStats website={selectedWebsite} />
          </CardContent>
        </Card>
      </div>
    </PageLayout>
  );
}
