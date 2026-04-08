"use client";

import { Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface LoadingScreenProps {
  message?: string;
  className?: string;
  fullScreen?: boolean;
}

export function LoadingScreen({
  message = "Loading...",
  className,
  fullScreen = false,
}: LoadingScreenProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className={cn(
        "flex flex-col items-center justify-center bg-background/80 backdrop-blur-sm",
        fullScreen
          ? "fixed inset-0 z-[9999]"
          : "h-full w-full min-h-[400px] rounded-xl",
        className,
      )}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ duration: 0 }}
        className="flex flex-col items-center gap-4 p-8 rounded-2xl bg-card shadow-lg border border-border/50"
      >
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
        <p className="text-lg font-medium text-foreground animate-pulse">
          {message}
        </p>
      </motion.div>
    </motion.div>
  );
}
