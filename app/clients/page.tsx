"use client";

import Link from "next/link";
import {
  ArrowRight,
  CheckCircle,
  Globe,
  Search,
  FileText,
  BarChart,
} from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Footer } from "@/components/footer";
import Image from "next/image";
import Header from "@/components/header";
import { fadeInUp, staggerContainer, listItem } from "@/lib/animations";

export default function ClientsPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="w-full py-12 md:py-24 lg:py-32 bg-gradient-to-b from-background to-muted">
          <div className="container px-4 md:px-6">
            <motion.div
              variants={staggerContainer}
              initial="initial"
              animate="animate"
              className="grid gap-6 lg:grid-cols-2 lg:gap-12"
            >
              <motion.div
                variants={fadeInUp}
                className="flex flex-col justify-center space-y-4"
              >
                <div className="space-y-2">
                  <h1 className="text-3xl font-bold tracking-tighter sm:text-5xl xl:text-6xl/none bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                    Quality Backlinks for Your SEO Success
                  </h1>
                  <p className="max-w-[600px] text-muted-foreground md:text-xl">
                    Access a curated network of quality publishers and get
                    professionally written content for your backlink strategy.
                  </p>
                </div>
                <motion.div
                  variants={fadeInUp}
                  className="flex flex-col gap-2 min-[400px]:flex-row"
                >
                  <motion.div
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Button asChild size="lg">
                      <Link href="/onboarding/client">
                        Get Started <ArrowRight className="ml-2 h-4 w-4" />
                      </Link>
                    </Button>
                  </motion.div>
                  <motion.div
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Button variant="outline" size="lg" asChild>
                      <Link href="#benefits">Learn More</Link>
                    </Button>
                  </motion.div>
                </motion.div>
              </motion.div>
              <motion.div
                variants={fadeInUp}
                className="flex items-center justify-center"
              >
                <div className="relative w-full max-w-[500px] aspect-video rounded-xl overflow-hidden border bg-background shadow-xl">
                  <Image
                    src="https://images.unsplash.com/photo-1551288049-bebda4e38f71?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80"
                    alt="SEO Analytics Dashboard"
                    width={500}
                    height={500}
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-500/30 to-purple-500/30"></div>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* Benefits Section */}
        <section id="benefits" className="w-full py-12 md:py-24">
          <div className="container px-4 md:px-6">
            <motion.div
              variants={staggerContainer}
              initial="initial"
              animate="animate"
              className="flex flex-col items-center justify-center space-y-4 text-center mb-12"
            >
              <motion.div variants={fadeInUp} className="space-y-2">
                <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                  Why Choose Our Platform?
                </h2>
                <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                  Everything you need for successful backlink building
                </p>
              </motion.div>
            </motion.div>

            <motion.div
              variants={staggerContainer}
              initial="initial"
              animate="animate"
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
            >
              {[
                {
                  icon: Globe,
                  title: "Quality Publishers",
                  description:
                    "Access our network of verified publishers with high Domain Authority and quality content.",
                },
                {
                  icon: Search,
                  title: "Easy Discovery",
                  description:
                    "Find the perfect backlink opportunities filtered by niche, DA, and price range.",
                },
                {
                  icon: FileText,
                  title: "Content Creation",
                  description:
                    "Professional content writing included with every backlink order.",
                },
                {
                  icon: BarChart,
                  title: "Detailed Reporting",
                  description:
                    "Track your backlinks and monitor their performance with comprehensive analytics.",
                },
              ].map((benefit, index) => (
                <motion.div
                  key={index}
                  variants={listItem}
                  className="flex flex-col items-center space-y-4 rounded-lg border p-6 shadow-sm hover:shadow-lg transition-all duration-300"
                >
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 group-hover:bg-primary/20 transition-colors duration-300">
                    <benefit.icon className="h-8 w-8 text-primary" />
                  </div>
                  <h3 className="text-xl font-bold">{benefit.title}</h3>
                  <p className="text-center text-muted-foreground">
                    {benefit.description}
                  </p>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* How It Works Section */}
        <section className="w-full py-12 md:py-24 bg-muted">
          <div className="container px-4 md:px-6">
            <motion.div
              variants={staggerContainer}
              initial="initial"
              animate="animate"
              className="flex flex-col items-center justify-center space-y-4 text-center mb-12"
            >
              <motion.div variants={fadeInUp} className="space-y-2">
                <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                  How It Works
                </h2>
                <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                  Simple steps to start building quality backlinks
                </p>
              </motion.div>
            </motion.div>

            <motion.div
              variants={staggerContainer}
              initial="initial"
              animate="animate"
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
            >
              {[
                {
                  step: 1,
                  title: "Create Your Account",
                  description:
                    "Sign up and set your preferences for backlink acquisition.",
                },
                {
                  step: 2,
                  title: "Browse Publishers",
                  description:
                    "Find relevant websites that match your niche and requirements.",
                },
                {
                  step: 3,
                  title: "Place Orders",
                  description:
                    "Select publishers and submit your backlink requirements.",
                },
                {
                  step: 4,
                  title: "Review Content",
                  description:
                    "Approve the professionally written content before publication.",
                },
                {
                  step: 5,
                  title: "Track Results",
                  description:
                    "Monitor your backlinks and their impact on your SEO performance.",
                },
              ].map((step, index) => (
                <motion.div
                  key={index}
                  variants={listItem}
                  className="flex flex-col space-y-4"
                >
                  <div className="flex items-center space-x-4">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground">
                      {step.step}
                    </div>
                    <h3 className="text-xl font-bold">{step.title}</h3>
                  </div>
                  <p className="text-muted-foreground">{step.description}</p>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* Features Section */}
        <section className="w-full py-12 md:py-24">
          <div className="container px-4 md:px-6">
            <motion.div
              variants={staggerContainer}
              initial="initial"
              animate="animate"
              className="grid gap-12 md:grid-cols-2"
            >
              <motion.div variants={listItem} className="space-y-4">
                <h3 className="text-xl font-bold">Quality Assurance</h3>
                <ul className="space-y-4">
                  {[
                    "All publishers manually verified",
                    "Content reviewed by expert editors",
                    "Natural link placement guaranteed",
                    "SEO metrics verification",
                  ].map((item, index) => (
                    <motion.li
                      key={index}
                      variants={listItem}
                      className="flex items-start"
                    >
                      <CheckCircle className="mr-2 h-5 w-5 text-primary mt-1" />
                      <span>{item}</span>
                    </motion.li>
                  ))}
                </ul>
              </motion.div>

              <motion.div variants={listItem} className="space-y-4">
                <h3 className="text-xl font-bold">Platform Features</h3>
                <ul className="space-y-4">
                  {[
                    "Advanced publisher filtering",
                    "Bulk order management",
                    "Real-time order tracking",
                    "Comprehensive analytics dashboard",
                  ].map((item, index) => (
                    <motion.li
                      key={index}
                      variants={listItem}
                      className="flex items-start"
                    >
                      <CheckCircle className="mr-2 h-5 w-5 text-primary mt-1" />
                      <span>{item}</span>
                    </motion.li>
                  ))}
                </ul>
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="w-full py-12 md:py-24 bg-primary text-primary-foreground">
          <div className="container px-4 md:px-6">
            <motion.div
              variants={staggerContainer}
              initial="initial"
              animate="animate"
              className="flex flex-col items-center justify-center space-y-4 text-center"
            >
              <motion.div variants={fadeInUp} className="space-y-2">
                <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl">
                  Ready to Boost Your SEO?
                </h2>
                <p className="max-w-[900px] md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                  Join our platform and start building quality backlinks today
                </p>
              </motion.div>
              <motion.div
                variants={fadeInUp}
                className="flex flex-col gap-2 min-[400px]:flex-row"
              >
                <motion.div
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Button size="lg" variant="secondary" asChild>
                    <Link href="/onboarding/client">
                      Create Client Account{" "}
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>
                </motion.div>
                <motion.div
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Button
                    size="lg"
                    variant="outline"
                    className="bg-transparent border-primary-foreground text-primary-foreground hover:bg-primary-foreground/10"
                    asChild
                  >
                    <Link href="/contact">Contact Sales</Link>
                  </Button>
                </motion.div>
              </motion.div>
            </motion.div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
