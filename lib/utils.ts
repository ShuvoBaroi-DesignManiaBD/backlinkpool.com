import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCompactNumber(number: number | string | null | undefined): string {
  if (number === null || number === undefined) return "0";
  const num = typeof number === "string" ? parseFloat(number) : number;
  if (isNaN(num)) return "0";

  const formatted = new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 2,
  }).format(num);
  
  return formatted.replace('M', 'mil').replace('K', 'k').replace('B', 'bil');
}

export function formatReadableNumber(number: number | string | null | undefined): string {
  if (number === null || number === undefined) return "0";
  const num = typeof number === "string" ? parseFloat(number) : number;
  if (isNaN(num)) return "0";

  const formatted = new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(num);
  
  return formatted.replace('M', 'mil').replace('K', 'k').replace('B', 'bil').replace('T', 'tril');
}

