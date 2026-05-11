import { mockProjects } from "./mock-data";

// Mock data for backlinks
export interface Backlink {
  id: string;
  projectId: string;
  publisherName: string;
  publisherId: string; // Added publisherId to link to publisher profile
  publisherUrl: string;
  targetUrl: string;
  anchorText: string;
  dateAdded: string;
  status: "Active" | "Pending" | "Removed" | "Failed";
  doFollow: boolean;
  domainAuthority: number;
  orderId: string; // Added orderId to link to order details
}

// Helper functions

/**
 * Get backlinks for a specific project
 */
export function getBacklinksForProject(projectId: string): Backlink[] {
  return mockBacklinks.filter(backlink => backlink.projectId === projectId);
}

/**
 * Calculate the average domain authority for a project's active backlinks
 */
export function getAverageDA(projectId: string): number {
  const activeBacklinks = mockBacklinks.filter(backlink => backlink.projectId === projectId && backlink.status === "Active");
  if (activeBacklinks.length === 0) return 0;
  
  const totalDA = activeBacklinks.reduce((sum, backlink) => sum + backlink.domainAuthority, 0);
  return Math.round(totalDA / activeBacklinks.length);
}

/**
 * Calculate the percentage of doFollow backlinks for a project's active backlinks
 */
export function getDoFollowPercentage(projectId: string): number {
  const activeBacklinks = mockBacklinks.filter(backlink => backlink.projectId === projectId && backlink.status === "Active");
  if (activeBacklinks.length === 0) return 0;
  
  const doFollowCount = activeBacklinks.filter(backlink => backlink.doFollow).length;
  return Math.round((doFollowCount / activeBacklinks.length) * 100);
}

/**
 * Update the backlinksCount in mockProjects to match the actual count of active backlinks in mockBacklinks
 */
export function syncBacklinkCounts(): void {
  mockProjects.forEach(project => {
    project.backlinksCount = getActiveBacklinksCount(project.id);
  });
}

export const mockBacklinks: Backlink[] = [
  {
    id: "BL-001",
    projectId: "PRJ-001",
    publisherName: "Tech Insights Blog",
    publisherId: "pub-001",
    publisherUrl: "https://techblog.com/gadgets/latest-smartphones",
    targetUrl: "https://techblog.example.com/reviews",
    anchorText: "smartphone reviews",
    dateAdded: "2023-05-20",
    status: "Active",
    doFollow: true,
    domainAuthority: 45,
    orderId: "ORD-001"
  },
  {
    id: "BL-002",
    projectId: "PRJ-001",
    publisherName: "Digital Marketing Hub",
    publisherId: "pub-004",
    publisherUrl: "https://digitalmarketing.com/seo-tips",
    targetUrl: "https://techblog.example.com/seo",
    anchorText: "tech SEO strategies",
    dateAdded: "2023-06-15",
    status: "Active",
    doFollow: true,
    domainAuthority: 52,
    orderId: "ORD-002"
  },
  {
    id: "BL-003",
    projectId: "PRJ-001",
    publisherName: "Gadget Review Zone",
    publisherId: "pub-005",
    publisherUrl: "https://gadgetreview.com/best-tech-2023",
    targetUrl: "https://techblog.example.com/gadgets",
    anchorText: "top tech gadgets",
    dateAdded: "2023-07-10",
    status: "Active",
    doFollow: false,
    domainAuthority: 38,
    orderId: "ORD-003"
  },
  {
    id: "BL-004",
    projectId: "PRJ-001",
    publisherName: "Tech News Daily",
    publisherUrl: "https://technews.com/industry-updates",
    targetUrl: "https://techblog.example.com/news",
    anchorText: "latest tech updates",
    dateAdded: "2023-08-05",
    status: "Pending",
    doFollow: true,
    domainAuthority: 41
  },
  {
    id: "BL-005",
    projectId: "PRJ-001",
    publisherName: "Software Development Journal",
    publisherUrl: "https://devjournal.com/coding-practices",
    targetUrl: "https://techblog.example.com/development",
    anchorText: "coding best practices",
    dateAdded: "2023-08-20",
    status: "Active",
    doFollow: true,
    domainAuthority: 48
  },
  {
    id: "BL-006",
    projectId: "PRJ-002",
    publisherName: "E-commerce Solutions",
    publisherUrl: "https://ecomsolutions.com/online-stores",
    targetUrl: "https://myshop.example.com/products",
    anchorText: "online store solutions",
    dateAdded: "2023-06-10",
    status: "Active",
    doFollow: true,
    domainAuthority: 44
  },
  {
    id: "BL-007",
    projectId: "PRJ-002",
    publisherName: "Retail Technology Today",
    publisherUrl: "https://retailtech.com/payment-systems",
    targetUrl: "https://myshop.example.com/checkout",
    anchorText: "secure payment systems",
    dateAdded: "2023-06-25",
    status: "Active",
    doFollow: true,
    domainAuthority: 39
  },
  {
    id: "BL-008",
    projectId: "PRJ-002",
    publisherName: "Digital Shopping Guide",
    publisherUrl: "https://shoppingguide.com/best-platforms",
    targetUrl: "https://myshop.example.com",
    anchorText: "top e-commerce platform",
    dateAdded: "2023-07-15",
    status: "Active",
    doFollow: false,
    domainAuthority: 36
  },
  {
    id: "BL-009",
    projectId: "PRJ-002",
    publisherName: "Consumer Reviews",
    publisherUrl: "https://consumerreviews.com/online-shopping",
    targetUrl: "https://myshop.example.com/reviews",
    anchorText: "trusted customer reviews",
    dateAdded: "2023-07-30",
    status: "Pending",
    doFollow: true,
    domainAuthority: 50
  },
  {
    id: "BL-010",
    projectId: "PRJ-002",
    publisherName: "Marketing Strategies Blog",
    publisherUrl: "https://marketingblog.com/ecommerce-tips",
    targetUrl: "https://myshop.example.com/blog",
    anchorText: "e-commerce marketing tips",
    dateAdded: "2023-08-10",
    status: "Active",
    doFollow: true,
    domainAuthority: 42
  },
  {
    id: "BL-011",
    projectId: "PRJ-002",
    publisherName: "Business Growth Insights",
    publisherUrl: "https://bizgrowth.com/online-presence",
    targetUrl: "https://myshop.example.com/about",
    anchorText: "successful online business",
    dateAdded: "2023-08-22",
    status: "Active",
    doFollow: true,
    domainAuthority: 45
  },
  {
    id: "BL-012",
    projectId: "PRJ-002",
    publisherName: "E-commerce News",
    publisherUrl: "https://ecommercenews.com/trends-2023",
    targetUrl: "https://myshop.example.com/trends",
    anchorText: "latest shopping trends",
    dateAdded: "2023-08-30",
    status: "Removed",
    doFollow: false,
    domainAuthority: 47
  },
  {
    id: "BL-013",
    projectId: "PRJ-003",
    publisherName: "Travel Enthusiast",
    publisherUrl: "https://travelenthusiast.com/europe-destinations",
    targetUrl: "https://travelstories.example.com/europe",
    anchorText: "European travel destinations",
    dateAdded: "2023-04-10",
    status: "Active",
    doFollow: true,
    domainAuthority: 40
  },
  {
    id: "BL-014",
    projectId: "PRJ-003",
    publisherName: "Adventure Blog",
    publisherUrl: "https://adventureblog.com/hiking-trails",
    targetUrl: "https://travelstories.example.com/hiking",
    anchorText: "best hiking experiences",
    dateAdded: "2023-04-25",
    status: "Active",
    doFollow: true,
    domainAuthority: 38
  },
  {
    id: "BL-015",
    projectId: "PRJ-003",
    publisherName: "Luxury Travel Magazine",
    publisherUrl: "https://luxurytravel.com/accommodations",
    targetUrl: "https://travelstories.example.com/hotels",
    anchorText: "luxury accommodations",
    dateAdded: "2023-05-15",
    status: "Active",
    doFollow: true,
    domainAuthority: 53
  },
  {
    id: "BL-016",
    projectId: "PRJ-003",
    publisherName: "Budget Travel Tips",
    publisherUrl: "https://budgettravel.com/saving-money",
    targetUrl: "https://travelstories.example.com/budget",
    anchorText: "travel on a budget",
    dateAdded: "2023-06-05",
    status: "Active",
    doFollow: false,
    domainAuthority: 35
  },
  {
    id: "BL-017",
    projectId: "PRJ-003",
    publisherName: "Food & Travel",
    publisherUrl: "https://foodtravel.com/culinary-experiences",
    targetUrl: "https://travelstories.example.com/food",
    anchorText: "international culinary experiences",
    dateAdded: "2023-06-20",
    status: "Active",
    doFollow: true,
    domainAuthority: 44
  },
  {
    id: "BL-018",
    projectId: "PRJ-003",
    publisherName: "Travel Photography",
    publisherUrl: "https://travelphotos.com/landscape-tips",
    targetUrl: "https://travelstories.example.com/photography",
    anchorText: "travel photography guides",
    dateAdded: "2023-07-10",
    status: "Pending",
    doFollow: true,
    domainAuthority: 39
  },
  {
    id: "BL-019",
    projectId: "PRJ-003",
    publisherName: "Family Vacation Ideas",
    publisherUrl: "https://familyvacations.com/kid-friendly",
    targetUrl: "https://travelstories.example.com/family",
    anchorText: "family-friendly destinations",
    dateAdded: "2023-07-25",
    status: "Active",
    doFollow: true,
    domainAuthority: 41
  },
  {
    id: "BL-020",
    projectId: "PRJ-003",
    publisherName: "Solo Traveler Network",
    publisherUrl: "https://solotraveler.com/safety-tips",
    targetUrl: "https://travelstories.example.com/solo",
    anchorText: "solo travel safety",
    dateAdded: "2023-08-10",
    status: "Active",
    doFollow: true,
    domainAuthority: 37
  },
  {
    id: "BL-021",
    projectId: "PRJ-003",
    publisherName: "Travel Gear Reviews",
    publisherUrl: "https://travelgear.com/essential-items",
    targetUrl: "https://travelstories.example.com/gear",
    anchorText: "essential travel equipment",
    dateAdded: "2023-08-25",
    status: "Active",
    doFollow: false,
    domainAuthority: 36
  },
  {
    id: "BL-022",
    projectId: "PRJ-003",
    publisherName: "Sustainable Tourism",
    publisherUrl: "https://ecotourism.com/responsible-travel",
    targetUrl: "https://travelstories.example.com/eco",
    anchorText: "eco-friendly travel options",
    dateAdded: "2023-09-05",
    status: "Active",
    doFollow: true,
    domainAuthority: 48
  },
  {
    id: "BL-023",
    projectId: "PRJ-004",
    publisherName: "Web Design Inspiration",
    publisherUrl: "https://designinspiration.com/portfolio-examples",
    targetUrl: "https://johndoe.example.com/portfolio",
    anchorText: "creative portfolio designs",
    dateAdded: "2023-06-15",
    status: "Active",
    doFollow: true,
    domainAuthority: 42
  },
  {
    id: "BL-024",
    projectId: "PRJ-004",
    publisherName: "Freelance Success",
    publisherUrl: "https://freelancesuccess.com/personal-branding",
    targetUrl: "https://johndoe.example.com",
    anchorText: "professional personal brand",
    dateAdded: "2023-07-10",
    status: "Active",
    doFollow: true,
    domainAuthority: 39
  },
  {
    id: "BL-025",
    projectId: "PRJ-004",
    publisherName: "Creative Professionals",
    publisherUrl: "https://creativepros.com/showcase",
    targetUrl: "https://johndoe.example.com/projects",
    anchorText: "innovative design projects",
    dateAdded: "2023-08-05",
    status: "Pending",
    doFollow: false,
    domainAuthority: 36
  }
];

/**
 * Get active backlinks count for a project
 */
export function getActiveBacklinksCount(projectId: string): number {
  return mockBacklinks.filter(backlink => backlink.projectId === projectId && backlink.status === "Active").length;
};

// Initialize the backlink counts
syncBacklinkCounts();