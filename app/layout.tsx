/**
 * Root Layout Component
 *
 * This is the root layout component that wraps the entire application.
 * It provides:
 * - Global font configuration (Inter)
 * - Theme provider for dark/light mode
 * - Authentication context
 * - Toast notifications
 * - Global CSS styles
 *
 * @file app/layout.tsx
 * @author Backlink Market
 */

import type React from "react";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { AuthProvider } from "@/components/auth-provider";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as SonnerToaster } from "@/components/ui/sonner";
import { GoogleAnalytics } from "@next/third-parties/google";

// Initialize Inter font with Latin subset
const inter = Inter({ subsets: ["latin"] });

/**
 * Metadata configuration for the application
 * @type {Metadata}
 */
export const metadata: Metadata = {
  title: "Backlink Marketplace",
  description: "Connect publishers with SEO agencies for quality backlinks",
};

/**
 * Root layout component that wraps the entire application
 * @param {Object} props - Component props
 * @param {React.ReactNode} props.children - Child components to be rendered
 * @returns {JSX.Element} Root layout component
 */
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        {/* Theme provider for dark/light mode support */}
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
          {/* Authentication context provider */}
          <AuthProvider>
            {children}
            {/* Toast notification component */}
            <Toaster />
            <SonnerToaster />
          </AuthProvider>
        </ThemeProvider>
        <GoogleAnalytics gaId={process.env.NEXT_PUBLIC_GOOGLE_ANALYTICS_ID || ""} />
      </body>
    </html>
  );
}
