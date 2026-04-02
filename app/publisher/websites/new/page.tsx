"use client";

import type React from "react";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Globe,
  Loader2,
  Search,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/components/auth-provider";
import { PageLayout } from "@/components/page-layout";
import {
  Stepper,
  StepperContent,
  StepperDescription,
  StepperFooter,
  StepperHeader,
  StepperStep,
  StepperTitle,
} from "@/components/ui/stepper";
import { Progress } from "@/components/ui/progress";
import { analyzeDomainDAandSpam } from "@/app/actions/analyze-domain";
import { createWebsite } from "@/app/actions/websites";
import { formatCompactNumber } from "@/lib/utils";

// List of countries for the dropdown
const countries = [
  "Afghanistan",
  "Albania",
  "Algeria",
  "Andorra",
  "Angola",
  "Antigua and Barbuda",
  "Argentina",
  "Armenia",
  "Australia",
  "Austria",
  "Azerbaijan",
  "Bahamas",
  "Bahrain",
  "Bangladesh",
  "Barbados",
  "Belarus",
  "Belgium",
  "Belize",
  "Benin",
  "Bhutan",
  "Bolivia",
  "Bosnia and Herzegovina",
  "Botswana",
  "Brazil",
  "Brunei",
  "Bulgaria",
  "Burkina Faso",
  "Burundi",
  "Cabo Verde",
  "Cambodia",
  "Cameroon",
  "Canada",
  "Central African Republic",
  "Chad",
  "Chile",
  "China",
  "Colombia",
  "Comoros",
  "Congo (Congo-Brazzaville)",
  "Costa Rica",
  "Croatia",
  "Cuba",
  "Cyprus",
  "Czechia (Czech Republic)",
  "Denmark",
  "Djibouti",
  "Dominica",
  "Dominican Republic",
  "Ecuador",
  "Egypt",
  "El Salvador",
  "Equatorial Guinea",
  "Eritrea",
  "Estonia",
  "Eswatini",
  "Ethiopia",
  "Fiji",
  "Finland",
  "France",
  "Gabon",
  "Gambia",
  "Georgia",
  "Germany",
  "Ghana",
  "Greece",
  "Grenada",
  "Guatemala",
  "Guinea",
  "Guinea-Bissau",
  "Guyana",
  "Haiti",
  "Holy See",
  "Honduras",
  "Hungary",
  "Iceland",
  "India",
  "Indonesia",
  "Iran",
  "Iraq",
  "Ireland",
  "Israel",
  "Italy",
  "Jamaica",
  "Japan",
  "Jordan",
  "Kazakhstan",
  "Kenya",
  "Kiribati",
  "Kuwait",
  "Kyrgyzstan",
  "Laos",
  "Latvia",
  "Lebanon",
  "Lesotho",
  "Liberia",
  "Libya",
  "Liechtenstein",
  "Lithuania",
  "Luxembourg",
  "Madagascar",
  "Malawi",
  "Malaysia",
  "Maldives",
  "Mali",
  "Malta",
  "Marshall Islands",
  "Mauritania",
  "Mauritius",
  "Mexico",
  "Micronesia",
  "Moldova",
  "Monaco",
  "Mongolia",
  "Montenegro",
  "Morocco",
  "Mozambique",
  "Myanmar",
  "Namibia",
  "Nauru",
  "Nepal",
  "Netherlands",
  "New Zealand",
  "Nicaragua",
  "Niger",
  "Nigeria",
  "North Korea",
  "North Macedonia",
  "Norway",
  "Oman",
  "Pakistan",
  "Palau",
  "Palestine State",
  "Panama",
  "Papua New Guinea",
  "Paraguay",
  "Peru",
  "Philippines",
  "Poland",
  "Portugal",
  "Qatar",
  "Romania",
  "Russia",
  "Rwanda",
  "Saint Kitts and Nevis",
  "Saint Lucia",
  "Saint Vincent and the Grenadines",
  "Samoa",
  "San Marino",
  "Sao Tome and Principe",
  "Saudi Arabia",
  "Senegal",
  "Serbia",
  "Seychelles",
  "Sierra Leone",
  "Singapore",
  "Slovakia",
  "Slovenia",
  "Solomon Islands",
  "Somalia",
  "South Africa",
  "South Korea",
  "South Sudan",
  "Spain",
  "Sri Lanka",
  "Sudan",
  "Suriname",
  "Sweden",
  "Switzerland",
  "Syria",
  "Tajikistan",
  "Tanzania",
  "Thailand",
  "Timor-Leste",
  "Togo",
  "Tonga",
  "Trinidad and Tobago",
  "Tunisia",
  "Turkey",
  "Turkmenistan",
  "Tuvalu",
  "Uganda",
  "Ukraine",
  "United Arab Emirates",
  "United Kingdom",
  "United States of America",
  "Uruguay",
  "Uzbekistan",
  "Vanuatu",
  "Venezuela",
  "Vietnam",
  "Yemen",
  "Zambia",
  "Zimbabwe",
];

// List of languages for the dropdown
const languages = [
  "Afrikaans",
  "Albanian",
  "Amharic",
  "Arabic",
  "Armenian",
  "Azerbaijani",
  "Basque",
  "Belarusian",
  "Bengali",
  "Bosnian",
  "Bulgarian",
  "Burmese",
  "Catalan",
  "Cebuano",
  "Chichewa",
  "Chinese (Simplified)",
  "Chinese (Traditional)",
  "Corsican",
  "Croatian",
  "Czech",
  "Danish",
  "Dutch",
  "English",
  "Esperanto",
  "Estonian",
  "Filipino",
  "Finnish",
  "French",
  "Frisian",
  "Galician",
  "Georgian",
  "German",
  "Greek",
  "Gujarati",
  "Haitian Creole",
  "Hausa",
  "Hawaiian",
  "Hebrew",
  "Hindi",
  "Hmong",
  "Hungarian",
  "Icelandic",
  "Igbo",
  "Indonesian",
  "Irish",
  "Italian",
  "Japanese",
  "Javanese",
  "Kannada",
  "Kazakh",
  "Khmer",
  "Kinyarwanda",
  "Korean",
  "Kurdish",
  "Kyrgyz",
  "Lao",
  "Latin",
  "Latvian",
  "Lithuanian",
  "Luxembourgish",
  "Macedonian",
  "Malagasy",
  "Malay",
  "Malayalam",
  "Maltese",
  "Maori",
  "Marathi",
  "Mongolian",
  "Nepali",
  "Norwegian",
  "Odia",
  "Pashto",
  "Persian",
  "Polish",
  "Portuguese",
  "Punjabi",
  "Romanian",
  "Russian",
  "Samoan",
  "Scots Gaelic",
  "Serbian",
  "Sesotho",
  "Shona",
  "Sindhi",
  "Sinhala",
  "Slovak",
  "Slovenian",
  "Somali",
  "Spanish",
  "Sundanese",
  "Swahili",
  "Swedish",
  "Tajik",
  "Tamil",
  "Tatar",
  "Telugu",
  "Thai",
  "Turkish",
  "Turkmen",
  "Ukrainian",
  "Urdu",
  "Uyghur",
  "Uzbek",
  "Vietnamese",
  "Welsh",
  "Xhosa",
  "Yiddish",
  "Yoruba",
  "Zulu",
];

// List of niches for the dropdown
const niches = [
  "Technology",
  "Health",
  "Finance",
  "Travel",
  "Food",
  "Fashion",
  "Sports",
  "Entertainment",
  "Education",
  "Business",
  "Lifestyle",
  "Home & Garden",
  "Art",
  "Cryptocurrency",
  "Parenting",
  "Music",
  "Pets",
  "Automotive",
  "Real Estate",
  "Marketing",
  "Science",
  "Gaming",
  "Other",
];

export default function AddWebsitePage() {
  const { user } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [websiteData, setWebsiteData] = useState<any>(null);
  const [formData, setFormData] = useState({
    url: "",
    name: "",
    niche: "",
    country: "",
    language: "",
    pricePerLink: "",
    description: "",
  });

  console.log("website==>", websiteData);

  if (!user || user.role !== "publisher") {
    return (
      <div className="flex h-screen items-center justify-center">
        <p>You don't have access to this page. Please login as a publisher.</p>
      </div>
    );
  }

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleUrlSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.url) {
      toast({
        title: "URL Required",
        description: "Please enter a website URL to continue.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      let domain = formData.url;
      // Clean up URL to extract domain if user entered full URL
      try {
        if (!domain.startsWith("http")) {
          domain = "https://" + domain;
        }
        const urlObj = new URL(domain);
        domain = urlObj.hostname;
        console.log(domain);
      } catch (e) {
        // use as is if parsing fails
        domain = formData.url.replace(/^https?:\/\//, "").split("/")[0];
      }

      // Analyze the website URL
      const websiteAnalysis = await analyzeDomainDAandSpam(domain);

      setWebsiteData({
        ...websiteAnalysis,
        backlinks: websiteAnalysis.backlinksCount || 0,
        monthlyVisitors: websiteAnalysis.monthlyVisitors || 0, // Not provided by DataForSEO backlinks summary
        domainAge: websiteAnalysis.domainAge || 0, // Not provided by DataForSEO backlinks summary
      });
      setCurrentStep(2);
    } catch (error) {
      toast({
        title: "Analysis Failed",
        description: "Failed to analyze the website. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDetailsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate required fields
    if (
      !formData.name ||
      !formData.niche ||
      !formData.country ||
      !formData.language ||
      !formData.pricePerLink
    ) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);

    const result = await createWebsite({
      url: websiteData?.url || formData.url,
      name: formData.name,
      niche: formData.niche,
      country: formData.country,
      language: formData.language,
      pricePerLink: parseFloat(formData.pricePerLink),
      description: formData.description,
      domainAuthority: websiteData?.domainAuthority || 0,
      monthlyVisitors: websiteData?.monthlyVisitors || 0,
      backlinks: websiteData?.backlinks || 0,
      spamScore: websiteData?.spamScore || 0,
    });

    if (result.error) {
      toast({
        title: "Error",
        description: result.error,
        variant: "destructive",
      });
      setIsLoading(false);
      return;
    }

    toast({
      title: "Website Added",
      description: "Your website has been submitted for review.",
    });

    setIsLoading(false);
    router.push("/publisher/websites");
  };

  const goToNextStep = () => {
    setCurrentStep(currentStep + 1);
  };

  const goToPreviousStep = () => {
    setCurrentStep(currentStep - 1);
  };

  return (
    <PageLayout isHeader={false} className="-mt-8">
      <div className="">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Add New Website</h1>
          <p className="text-muted-foreground">
            Submit a new website or subdirectory for approval
          </p>
        </div>

        <Stepper className="mb-8">
          <StepperHeader>
            <StepperStep
              step={1}
              active={currentStep === 1}
              completed={currentStep > 1}
            >
              <StepperTitle>Website URL</StepperTitle>
              <StepperDescription>Enter your website URL</StepperDescription>
            </StepperStep>
            <StepperStep
              step={2}
              active={currentStep === 2}
              completed={currentStep > 2}
            >
              <StepperTitle>Website Analysis</StepperTitle>
              <StepperDescription>Review website metrics</StepperDescription>
            </StepperStep>
            <StepperStep
              step={3}
              active={currentStep === 3}
              completed={currentStep > 3}
            >
              <StepperTitle>Website Details</StepperTitle>
              <StepperDescription>
                Complete website information
              </StepperDescription>
            </StepperStep>
          </StepperHeader>
        </Stepper>

        <Progress value={(currentStep / 3) * 100} className="mb-8 h-2" />

        {currentStep === 1 && (
          <Card>
            <CardHeader>
              <CardTitle>Enter Website URL</CardTitle>
              <CardDescription>
                Enter the URL of the website or subdirectory you want to add.
                For large portals, we recommend adding specific subdirectories
                (e.g., domain.com/travel/).
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form
                id="urlForm"
                onSubmit={handleUrlSubmit}
                className="space-y-4"
              >
                <div className="space-y-2">
                  <Label htmlFor="url">Website URL</Label>
                  <div className="flex items-center space-x-2">
                    <div className="relative flex-1">
                      <Globe className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="url"
                        name="url"
                        className="pl-9"
                        placeholder="e.g. techblog.com/gadgets"
                        value={formData.url}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    For large portals, add specific subdirectories for better
                    targeting
                  </p>
                </div>
              </form>
            </CardContent>
            <CardFooter>
              <Button type="submit" form="urlForm" disabled={isLoading}>
                {isLoading ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <ArrowRight className="mr-2 h-4 w-4" />
                )}
                {isLoading ? "Analyzing..." : "Analyze Website"}
              </Button>
            </CardFooter>
          </Card>
        )}

        {currentStep === 2 && websiteData && (
          <Card>
            <CardHeader>
              <CardTitle>Website Analysis Results</CardTitle>
              <CardDescription>
                Review the metrics for {formData.url}. These metrics will be
                visible to potential clients.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2 p-4 border rounded-lg">
                  <p className="text-sm font-medium text-muted-foreground">
                    Domain Authority
                  </p>
                  <p className="text-2xl font-bold">
                    {websiteData.domainAuthority}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Higher scores indicate stronger authority
                  </p>
                </div>

                <div className="space-y-2 p-4 border rounded-lg">
                  <p className="text-sm font-medium text-muted-foreground">
                    Spam Score
                  </p>
                  <p className="text-2xl font-bold">
                    {websiteData.spamScore}/10
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Lower scores are better
                  </p>
                </div>

                <div className="space-y-2 p-4 border rounded-lg">
                  <p className="text-sm font-medium text-muted-foreground">
                    Monthly Visitors
                  </p>
                  <p className="text-2xl font-bold">
                    {formatCompactNumber(websiteData.monthlyVisitors)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Estimated monthly traffic
                  </p>
                </div>

                <div className="space-y-2 p-4 border rounded-lg">
                  <p className="text-sm font-medium text-muted-foreground">
                    Backlinks
                  </p>
                  <p className="text-2xl font-bold">
                    {formatCompactNumber(websiteData.backlinks)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Total backlinks to your domain
                  </p>
                </div>

                <div className="space-y-2 p-4 border rounded-lg">
                  <p className="text-sm font-medium text-muted-foreground">
                    Domain Age
                  </p>
                  <p className="text-2xl font-bold">
                    {websiteData.domainAge > 0
                      ? websiteData.domainAge
                      : "Unknown"}{" "}
                    years
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Older domains typically have more authority
                  </p>
                </div>

                <div className="space-y-2 p-4 border rounded-lg">
                  <p className="text-sm font-medium text-muted-foreground">
                    URL
                  </p>
                  <p className="text-sm font-medium truncate">
                    {websiteData.url}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Verified and valid URL
                  </p>
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex justify-between">
              <Button variant="outline" onClick={goToPreviousStep}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back
              </Button>
              <Button onClick={goToNextStep}>
                Continue
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </CardFooter>
          </Card>
        )}

        {currentStep === 3 && (
          <Card>
            <CardHeader>
              <CardTitle>Complete Website Details</CardTitle>
              <CardDescription>
                Provide additional information about your website to help
                clients find it.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form
                id="detailsForm"
                className="space-y-4"
                onSubmit={handleDetailsSubmit}
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Website/Section Name</Label>
                    <Input
                      id="name"
                      name="name"
                      placeholder="e.g. Tech Insights - Gadgets"
                      value={formData.name}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="pricePerLink">Price per Link (€)</Label>
                    <Input
                      id="pricePerLink"
                      name="pricePerLink"
                      type="number"
                      placeholder="e.g. 50"
                      value={formData.pricePerLink}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="niche">Niche</Label>
                  <select
                    id="niche"
                    name="niche"
                    className="w-full rounded-md border border-input bg-background px-3 py-2"
                    value={formData.niche}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select a niche</option>
                    {niches.map((niche) => (
                      <option key={niche} value={niche}>
                        {niche}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="country">Country</Label>
                    <div className="relative">
                      <div className="flex items-center">
                        <Search className="absolute left-2 h-4 w-4 shrink-0 opacity-50" />
                        <Input
                          id="country"
                          name="country"
                          className="pl-8"
                          placeholder="Search countries..."
                          value={formData.country}
                          onChange={handleChange}
                          list="country-options"
                          required
                        />
                      </div>
                      <datalist id="country-options">
                        {countries.map((country) => (
                          <option key={country} value={country} />
                        ))}
                      </datalist>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="language">Language</Label>
                    <div className="relative">
                      <div className="flex items-center">
                        <Search className="absolute left-2 h-4 w-4 shrink-0 opacity-50" />
                        <Input
                          id="language"
                          name="language"
                          className="pl-8"
                          placeholder="Search languages..."
                          value={formData.language}
                          onChange={handleChange}
                          list="language-options"
                          required
                        />
                      </div>
                      <datalist id="language-options">
                        {languages.map((language) => (
                          <option key={language} value={language} />
                        ))}
                      </datalist>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Website Description</Label>
                  <Textarea
                    id="description"
                    name="description"
                    placeholder="Brief description of the website or section..."
                    rows={3}
                    value={formData.description}
                    onChange={handleChange}
                    required
                  />
                </div>
              </form>
            </CardContent>
            <CardFooter className="flex justify-between">
              <Button variant="outline" onClick={goToPreviousStep}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back
              </Button>
              <Button type="submit" form="detailsForm" disabled={isLoading}>
                {isLoading ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Check className="mr-2 h-4 w-4" />
                )}
                {isLoading ? "Submitting..." : "Submit Website"}
              </Button>
            </CardFooter>
          </Card>
        )}
      </div>
    </PageLayout>
  );
}
