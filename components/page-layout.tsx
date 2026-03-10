"use client";

import { motion } from "framer-motion";
import DashboardNav from "@/components/dashboard-nav";
import { fadeInUp, staggerContainer } from "@/lib/animations";

interface PageLayoutProps {
  children: React.ReactNode;
  showNav?: boolean;
  isHeader?: boolean;
  className?: string;
}

export function PageLayout({
  children,
  showNav = true,
  isHeader = true,
  className = "",
}: PageLayoutProps) {
  if (!isHeader) {
    return (
      <motion.main
        variants={staggerContainer}
        initial="initial"
        animate="animate"
        className={`flex-1 ${className}`}
      >
        <motion.div variants={fadeInUp}>
          {children}
        </motion.div>
      </motion.main>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      {showNav && <DashboardNav />}
      <motion.main
        variants={staggerContainer}
        initial="initial"
        animate="animate"
        className={`flex-1 ${className}`}
      >
        <motion.div variants={fadeInUp} className="container py-10">
          {children}
        </motion.div>
      </motion.main>
    </div>
  );
}

export function PageHeader({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children?: React.ReactNode;
}) {
  return (
    <motion.div
      variants={fadeInUp}
      className="flex items-center justify-between mb-8"
    >
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        {description && <p className="text-muted-foreground">{description}</p>}
      </div>
      {children}
    </motion.div>
  );
}

export function PageContent({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      variants={staggerContainer}
      className={`space-y-6 ${className}`}
    >
      {children}
    </motion.div>
  );
}
