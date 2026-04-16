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
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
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

const DEFAULT_PACKAGES = {
  basic: {
    price: "",
    guestPosts: "1",
    deliveryTime: "2",
    feature: "Publish 1 Guest Post",
  },
  standard: {
    price: "",
    guestPosts: "10",
    deliveryTime: "4",
    feature: "Publish 10 Guest Posts",
  },
  premium: {
    price: "",
    guestPosts: "40",
    deliveryTime: "7",
    feature: "Publish 40 Guest Posts",
  },
};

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
  const [packages, setPackages] = useState(DEFAULT_PACKAGES);
  const [pricingModel, setPricingModel] = useState<"packages" | "single">(
    "single",
  );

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
      [name]: value || "Unknown",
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

  const handlePackageChange = (
    pkg: "basic" | "standard" | "premium",
    field: string,
    value: string,
  ) => {
    setPackages((prev) => ({
      ...prev,
      [pkg]: {
        ...prev[pkg],
        [field]: value,
      },
    }));
  };

  const handleDetailsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate required fields
    if (!formData.name || !formData.niche || !formData.language) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    setCurrentStep(4);
  };

  const handlePackagesSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    let pricingTiers: any[] = [];

    if (pricingModel === "packages") {
      // Validate packages fields are filled
      const isFilled = Object.entries(packages).every(([tier, pkg]) => {
        return (
          pkg.price.trim() !== "" &&
          pkg.guestPosts.trim() !== "" &&
          pkg.deliveryTime.trim() !== "" &&
          pkg.feature.trim() !== ""
        );
      });

      if (!isFilled) {
        toast({
          title: "Validation Error",
          description:
            "Please fill in all fields (Price, Guest Posts, Delivery Time, and Features) for all packages.",
          variant: "destructive",
        });
        return;
      }

      // Validate packages numbers are greater than 0
      const isValidNumbers = Object.entries(packages).every(([tier, pkg]) => {
        const price = Number(pkg.price);
        const guestPosts = Number(pkg.guestPosts);
        const deliveryTime = Number(pkg.deliveryTime);
        return price > 0 && guestPosts > 0 && deliveryTime > 0;
      });

      if (!isValidNumbers) {
        toast({
          title: "Validation Error",
          description:
            "Price, Guest Posts, and Delivery Days must be greater than 0.",
          variant: "destructive",
        });
        return;
      }

      pricingTiers = [
        {
          price: Number(packages.basic.price) || 0,
          currency: "EUR",
          guest_posts: Number(packages.basic.guestPosts) || 0,
          features: [{ value: packages.basic.feature }],
          tier_name: "Basic",
          delivery_time: `${packages.basic.deliveryTime || 0} days`,
        },
        {
          price: Number(packages.standard.price) || 0,
          currency: "EUR",
          guest_posts: Number(packages.standard.guestPosts) || 0,
          features: [{ value: packages.standard.feature }],
          tier_name: "Standard",
          delivery_time: `${packages.standard.deliveryTime || 0} days`,
        },
        {
          price: Number(packages.premium.price) || 0,
          currency: "EUR",
          guest_posts: Number(packages.premium.guestPosts) || 0,
          features: [{ value: packages.premium.feature }],
          tier_name: "Premium",
          delivery_time: `${packages.premium.deliveryTime || 0} days`,
        },
      ];
    } else {
      // Validate single price
      const price = Number(formData.pricePerLink);
      if (!formData.pricePerLink || isNaN(price) || price <= 0) {
        toast({
          title: "Validation Error",
          description: "Please enter a valid price greater than 0.",
          variant: "destructive",
        });
        return;
      }
    }

    setIsLoading(true);

    const result = await createWebsite({
      url: websiteData?.url || formData.url,
      name: formData.name,
      niche: formData.niche,
      country: formData.country,
      language: formData.language,
      pricePerLink:
        pricingModel === "single" ? parseFloat(formData.pricePerLink) : 0,
      description: formData.description,
      domainAuthority: websiteData?.domainAuthority || 0,
      monthlyVisitors: websiteData?.monthlyVisitors || 0,
      backlinks: websiteData?.backlinks || 0,
      spamScore: websiteData?.spamScore || 0,
      pricingTiers: pricingTiers,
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
            <StepperStep
              step={4}
              active={currentStep === 4}
              completed={currentStep > 4}
            >
              <StepperTitle>Pricing Packages</StepperTitle>
              <StepperDescription>Configure offering tiers</StepperDescription>
            </StepperStep>
          </StepperHeader>
        </Stepper>

        <Progress value={(currentStep / 4) * 100} className="mb-8 h-2" />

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
                    {websiteData.spamScore}/100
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
                <div className="grid grid-cols-2 gap-4">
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
                  {/* <div className="space-y-2">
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
                  </div> */}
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
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="country">Country (Optional)</Label>
                    <div className="relative">
                      <div className="flex items-center">
                        <Search className="absolute left-2 h-4 w-4 shrink-0 opacity-50" />
                        <Input
                          id="country"
                          name="country"
                          className="pl-8"
                          placeholder="Search countries..."
                          value={formData.country}
                          defaultValue={"Unknown"}
                          onChange={handleChange}
                          list="country-options"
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
                          required
                          className="pl-8"
                          placeholder="Search languages..."
                          value={formData.language}
                          onChange={handleChange}
                          list="language-options"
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
                Continue
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </CardFooter>
          </Card>
        )}

        {currentStep === 4 && (
          <Card>
            <CardHeader>
              <CardTitle>Pricing Model</CardTitle>
              <CardDescription>
                Choose how you want to price your services.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <RadioGroup
                value={pricingModel}
                onValueChange={(value) =>
                  setPricingModel(value as "packages" | "single")
                }
                className="flex flex-col space-y-3"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="single" id="single" />
                  <Label
                    htmlFor="single"
                    className="font-normal cursor-pointer"
                  >
                    Offer a single price per link
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="packages" id="packages" />
                  <Label
                    htmlFor="packages"
                    className="font-normal cursor-pointer"
                  >
                    Offer multiple packages (Basic, Standard, Premium)
                  </Label>
                </div>                
              </RadioGroup>

              {pricingModel === "packages" ? (
                <div className="overflow-x-auto border rounded-lg">
                  <table className="w-full text-sm text-left">
                    <thead className="text-xs text-muted-foreground uppercase bg-muted/50 border-b">
                      <tr>
                        <th className="px-4 py-3 font-medium">Tier Name</th>
                        <th className="px-4 py-3 font-medium">Guest Posts</th>
                        <th className="px-4 py-3 font-medium">Price (EUR)</th>
                        <th className="px-4 py-3 font-medium">
                          Delivery (Days)
                        </th>
                        <th className="px-4 py-3 font-medium">Features</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {(["basic", "standard", "premium"] as const).map(
                        (tier) => (
                          <tr key={tier} className="bg-white dark:bg-zinc-950">
                            <td className="px-4 py-3 font-medium capitalize whitespace-nowrap">
                              {tier}
                            </td>
                            <td className="px-4 py-3">
                              <Input
                                type="number"
                                placeholder="Posts"
                                className="w-24"
                                min="1"
                                value={packages[tier].guestPosts}
                                onChange={(e) =>
                                  handlePackageChange(
                                    tier,
                                    "guestPosts",
                                    e.target.value,
                                  )
                                }
                              />
                            </td>
                            <td className="px-4 py-3">
                              <Input
                                type="number"
                                placeholder="Price"
                                className="w-24"
                                min="1"
                                value={packages[tier].price}
                                onChange={(e) =>
                                  handlePackageChange(
                                    tier,
                                    "price",
                                    e.target.value,
                                  )
                                }
                              />
                            </td>

                            <td className="px-4 py-3">
                              <Input
                                type="number"
                                placeholder="Days"
                                className="w-24"
                                min="1"
                                value={packages[tier].deliveryTime}
                                onChange={(e) =>
                                  handlePackageChange(
                                    tier,
                                    "deliveryTime",
                                    e.target.value,
                                  )
                                }
                              />
                            </td>
                            <td className="px-4 py-3">
                              <Textarea
                                placeholder="Features description"
                                className="min-h-[60px] text-sm resize-none min-w-[200px]"
                                value={packages[tier].feature}
                                onChange={(e) =>
                                  handlePackageChange(
                                    tier,
                                    "feature",
                                    e.target.value,
                                  )
                                }
                              />
                            </td>
                          </tr>
                        ),
                      )}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="space-y-2">
                  <Label htmlFor="pricePerLink">Price per Link (€)</Label>
                  <Input
                    id="pricePerLink"
                    name="pricePerLink"
                    type="number"
                    min="1"
                    placeholder="e.g. 50"
                    value={formData.pricePerLink}
                    onChange={(e) => {
                      const val = e.target.value;
                      // Only allow numbers
                      if (val === "" || /^\d+$/.test(val)) {
                        setFormData((prev) => ({ ...prev, pricePerLink: val }));
                      }
                    }}
                    required
                  />
                  <p className="text-xs text-muted-foreground">
                    Enter the fixed price in EUR for a single guest post link.
                  </p>
                </div>
              )}
            </CardContent>
            <CardFooter className="flex justify-between">
              <Button
                variant="outline"
                onClick={goToPreviousStep}
                disabled={isLoading}
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back
              </Button>
              <Button onClick={handlePackagesSubmit} disabled={isLoading}>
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
