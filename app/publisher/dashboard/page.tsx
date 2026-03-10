/**
 * Publisher Dashboard Page Component
 *
 * This is the main dashboard for publishers who want to sell backlinks.
 * It provides:
 * - Overview of earnings and website performance
 * - Website management and statistics
 * - Order tracking and management
 * - Payment history and processing
 *
 * The dashboard uses a responsive grid layout with animated cards
 * and includes mock data for demonstration purposes.
 *
 * @file app/publisher/dashboard/page.tsx
 * @author Backlink Market
 */

"use client";

import type React from "react";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  DollarSign,
  LinkIcon,
  Package,
  Plus,
  Globe,
  Search,
  BarChart3,
  TrendingUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/components/auth-provider";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { motion } from "framer-motion";
import { AnimatedCard } from "@/components/animated-layout";
import { staggerContainer } from "@/lib/animations";
import { useRouter } from "next/navigation";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend } from "recharts";
import { generateChartData } from "@/lib/chart-utils";

/**
 * Mock data for publisher's websites
 * @type {Array<Object>}
 */
const mockWebsites = [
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

/**
 * Mock data for publisher's orders
 * @type {Array<Object>}
 */
const mockOrders = [
  {
    id: "ORD-001",
    clientId: "Digi46541",
    websiteId: "WEB-001",
    websiteName: "Tech Insights - Gadgets",
    status: "Processing",
    date: "15 Mar, 2023",
    deadline: "25 Mar, 2023",
    price: 50,
    contentStatus: "Writing in progress",
  },
  {
    id: "ORD-002",
    clientId: "Tech78932",
    websiteId: "WEB-001",
    websiteName: "Tech Insights - Gadgets",
    status: "Ready to Publish",
    date: "12 Mar, 2023",
    deadline: "22 Mar, 2023",
    price: 50,
    contentStatus: "Ready for review",
  },
  {
    id: "ORD-003",
    clientId: "SEO12345",
    websiteId: "WEB-001",
    websiteName: "Tech Insights - Gadgets",
    status: "Published",
    date: "10 Mar, 2023",
    deadline: "20 Mar, 2023",
    price: 50,
    contentStatus: "Published",
  },
  {
    id: "ORD-004",
    clientId: "Link98765",
    websiteId: "WEB-001",
    websiteName: "Tech Insights - Gadgets",
    status: "Published",
    date: "05 Mar, 2023",
    deadline: "15 Mar, 2023",
    price: 50,
    contentStatus: "Published",
  },
];

/**
 * Mock data for publisher's payments
 * @type {Array<Object>}
 */
const mockPayments = [
  {
    id: "PAY-001",
    amount: 50,
    date: "10 Mar, 2023",
    status: "Paid",
    orderId: "ORD-003",
    invoiceNumber: "INV-2023-001",
  },
  {
    id: "PAY-002",
    amount: 50,
    date: "05 Mar, 2023",
    status: "Paid",
    orderId: "ORD-004",
    invoiceNumber: "INV-2023-002",
  },
];

/**
 * Publisher Dashboard Component
 *
 * Provides a comprehensive dashboard for publishers to:
 * - View earnings and performance metrics
 * - Manage websites and track their statistics
 * - Monitor orders and their status
 * - Track payments and revenue
 *
 * Features:
 * - Responsive grid layout with animated cards
 * - Website selection and filtering
 * - Order management and tracking
 * - Payment history and processing
 * - Access control for publisher role
 *
 * @returns {JSX.Element} Publisher dashboard component
 */
export default function PublisherDashboard() {
  // Get user data from auth context
  const { user } = useAuth();
  const router = useRouter();

  // State declarations - group all useState hooks together
  const [hasAccess, setHasAccess] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [selectedWebsite, setSelectedWebsite] = useState<string | null>(null);
  const [websiteSearchTerm, setWebsiteSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredOrders, setFilteredOrders] = useState(mockOrders);
  const [filteredPayments, setFilteredPayments] = useState(mockPayments);
  const [filters, setFilters] = useState({
    status: "",
    website: "",
    dateFrom: "",
    dateTo: "",
    search: searchTerm,
  });
  const [paymentFilters, setPaymentFilters] = useState({
    status: "",
    dateFrom: "",
    dateTo: "",
    search: "",
  });

  // Constants
  const itemsPerPage = 5;

  /**
   * Filter websites based on search term
   * @returns {Array<Object>} Filtered websites
   */
  const filteredWebsites = mockWebsites.filter(
    (website) =>
      website.name.toLowerCase().includes(websiteSearchTerm.toLowerCase()) ||
      website.url.toLowerCase().includes(websiteSearchTerm.toLowerCase()) ||
      website.niche.toLowerCase().includes(websiteSearchTerm.toLowerCase())
  );

  // Calculate pagination
  const totalPages = Math.ceil(filteredWebsites.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedWebsites = filteredWebsites.slice(startIndex, endIndex);

  // Get selected website details
  const websiteDetails = selectedWebsite
    ? mockWebsites.find((w) => w.id === selectedWebsite)
    : mockWebsites[0];

  // useEffect hooks
  useEffect(() => {
    const savedWebsite = localStorage.getItem("selectedWebsite");
    if (savedWebsite) {
      setSelectedWebsite(savedWebsite);
    }
  }, []);

  useEffect(() => {
    if (user && user.role === "publisher") {
      setHasAccess(true);
    } else {
      setHasAccess(false);
    }
  }, [user]);

  /**
   * Apply filters to orders based on search term and filter criteria
   * @returns {void}
   */
  const applyFilters = useCallback(() => {
    const filtered = mockOrders.filter((order) => {
      const searchLower = filters.search.toLowerCase();
      const matchesSearch =
        !filters.search ||
        order.id.toLowerCase().includes(searchLower) ||
        order.clientId.toLowerCase().includes(searchLower) ||
        order.websiteName.toLowerCase().includes(searchLower) ||
        order.date.toLowerCase().includes(searchLower) ||
        order.deadline.toLowerCase().includes(searchLower) ||
        order.status.toLowerCase().includes(searchLower);

      const matchesStatus = !filters.status || order.status === filters.status;
      const matchesWebsite =
        !filters.website || order.websiteId === filters.website;
      let matchesDateRange = true;

      if (filters.dateFrom) {
        const fromDate = new Date(filters.dateFrom);
        const orderDate = new Date(
          order.date.replace(/(\d+) ([A-Za-z]+), (\d+)/, "$2 $1, $3")
        );
        if (orderDate < fromDate) {
          matchesDateRange = false;
        }
      }

      if (filters.dateTo) {
        const toDate = new Date(filters.dateTo);
        const orderDate = new Date(
          order.date.replace(/(\d+) ([A-Za-z]+), (\d+)/, "$2 $1, $3")
        );
        if (orderDate > toDate) {
          matchesDateRange = false;
        }
      }

      return (
        matchesSearch && matchesStatus && matchesWebsite && matchesDateRange
      );
    });

    setFilteredOrders(filtered);
  }, [filters]);

  /**
   * Apply filters to payments based on search term and filter criteria
   * @returns {void}
   */
  const applyPaymentFilters = useCallback(() => {
    try {
      const filtered = mockPayments.filter((payment) => {
        const searchLower = paymentFilters.search.toLowerCase();
        const matchesSearch =
          !paymentFilters.search ||
          payment.id.toLowerCase().includes(searchLower) ||
          payment.orderId.toLowerCase().includes(searchLower) ||
          payment.date.toLowerCase().includes(searchLower) ||
          payment.status.toLowerCase().includes(searchLower) ||
          payment.invoiceNumber.toLowerCase().includes(searchLower) ||
          payment.amount.toString().includes(searchLower);

        const matchesStatus =
          !paymentFilters.status || payment.status === paymentFilters.status;
        let matchesDateRange = true;

        if (paymentFilters.dateFrom) {
          try {
            const fromDate = new Date(paymentFilters.dateFrom);
            const paymentDateStr = payment.date.replace(
              /(\d+) ([A-Za-z]+), (\d+)/,
              "$2 $1, $3"
            );
            const paymentDate = new Date(paymentDateStr);
            if (
              !isNaN(fromDate.getTime()) &&
              !isNaN(paymentDate.getTime()) &&
              paymentDate < fromDate
            ) {
              matchesDateRange = false;
            }
          } catch (error) {
            console.error("Error parsing date:", error);
          }
        }

        if (paymentFilters.dateTo) {
          try {
            const toDate = new Date(paymentFilters.dateTo);
            const paymentDateStr = payment.date.replace(
              /(\d+) ([A-Za-z]+), (\d+)/,
              "$2 $1, $3"
            );
            const paymentDate = new Date(paymentDateStr);
            if (
              !isNaN(toDate.getTime()) &&
              !isNaN(paymentDate.getTime()) &&
              paymentDate > toDate
            ) {
              matchesDateRange = false;
            }
          } catch (error) {
            console.error("Error parsing date:", error);
          }
        }

        return matchesSearch && matchesStatus && matchesDateRange;
      });

      setFilteredPayments(filtered);
    } catch (error) {
      console.error("Error applying filters:", error);
      setFilteredPayments(mockPayments);
    }
  }, [paymentFilters]);

  // Effect hooks for filters
  useEffect(() => {
    applyFilters();
  }, [applyFilters]);

  useEffect(() => {
    const timer = setTimeout(() => {
      applyPaymentFilters();
    }, 0);
    return () => clearTimeout(timer);
  }, [applyPaymentFilters]);

  /**
   * Handle website selection
   * @param {string} websiteId - ID of the selected website
   */
  const handleWebsiteSelect = (websiteId: string) => {
    setSelectedWebsite(websiteId);
    localStorage.setItem("selectedWebsite", websiteId);
    router.push("/publisher/settings");
  };

  /**
   * Handle filter changes for orders
   * @param {React.ChangeEvent<HTMLSelectElement | HTMLInputElement>} e - Change event
   */
  const handleFilterChange = (
    e: React.ChangeEvent<HTMLSelectElement | HTMLInputElement>
  ) => {
    const { name, value } = e.target;
    setFilters((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (name === "search") {
      setSearchTerm(value);
    }
  };

  /**
   * Handle filter changes for payments
   * @param {React.ChangeEvent<HTMLSelectElement | HTMLInputElement>} e - Change event
   */
  const handlePaymentFilterChange = (
    e: React.ChangeEvent<HTMLSelectElement | HTMLInputElement>
  ) => {
    const { name, value } = e.target;
    setPaymentFilters((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Calculate stats
  const totalEarnings = mockPayments.reduce(
    (total, payment) => total + payment.amount,
    0
  );

  const pendingOrders = mockOrders.filter(
    (order) =>
      order.status === "Processing" || order.status === "Ready to Publish"
  ).length;

  // Access control - redirect if not a publisher
  if (!hasAccess) {
    return (
      <motion.div
        className="flex h-screen items-center justify-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <p>
          You don&apos;t have access to this page. Please login as a publisher.
        </p>
      </motion.div>
    );
  }

  return (
    <motion.div
      variants={staggerContainer}
      initial="initial"
      animate="animate"
      className="space-y-4"
    >
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Publisher Dashboard</h1>
        <p className="text-muted-foreground">
          Manage your websites and backlink orders
        </p>
      </div>

      {/* Metrics Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <AnimatedCard>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Total Earnings
              </CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">€{totalEarnings}</div>
              <p className="text-xs text-muted-foreground">
                +20% from last month
              </p>
            </CardContent>
          </Card>
        </AnimatedCard>
        <AnimatedCard>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Active Websites
              </CardTitle>
              <Globe className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {mockWebsites.filter((w) => w.status === "Active").length}
              </div>
              <p className="text-xs text-muted-foreground">
                {mockWebsites.filter((w) => w.status === "Pending").length}{" "}
                pending approval
              </p>
            </CardContent>
          </Card>
        </AnimatedCard>
        <AnimatedCard>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Pending Orders
              </CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{pendingOrders}</div>
              <p className="text-xs text-muted-foreground">
                {pendingOrders} orders waiting for action
              </p>
            </CardContent>
          </Card>
        </AnimatedCard>
        <AnimatedCard>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Published Links
              </CardTitle>
              <LinkIcon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {mockOrders.filter((o) => o.status === "Published").length}
              </div>
              <p className="text-xs text-muted-foreground">
                Total links published
              </p>
            </CardContent>
          </Card>
        </AnimatedCard>
      </div>

      {/* Earnings and Orders Graphs Section */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Earnings Overview</CardTitle>
            <CardDescription>
              Monthly earnings from all websites
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={earningsData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip formatter={(value) => [`€${value}`, 'Earnings']} />
                  <Legend />
                  <Line type="monotone" dataKey="value" stroke="#8884d8" activeDot={{ r: 8 }} name="Earnings" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
        <AnimatedCard className="col-span-3">
          <Card>
            <CardHeader>
              <CardTitle>Orders Overview</CardTitle>
              <CardDescription>
                Monthly orders across all websites
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={ordersData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip formatter={(value) => [value, 'Orders']} />
                    <Legend />
                    <Bar dataKey="value" fill="#82ca9d" name="Orders" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </AnimatedCard>
      </div>
    </motion.div>
  );
}

/**
 * Generate chart data for earnings and orders
 */
const earningsData = generateChartData(12, 100, 1000);
const ordersData = generateChartData(12, 5, 30);
