import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import PublishersClient from "./publishers-client";
import { getPublishers } from "@/app/actions/publishers";
import fs from "fs";
import path from "path";

// Mapping for Country to DataForSEO Location Code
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
  const {
    data: { user },
  } = await supabase.auth.getUser();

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
  const formatDate = (date: Date) => date.toISOString().split("T")[0];

  // Load Categories from CSV
  const csvPath = path.join(
    process.cwd(),
    "public",
    "data",
    "domain_categories.csv",
  );
  const csvContent = fs.readFileSync(csvPath, "utf-8");
  const categories = csvContent
    .split("\n")
    .slice(1) // Skip header
    .map((line) => {
      // Simple CSV parse: 10021,"/Apparel"
      const match = line.match(/^"?(\d+)"?,"?(.+?)"?\r?$/);
      if (match) {
        return { id: Number(match[1]), name: match[2].replace(/^"|"$/g, "") };
      }
      return null;
    })
    .filter((c) => c !== null) as { id: number; name: string }[];

  let categoryCode: number | number[] | undefined = undefined;
  let fetchAllFromDB = false;

  if (niche) {
    if (!isNaN(Number(niche))) {
      categoryCode = Number(niche);
    } else {
      // Try to match by name for backward compatibility
      const found = categories.find(
        (c) => c.name === niche || c.name.endsWith("/" + niche),
      );
      if (found) {
        categoryCode = found.id;
      } else {
        fetchAllFromDB = true;
      }
    }
  } else {
    fetchAllFromDB = true;
  }

  let locationCode = 2840;
  if (country && COUNTRY_MAPPING[country]) {
    locationCode = COUNTRY_MAPPING[country];
  }

  let languageCode = "en";
  if (language && LANGUAGE_MAPPING[language]) {
    languageCode = LANGUAGE_MAPPING[language];
  }

  console.log(categoryCode, languageCode, locationCode);

  const publishers = await getPublishers({
    category_code: categoryCode,
    location_code: locationCode,
    language_code: languageCode,
    // Dates removed as they are not supported by DataForSEO Live endpoint
    // first_date: formatDate(oneMonthAgo),
    // second_date: formatDate(now),
    topN: 100,
    fetchAllFromDB,
  });

  console.log(publishers);

  return (
    <PublishersClient initialPublishers={publishers} categories={categories} />
  );
}
