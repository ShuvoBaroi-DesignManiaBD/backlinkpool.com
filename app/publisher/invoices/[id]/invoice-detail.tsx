"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowLeft, Download, Printer } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useAuth } from "@/components/auth-provider";
import { Separator } from "@/components/ui/separator";
import html2pdf from "html2pdf.js";
import {
  fadeInUp,
  scaleUp,
  staggerContainer,
  listItem,
} from "@/lib/animations";
import { PageLayout, PageHeader, PageContent } from "@/components/page-layout";
import { AnimatedButton } from "@/components/animated-layout";

interface InvoiceItem {
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

interface BillingInfo {
  name: string;
  address: string;
  city: string;
  country: string;
  email: string;
}

interface Invoice {
  invoiceNumber: string;
  paymentId: string;
  month: string;
  year: number;
  date: string;
  dueDate: string;
  amount: number;
  status: "Paid" | "Pending";
  publisherId: string;
  items: InvoiceItem[];
  backlinkeshopInfo: BillingInfo;
  publisherInfo: BillingInfo;
}

// Mock invoice data
const mockInvoices: Record<string, Invoice> = {
  "INV-2023-001": {
    invoiceNumber: "INV-2023-001",
    paymentId: "PAY-001",
    month: "January",
    year: 2023,
    date: "10 Feb, 2023",
    dueDate: "10 Mar, 2023",
    amount: 50,
    status: "Paid",
    publisherId: "PUB12345",
    items: [
      {
        description:
          "Backlink placement on Tech Insights - Gadgets (Completed Jan 15, 2023)",
        quantity: 1,
        unitPrice: 50,
        total: 50,
      },
    ],
    backlinkeshopInfo: {
      name: "Backlinkeshop",
      address: "123 Backlink Street",
      city: "Backlink City",
      country: "Germany",
      email: "payments@backlinkeshop.com",
    },
    publisherInfo: {
      name: "John Publisher",
      address: "123 Publisher St",
      city: "Publisher City",
      country: "USA",
      email: "publisher@example.com",
    },
  },
  // ... other invoice data ...
};

export default function InvoiceDetail({ invoiceId }: { invoiceId: string }) {
  const { user } = useAuth();
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [loading, setLoading] = useState(true);
  const [hasAccess, setHasAccess] = useState(false);
  const invoiceRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Check user access
    if (user && user.role === "publisher") {
      setHasAccess(true);
    } else {
      setHasAccess(false);
    }

    // Fetch invoice data
    const fetchInvoice = () => {
      setLoading(true);
      // Use setTimeout to simulate API call
      const timer = setTimeout(() => {
        const invoiceData = mockInvoices[invoiceId] || null;
        setInvoice(invoiceData);
        setLoading(false);
      }, 500);

      // Clean up the timeout to prevent memory leaks
      return () => clearTimeout(timer);
    };

    fetchInvoice();
  }, [invoiceId, user]);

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

  if (loading) {
    return (
      <PageLayout isHeader={false} className="-mt-4">
        <PageHeader title="Invoice">
          <Button variant="outline" size="sm" asChild>
            <Link href="/publisher/payments">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Payments
            </Link>
          </Button>
        </PageHeader>
        <div className="flex justify-center items-center h-96">
          <p>Loading invoice...</p>
        </div>
      </PageLayout>
    );
  }

  if (!invoice) {
    return (
      <PageLayout isHeader={false} className="-mt-4">
        <PageHeader title="Invoice Not Found">
          <Button variant="outline" size="sm" asChild>
            <Link href="/publisher/payments">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Payments
            </Link>
          </Button>
        </PageHeader>
        <Card>
          <CardContent className="flex justify-center items-center h-96">
            <p>Invoice not found.</p>
          </CardContent>
        </Card>
      </PageLayout>
    );
  }

  const handleDownloadPDF = () => {
    if (!invoiceRef.current) return;

    const element = invoiceRef.current;
    const opt = {
      margin: 0.5,
      filename: `invoice-${invoice.invoiceNumber}.pdf`,
      image: { type: "jpeg", quality: 0.98 },
      html2canvas: {
        scale: 2,
        useCORS: true,
        scrollY: -window.scrollY,
        windowWidth: element.offsetWidth,
      },
      jsPDF: {
        unit: "in",
        format: "letter",
        orientation: "portrait" as const,
      },
    };

    html2pdf().set(opt).from(element).save();
  };

  return (
    <PageLayout isHeader={false} className="-mt-4">
      <div className="mb-4 flex items-center justify-between">
        <Button variant="outline" size="sm" asChild>
          <Link href="/publisher/payments">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Payments
          </Link>
        </Button>
        <div className="flex items-center space-x-2">
          <Button variant="outline" size="sm" onClick={() => window.print()}>
            <Printer className="mr-2 h-4 w-4" />
            Print
          </Button>
          <Button variant="outline" size="sm" onClick={handleDownloadPDF}>
            <Download className="mr-2 h-4 w-4" />
            Download PDF
          </Button>
        </div>
      </div>

      <PageContent>
        <motion.div variants={scaleUp}>
          <Card className="mb-8 max-w-4xl mx-auto" ref={invoiceRef}>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-2xl">
                    Invoice {invoice.invoiceNumber}
                  </CardTitle>
                  <CardDescription>
                    Order ID: {invoice.paymentId}
                  </CardDescription>
                </div>
                <div className="text-right">
                  <motion.span
                    className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${
                      invoice.status === "Paid"
                        ? "bg-green-100 text-green-800"
                        : "bg-yellow-100 text-yellow-800"
                    }`}
                    whileHover={{ scale: 1.05 }}
                  >
                    {invoice.status}
                  </motion.span>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Date: {invoice.date}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Due Date: {invoice.dueDate}
                  </p>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <motion.div
                className="grid grid-cols-2 gap-8 mb-8"
                variants={staggerContainer}
              >
                <motion.div variants={listItem}>
                  <h3 className="text-sm font-medium mb-2">From:</h3>
                  <div className="text-sm">
                    <p className="font-medium">
                      {invoice.backlinkeshopInfo.name}
                    </p>
                    <p>{invoice.backlinkeshopInfo.address}</p>
                    <p>
                      {invoice.backlinkeshopInfo.city},{" "}
                      {invoice.backlinkeshopInfo.country}
                    </p>
                    <p>{invoice.backlinkeshopInfo.email}</p>
                  </div>
                </motion.div>
                <motion.div variants={listItem}>
                  <h3 className="text-sm font-medium mb-2">To:</h3>
                  <div className="text-sm">
                    <p className="font-medium">
                      Publisher ID: {invoice.publisherId}
                    </p>
                    <p>{invoice.publisherInfo.name}</p>
                    <p>{invoice.publisherInfo.address}</p>
                    <p>
                      {invoice.publisherInfo.city},{" "}
                      {invoice.publisherInfo.country}
                    </p>
                    <p>{invoice.publisherInfo.email}</p>
                  </div>
                </motion.div>
              </motion.div>

              <Separator className="my-6" />

              <motion.div
                className="mb-6"
                variants={staggerContainer}
                initial="initial"
                animate="animate"
              >
                <h3 className="text-sm font-medium mb-4">Invoice Items</h3>
                <div className="rounded-md border">
                  <div className="grid grid-cols-12 bg-muted p-4 text-sm font-medium">
                    <div className="col-span-6">Description</div>
                    <div className="col-span-2 text-center">Quantity</div>
                    <div className="col-span-2 text-center">Unit Price</div>
                    <div className="col-span-2 text-right">Total</div>
                  </div>
                  <div className="divide-y">
                    {invoice.items.map((item: InvoiceItem, index: number) => (
                      <motion.div
                        key={index}
                        className="grid grid-cols-12 p-4 text-sm"
                        variants={listItem}
                      >
                        <div className="col-span-6">{item.description}</div>
                        <div className="col-span-2 text-center">
                          {item.quantity}
                        </div>
                        <div className="col-span-2 text-center">
                          €{item.unitPrice}
                        </div>
                        <div className="col-span-2 text-right">
                          €{item.total}
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </motion.div>

              <motion.div className="flex justify-end" variants={fadeInUp}>
                <div className="w-64 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Subtotal:</span>
                    <span>€{invoice.amount}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Tax:</span>
                    <span>€0.00</span>
                  </div>
                  <Separator />
                  <motion.div
                    className="flex justify-between font-medium"
                    whileHover={{ scale: 1.02 }}
                  >
                    <span>Total:</span>
                    <span>€{invoice.amount}</span>
                  </motion.div>
                </div>
              </motion.div>

              <motion.div
                className="mt-8 text-sm text-muted-foreground"
                variants={fadeInUp}
              >
                <p className="mb-2">Payment Terms:</p>
                <p>
                  {/* This invoice covers all completed backlink placements for{" "}
                  {invoice.month} {invoice.year}. Payment will be processed */}
                  Payment will be processed within 30 days after the backlink
                  publishing date. All payments for backlinks completed in a
                  given month are consolidated and paid by the 10th of the
                  following month.
                </p>
                <p className="mt-4">
                  Thank you for your partnership with Backlinkeshop!
                </p>
              </motion.div>
            </CardContent>
          </Card>
        </motion.div>
      </PageContent>
    </PageLayout>
  );
}
