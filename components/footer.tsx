/**
 * Footer Component
 *
 * This component provides the main footer for the application.
 * It includes:
 * - Brand logo and name
 * - Social media links
 * - Navigation links for different user types
 * - Legal and support links
 * - Copyright information
 *
 * The footer is fully responsive and organized in a grid layout.
 *
 * @file components/footer.tsx
 * @author Backlink Market
 */

import { Globe } from "lucide-react";
import Link from "next/link";

/**
 * Footer Component
 *
 * Provides the main footer with navigation and social links
 * @returns {JSX.Element} Footer component
 */
export function Footer() {
  return (
    <footer className="border-t pt-12 bg-gray-100 text-primary">
      <div className="container mx-auto px-4">
        <div className="grid justify-items-center md:justify-items-stretch grid-cols-1 md:grid-cols-4 lg:grid-cols-6 gap-8">
          {/* Brand Column with Social Icons */}
          <div className="flex flex-col items-center md:items-start space-y-6 lg:col-span-2">
            <Link
              href="/"
              className="flex items-center gap-2 font-bold text-xl"
            >
              <Globe className="h-6 w-6" />
              <span>Backlink Marketplace</span>
            </Link>

            {/* Social Media Icons */}
            <div className="flex space-x-4">
              <Link href="#" className="text-gray-400 hover:text-primary">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-5 w-5"
                >
                  <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path>
                </svg>
                <span className="sr-only">Facebook</span>
              </Link>
              <Link href="#" className="text-gray-400 hover:text-primary">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-5 w-5"
                >
                  <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z"></path>
                </svg>
                <span className="sr-only">Twitter</span>
              </Link>
              <Link href="#" className="text-gray-400 hover:text-primary">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-5 w-5"
                >
                  <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path>
                </svg>
                <span className="sr-only">GitHub</span>
              </Link>
            </div>
          </div>

          {/* Links Section */}
          <div className="col-span-1 md:col-span-4 grid grid-cols-2 md:grid-cols-4 gap-8">
            {/* Publishers Column */}
            <div>
              <h3 className="font-medium mb-4">Publishers</h3>
              <ul className="space-y-2">
                <li>
                  <Link
                    href="/onboarding/publishers"
                    className="text-sm text-gray-400 hover:text-primary"
                  >
                    Get Started
                  </Link>
                </li>
                <li>
                  <Link
                    href="/pricing"
                    className="text-sm text-gray-400 hover:text-primary"
                  >
                    Pricing
                  </Link>
                </li>
                <li>
                  <Link
                    href="/about"
                    className="text-sm text-gray-400 hover:text-primary"
                  >
                    About
                  </Link>
                </li>
              </ul>
            </div>

            {/* Clients Column */}
            <div>
              <h3 className="font-medium mb-4">Clients</h3>
              <ul className="space-y-2">
                <li>
                  <Link
                    href="/onboarding/clients"
                    className="text-sm text-gray-400 hover:text-primary"
                  >
                    Get Started
                  </Link>
                </li>
                <li>
                  <Link
                    href="/pricing"
                    className="text-sm text-gray-400 hover:text-primary"
                  >
                    Pricing
                  </Link>
                </li>
                <li>
                  <Link
                    href="/about"
                    className="text-sm text-gray-400 hover:text-primary"
                  >
                    About
                  </Link>
                </li>
              </ul>
            </div>

            {/* Writers Column */}
            <div>
              <h3 className="font-medium mb-4">Writers</h3>
              <ul className="space-y-2">
                <li>
                  <Link
                    href="/onboarding/writers"
                    className="text-sm text-gray-400 hover:text-primary"
                  >
                    Get Started
                  </Link>
                </li>
                <li>
                  <Link
                    href="/pricing"
                    className="text-sm text-gray-400 hover:text-primary"
                  >
                    Pricing
                  </Link>
                </li>
                <li>
                  <Link
                    href="/about"
                    className="text-sm text-gray-400 hover:text-primary"
                  >
                    About
                  </Link>
                </li>
              </ul>
            </div>

            {/* Support Column */}
            <div>
              <h3 className="font-medium mb-4">Support</h3>
              <ul className="space-y-2">
                <li>
                  <Link
                    href="/contact"
                    className="text-sm text-gray-400 hover:text-primary"
                  >
                    Contact
                  </Link>
                </li>
                <li>
                  <Link
                    href="/privacy-policy"
                    className="text-sm text-gray-400 hover:text-primary"
                  >
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link
                    href="/terms"
                    className="text-sm text-gray-400 hover:text-primary"
                  >
                    Terms of Service
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Copyright Section */}
        <div className="mt-12 border-t pt-8 text-center text-sm text-gray-400">
          <p>
            © {new Date().getFullYear()} Backlink Marketplace. All rights
            reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
