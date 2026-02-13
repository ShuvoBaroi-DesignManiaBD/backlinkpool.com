/**
 * Next.js Configuration File
 *
 * This file contains the main configuration for the Next.js application.
 * It handles:
 * - Development settings
 * - Build configurations
 * - Image optimization settings
 * - TypeScript and ESLint configurations
 * - URL rewrites and redirects
 *
 * @file next.config.ts
 * @author Backlink Market
 */

import type { NextConfig } from "next";

/**
 * Next.js configuration object
 * @type {NextConfig}
 */
const nextConfig: NextConfig = {
  // Enable strict mode in development for better error catching
  reactStrictMode: true,

  /**
   * Configure URL redirects
   * @returns {Promise<Array>} Array of redirect rules
   */
  async redirects() {
    return [];
  },

  /**
   * Configure HTTP headers
   * @returns {Promise<Array>} Array of header rules
   */
  async headers() {
    return [];
  },

  /**
   * Configure URL rewrites for handling 404s and custom routing
   * @returns {Promise<Object>} Rewrite configuration object
   */
  async rewrites() {
    return {
      beforeFiles: [],
      afterFiles: [
        {
          source: "/supabase-proxy/:path*",
          destination: `${process.env.NEXT_PUBLIC_SUPABASE_URL}/:path*`,
        },
      ],
      fallback: [
        // Catch unmatched routes with not-found query parameter
        {
          source: "/:path*",
          has: [
            {
              type: "query",
              key: "not-found",
              value: "true",
            },
          ],
          destination: "/not-found",
        },
      ],
    };
  },

  // Disable ESLint during builds
  eslint: {
    ignoreDuringBuilds: true,
  },

  // Configure image optimization settings
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**", // Allow images from any HTTPS source
      },
    ],
  },

  // Disable TypeScript errors during builds
  typescript: {
    ignoreBuildErrors: true,
  },
};

export default nextConfig;
