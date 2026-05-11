/**
 * Theme Provider Component
 *
 * This component provides theme context and functionality to the application.
 * It enables:
 * - Dark/light mode switching
 * - System theme preference detection
 * - Theme persistence across sessions
 *
 * @file components/theme-provider.tsx
 * @author Backlink Market
 */

"use client";

import * as React from "react";
import {
  ThemeProvider as NextThemesProvider,
  type ThemeProviderProps,
} from "next-themes";

/**
 * Theme Provider Component
 *
 * Wraps the application with theme context and functionality
 * @param {Object} props - Component props
 * @param {React.ReactNode} props.children - Child components
 * @param {ThemeProviderProps} props... - Additional theme provider props
 * @returns {JSX.Element} Theme provider component
 */
export function ThemeProvider({ children, ...props }: ThemeProviderProps) {
  return <NextThemesProvider {...props}>{children}</NextThemesProvider>;
}
