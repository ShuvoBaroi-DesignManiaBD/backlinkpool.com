export interface Website {
  id: string;
  url: string;
  name: string;
  niche: string;
  country: string;
  language: string;
  domainAuthority: number;
  spamScore: number;
  pricePerLink: number;
  ordersCompleted: number;
  status: "Active" | "Pending" | "Inactive";
  description?: string;
  monthlyVisitors?: number;
  backlinks?: number;
}

// New Project interface for client projects
export interface Project {
  id: string;
  name: string;
  domain: string;
  description?: string;
  createdAt: string;
  domainAuthority: number;
  initialDomainAuthority: number;
  spamScore: number;
  backlinksCount: number;
  status: "Active" | "Paused" | "Completed";
  // Track domain authority history for KPI
  domainAuthorityHistory: {
    date: string;
    value: number;
  }[];
}

export const mockWebsites: Website[] = [
  {
    id: "WEB-001",
    url: "techblog.com/gadgets",
    name: "Tech Insights - Gadgets",
    niche: "Technology",
    country: "USA",
    language: "English",
    domainAuthority: 45,
    spamScore: 2,
    pricePerLink: 50,
    ordersCompleted: 2,
    status: "Active",
  },
  {
    id: "WEB-002",
    url: "techblog.com/software",
    name: "Tech Insights - Software",
    niche: "Technology",
    country: "USA",
    language: "English",
    domainAuthority: 45,
    spamScore: 2,
    pricePerLink: 55,
    ordersCompleted: 0,
    status: "Active",
  },
  {
    id: "WEB-003",
    url: "healthportal.com/nutrition",
    name: "Health Portal - Nutrition",
    niche: "Health",
    country: "USA",
    language: "English",
    domainAuthority: 38,
    spamScore: 1,
    pricePerLink: 45,
    ordersCompleted: 0,
    status: "Pending",
  },
  {
    id: "WEB-004",
    url: "travelguide.com/europe",
    name: "Travel Guide - Europe",
    niche: "Travel",
    country: "UK",
    language: "English",
    domainAuthority: 52,
    spamScore: 1,
    pricePerLink: 65,
    ordersCompleted: 5,
    status: "Active",
  },
  {
    id: "WEB-005",
    url: "foodblog.com/recipes",
    name: "Food Blog - Recipes",
    niche: "Food",
    country: "Canada",
    language: "English",
    domainAuthority: 41,
    spamScore: 2,
    pricePerLink: 48,
    ordersCompleted: 3,
    status: "Active",
  },
  {
    id: "WEB-006",
    url: "fitnesshub.com/workout",
    name: "Fitness Hub - Workout",
    niche: "Health",
    country: "Australia",
    language: "English",
    domainAuthority: 39,
    spamScore: 1,
    pricePerLink: 42,
    ordersCompleted: 1,
    status: "Active",
  },
  {
    id: "WEB-007",
    url: "petcare.com/dogs",
    name: "Pet Care - Dogs",
    niche: "Pets",
    country: "USA",
    language: "English",
    domainAuthority: 44,
    spamScore: 2,
    pricePerLink: 51,
    ordersCompleted: 4,
    status: "Active",
  },
  {
    id: "WEB-008",
    url: "fashionblog.com/trends",
    name: "Fashion Blog - Trends",
    niche: "Fashion",
    country: "France",
    language: "English",
    domainAuthority: 48,
    spamScore: 1,
    pricePerLink: 58,
    ordersCompleted: 6,
    status: "Active",
  },
  {
    id: "WEB-009",
    url: "gardening.com/tips",
    name: "Gardening Tips",
    niche: "Home & Garden",
    country: "UK",
    language: "English",
    domainAuthority: 36,
    spamScore: 1,
    pricePerLink: 40,
    ordersCompleted: 2,
    status: "Active",
  },
  {
    id: "WEB-010",
    url: "digitalart.com/tutorials",
    name: "Digital Art Tutorials",
    niche: "Art",
    country: "USA",
    language: "English",
    domainAuthority: 42,
    spamScore: 2,
    pricePerLink: 47,
    ordersCompleted: 3,
    status: "Pending",
  },
  {
    id: "WEB-011",
    url: "cryptonews.com/bitcoin",
    name: "Crypto News - Bitcoin",
    niche: "Cryptocurrency",
    country: "Singapore",
    language: "English",
    domainAuthority: 50,
    spamScore: 2,
    pricePerLink: 70,
    ordersCompleted: 8,
    status: "Active",
  },
  {
    id: "WEB-012",
    url: "parentingguide.com/tips",
    name: "Parenting Guide",
    niche: "Parenting",
    country: "Canada",
    language: "English",
    domainAuthority: 43,
    spamScore: 1,
    pricePerLink: 49,
    ordersCompleted: 4,
    status: "Active",
  },
  {
    id: "WEB-013",
    url: "musicblog.com/reviews",
    name: "Music Blog - Reviews",
    niche: "Music",
    country: "USA",
    language: "English",
    domainAuthority: 46,
    spamScore: 2,
    pricePerLink: 53,
    ordersCompleted: 5,
    status: "Active",
  },
];

// Mock data for client projects
export const mockProjects: Project[] = [
  {
    id: "PRJ-001",
    name: "Tech Blog SEO",
    domain: "techblog.example.com",
    description: "Improving domain authority for our tech blog",
    createdAt: "2023-04-15",
    domainAuthority: 32,
    initialDomainAuthority: 25,
    spamScore: 1,
    backlinksCount: 5,
    status: "Active",
    domainAuthorityHistory: [
      { date: "2023-04-15", value: 25 },
      { date: "2023-05-15", value: 27 },
      { date: "2023-06-15", value: 29 },
      { date: "2023-07-15", value: 32 }
    ]
  },
  {
    id: "PRJ-002",
    name: "E-commerce Website",
    domain: "myshop.example.com",
    description: "Building backlinks for our online store",
    createdAt: "2023-05-20",
    domainAuthority: 41,
    initialDomainAuthority: 38,
    spamScore: 2,
    backlinksCount: 8,
    status: "Active",
    domainAuthorityHistory: [
      { date: "2023-05-20", value: 38 },
      { date: "2023-06-20", value: 39 },
      { date: "2023-07-20", value: 41 }
    ]
  },
  {
    id: "PRJ-003",
    name: "Travel Blog",
    domain: "travelstories.example.com",
    description: "Increasing visibility for travel content",
    createdAt: "2023-03-10",
    domainAuthority: 35,
    initialDomainAuthority: 30,
    spamScore: 1,
    backlinksCount: 12,
    status: "Active",
    domainAuthorityHistory: [
      { date: "2023-03-10", value: 30 },
      { date: "2023-04-10", value: 31 },
      { date: "2023-05-10", value: 33 },
      { date: "2023-06-10", value: 34 },
      { date: "2023-07-10", value: 35 }
    ]
  },
  {
    id: "PRJ-004",
    name: "Personal Portfolio",
    domain: "johndoe.example.com",
    description: "Building authority for personal brand",
    createdAt: "2023-06-05",
    domainAuthority: 22,
    initialDomainAuthority: 18,
    spamScore: 0,
    backlinksCount: 3,
    status: "Active",
    domainAuthorityHistory: [
      { date: "2023-06-05", value: 18 },
      { date: "2023-07-05", value: 22 }
    ]
  }
];
