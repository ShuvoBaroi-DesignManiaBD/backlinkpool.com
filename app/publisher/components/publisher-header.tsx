import { getPublisherWebsites } from "@/app/actions/websites";
import { PublisherHeaderClient } from "./publisher-header-client";

export async function PublisherHeader() {
  const result = await getPublisherWebsites();
  const websites = result?.websites || [];

  return <PublisherHeaderClient websites={websites} />;
}
