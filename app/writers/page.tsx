"use client";

import Link from "next/link";
import {
  ArrowRight,
  CheckCircle,
  Clock,
  DollarSign,
  FileText,
  Laptop,
} from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Footer } from "@/components/footer";
import Image from "next/image";
import Header from "@/components/header";
import { fadeInUp, staggerContainer, listItem } from "@/lib/animations";

export default function WritersPage() {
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
                    Write Content, Earn Money
                  </h1>
                  <p className="max-w-[600px] text-muted-foreground md:text-xl">
                    Join our network of professional writers and get paid for
                    creating high-quality, SEO-optimized content.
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
                      <Link href="/onboarding/writer">
                        Start Writing <ArrowRight className="ml-2 h-4 w-4" />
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
                    src="https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=800&q=80"
                    alt="Writer workspace"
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
                  Why Write for Us?
                </h2>
                <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                  Enjoy the benefits of being part of our writing community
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
                  icon: DollarSign,
                  title: "Competitive Pay",
                  description:
                    "Earn competitive rates based on your experience and content quality.",
                },
                {
                  icon: Clock,
                  title: "Flexible Schedule",
                  description:
                    "Work on your own time and choose projects that interest you.",
                },
                {
                  icon: FileText,
                  title: "Consistent Work",
                  description:
                    "Access a steady stream of writing opportunities in various niches.",
                },
                {
                  icon: Laptop,
                  title: "Remote Work",
                  description:
                    "Work from anywhere in the world with just a laptop and internet connection.",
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
                  Simple steps to start earning as a content writer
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
                  title: "Apply as a Writer",
                  description:
                    "Submit your application with writing samples and experience.",
                },
                {
                  step: 2,
                  title: "Complete Trial",
                  description:
                    "Write a test article to demonstrate your skills and understanding.",
                },
                {
                  step: 3,
                  title: "Choose Projects",
                  description:
                    "Browse and select writing assignments that match your expertise.",
                },
                {
                  step: 4,
                  title: "Write Content",
                  description:
                    "Create high-quality, SEO-optimized content following guidelines.",
                },
                {
                  step: 5,
                  title: "Get Paid",
                  description:
                    "Receive payment for your work through our secure payment system.",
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

        {/* Requirements Section */}
        <section className="w-full py-12 md:py-24">
          <div className="container px-4 md:px-6">
            <motion.div
              variants={staggerContainer}
              initial="initial"
              animate="animate"
              className="flex flex-col items-center justify-center space-y-4 text-center mb-12"
            >
              <motion.div variants={fadeInUp} className="space-y-2">
                <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                  Writer Requirements
                </h2>
                <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                  What we look for in our writers
                </p>
              </motion.div>
            </motion.div>

            <motion.div
              variants={staggerContainer}
              initial="initial"
              animate="animate"
              className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto"
            >
              <motion.div variants={listItem} className="space-y-4">
                <h3 className="text-xl font-bold">Skills & Experience</h3>
                <ul className="space-y-4">
                  {[
                    "Excellent English writing skills",
                    "Understanding of SEO principles",
                    "Research and fact-checking abilities",
                    "Ability to meet deadlines",
                  ].map((req, index) => (
                    <motion.li
                      key={index}
                      variants={listItem}
                      className="flex items-start"
                    >
                      <CheckCircle className="mr-2 h-5 w-5 text-primary mt-1" />
                      <span>{req}</span>
                    </motion.li>
                  ))}
                </ul>
              </motion.div>

              <motion.div variants={listItem} className="space-y-4">
                <h3 className="text-xl font-bold">Technical Requirements</h3>
                <ul className="space-y-4">
                  {[
                    "Reliable internet connection",
                    "Computer with word processing software",
                    "Availability for communication",
                    "PayPal or bank account for payments",
                  ].map((req, index) => (
                    <motion.li
                      key={index}
                      variants={listItem}
                      className="flex items-start"
                    >
                      <CheckCircle className="mr-2 h-5 w-5 text-primary mt-1" />
                      <span>{req}</span>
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
                  Ready to Start Writing?
                </h2>
                <p className="max-w-[900px] md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                  Join our community of professional writers today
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
                    <Link href="/onboarding/writer">
                      Apply as Writer <ArrowRight className="ml-2 h-4 w-4" />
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
                    <Link href="/contact">Contact Support</Link>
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
