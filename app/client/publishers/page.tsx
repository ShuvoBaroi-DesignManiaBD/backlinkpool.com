import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import PublishersClient from "./publishers-client";
import { getPublishers } from "@/app/actions/publishers";

// Mapping for Niche to DataForSEO Category Code (Server side reuse)
const NICHE_MAPPING: Record<string, number> = {
  Technology: 13420,
  Health: 13423,
  Finance: 13422,
  Travel: 13421,
  Food: 13423,
  Marketing: 13418,
  Fashion: 13424,
  Sports: 13421,
  Environment: 13418,
  Business: 13418,
};

const COUNTRY_MAPPING: Record<string, number> = {
  USA: 2840,
  UK: 2826,
  Canada: 2124,
  Australia: 2036,
  Germany: 2276,
  Italy: 2380,
  Japan: 2392,
  Spain: 2724,
  France: 2250,
  Sweden: 2752,
  Netherlands: 2528,
};

const LANGUAGE_MAPPING: Record<string, string> = {
  English: "en",
  Spanish: "es",
  French: "fr",
  German: "de",
  Italian: "it",
  Swedish: "sv",
  Dutch: "nl",
};

export default async function PublishersPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  const resolvedParams = await searchParams;
  const niche = resolvedParams.niche as string;
  const country = resolvedParams.country as string;
  const language = resolvedParams.language as string;

  const now = new Date();
  const oneMonthAgo = new Date();
  oneMonthAgo.setMonth(now.getMonth() - 1);
  const formatDate = (date: Date) => date.toISOString().split('T')[0];

  let categoryCode: number | number[] = 13418;
  if (niche && NICHE_MAPPING[niche]) {
    categoryCode = NICHE_MAPPING[niche];
  } else {
    categoryCode = [13418, 13420, 13422, 13423];
  }

  let locationCode = 2840;
  if (country && COUNTRY_MAPPING[country]) {
    locationCode = COUNTRY_MAPPING[country];
  }

  let languageCode = "en";
  if (language && LANGUAGE_MAPPING[language]) {
    languageCode = LANGUAGE_MAPPING[language];
  }

  const publishers = await getPublishers({
    category_code: categoryCode,
    location_code: locationCode,
    language_code: languageCode,
    first_date: formatDate(oneMonthAgo),
    second_date: formatDate(now),
    topN: 100
  });

  return <PublishersClient initialPublishers={publishers} />;
}
