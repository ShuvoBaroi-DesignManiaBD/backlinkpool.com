"use client";

import Link from "next/link";
import { motion } from "framer-motion";

const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5 },
};

const staggerContainer = {
  animate: {
    transition: {
      staggerChildren: 0.2,
    },
  },
};

export default function PricingPage() {
  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <motion.div
        className="mx-auto max-w-3xl text-center"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className="text-4xl font-bold tracking-tight sm:text-4xl">
          Transparent Pricing
        </h1>
        <p className="mt-4 text-lg text-gray-600">
          Choose the plan that works best for your backlink strategy
        </p>
      </motion.div>

      <motion.div
        className="mx-auto mt-16 grid max-w-5xl grid-cols-1 gap-8 md:grid-cols-3"
        variants={staggerContainer}
        initial="initial"
        animate="animate"
      >
        {/* Basic Plan */}
        <motion.div
          className="flex flex-col rounded-lg border bg-white shadow-sm hover:shadow-lg transition-shadow duration-300"
          variants={fadeInUp}
        >
          <div className="p-6">
            <h3 className="text-xl font-bold">Starter</h3>
            <div className="mt-4 flex items-baseline text-4xl font-extrabold">
              0 EUR
              <span className="ml-1 text-xl font-medium text-gray-500">
                /month
              </span>
            </div>
            <p className="mt-4 text-gray-500">
              Perfect for individuals and small businesses just starting with
              SEO
            </p>
          </div>
          <div className="flex flex-1 flex-col p-6 pt-0">
            <ul className="space-y-3">
              {[
                "Up to 3 projects",
                "DA up to 50",
                "Premium content creation",
                "Email support",
              ].map((feature, index) => (
                <li key={index} className="flex items-start">
                  <svg
                    className="mr-2 h-5 w-5 text-primary"
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                      clipRule="evenodd"
                    />
                  </svg>
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="p-6 pt-0">
            <Link
              href="/register?plan=starter"
              className="block w-full rounded-md bg-primary px-4 py-2 text-center text-sm font-medium text-white hover:bg-primary/90 transition-colors duration-200"
            >
              Get Started
            </Link>
          </div>
        </motion.div>

        {/* Pro Plan */}
        <motion.div
          className="flex flex-col rounded-lg border-2 border-primary bg-white shadow-sm hover:shadow-lg transition-shadow duration-300"
          variants={fadeInUp}
        >
          <div className="p-6">
            <div className="mb-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary w-fit mx-auto">
              Most Popular
            </div>
            <h3 className="text-xl font-bold">Professional</h3>
            <div className="mt-4 flex items-baseline text-4xl font-extrabold">
              299 EUR
              <span className="ml-1 text-xl font-medium text-gray-500">
                /month
              </span>
            </div>
            <p className="mt-4 text-gray-500">
              Ideal for growing businesses and established SEO agencies
            </p>
          </div>
          <div className="flex flex-1 flex-col p-6 pt-0">
            <ul className="space-y-3">
              {[
                "AI planning tool",
                "AI analytics",
                "Up to 10 projects",
                "Up to 15 landing pages per project",
                "DA up to 80",
                "Premium content creation",
                "Email support",
              ].map((feature, index) => (
                <li key={index} className="flex items-start">
                  <svg
                    className="mr-2 h-5 w-5 text-primary"
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                      clipRule="evenodd"
                    />
                  </svg>
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="p-6 pt-0">
            <Link
              href="/register?plan=professional"
              className="block w-full rounded-md bg-primary px-4 py-2 text-center text-sm font-medium text-white hover:bg-primary/90 transition-colors duration-200"
            >
              Get Started
            </Link>
          </div>
        </motion.div>

        {/* Enterprise Plan */}
        <motion.div
          className="flex flex-col rounded-lg border bg-white shadow-sm hover:shadow-lg transition-shadow duration-300"
          variants={fadeInUp}
        >
          <div className="p-6">
            <h3 className="text-xl font-bold">Enterprise</h3>
            <div className="mt-4 flex items-baseline text-4xl font-extrabold">
              999 EUR
              <span className="ml-1 text-xl font-medium text-gray-500">
                /month
              </span>
            </div>
            <p className="mt-4 text-gray-500">
              For large agencies and businesses with extensive SEO needs
            </p>
          </div>
          <div className="flex flex-1 flex-col p-6 pt-0">
            <ul className="space-y-3">
              {[
                "AI planning tool",
                "AI analytics",
                "Unlimited projects",
                "Unlimited landing pages",
                "No limits for DA",
                "Premium content creation",
                "Advanced SEO reporting",
                "White label reporting",
                "API access",
              ].map((feature, index) => (
                <li key={index} className="flex items-start">
                  <svg
                    className="mr-2 h-5 w-5 text-primary"
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                      clipRule="evenodd"
                    />
                  </svg>
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="p-6 pt-0">
            <Link
              href="/register?plan=enterprise"
              className="block w-full rounded-md bg-primary px-4 py-2 text-center text-sm font-medium text-white hover:bg-primary/90 transition-colors duration-200"
            >
              Get Started
            </Link>
          </div>
        </motion.div>
      </motion.div>

      <motion.div
        className="mx-auto mt-16 max-w-3xl rounded-lg border bg-white p-8"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
      >
        <h2 className="text-2xl font-bold">Frequently Asked Questions</h2>
        <div className="mt-6 grid gap-6">
          {[
            {
              question: "How do you ensure backlink quality?",
              answer:
                "We carefully vet all publisher websites for quality metrics including Domain Authority, traffic, relevance, and content quality. We only work with legitimate websites that provide real SEO value.",
            },
            {
              question: "Can I choose which websites my backlinks appear on?",
              answer:
                "Yes, all plans include the ability to review and approve publisher websites before your content is placed. Enterprise plans include additional targeting options and priority access to premium publishers.",
            },
            {
              question: "How long does it take to get backlinks live?",
              answer:
                "Typically, backlinks go live within 7-14 days from content approval. This includes content creation, publisher review, and publication. Enterprise clients receive expedited processing.",
            },
            {
              question: "Do you offer custom pricing plans?",
              answer:
                "Yes, we offer custom pricing plans for agencies and businesses with specific needs. Contact our sales team to discuss your requirements and get a tailored quote.",
            },
          ].map((faq, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.5 + index * 0.1 }}
            >
              <h3 className="text-lg font-medium">{faq.question}</h3>
              <p className="mt-2 text-gray-500">{faq.answer}</p>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
