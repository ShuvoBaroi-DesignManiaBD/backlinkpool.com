"use client";
/**
 * Home Page Component
 *
 * This is the main landing page of the Backlink Marketplace application.
 * It showcases:
 * - Hero section with main value proposition
 * - How It Works section explaining the platform's workflow
 * - Key Features section highlighting platform capabilities
 * - Publisher-specific section
 * - Client-specific section
 * - Call-to-action sections
 *
 * The page uses Framer Motion for animations and is fully responsive.
 *
 * @file app/page.tsx
 */
import Link from "next/link";
import { ArrowRight, CheckCircle, Globe, Search, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Footer } from "@/components/footer";
import Image from "next/image";
import Header from "@/components/header";
import { motion } from "framer-motion";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />

      <main className="flex-1 space-y-24">
        {/* Hero Section */}
        <section className="w-full py-12 md:py-24 lg:py-32 bg-gradient-to-b from-background to-muted">
          <div className="container px-4 md:px-6">
            <div className="grid gap-6 lg:grid-cols-2 lg:gap-12">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5 }}
                className="flex flex-col justify-center space-y-4"
              >
                <div className="space-y-2">
                  <h1 className="text-3xl font-bold tracking-tighter sm:text-5xl xl:text-6xl/none">
                    The Ultimate Backlink Marketplace
                  </h1>
                  <p className="max-w-[600px] text-muted-foreground md:text-xl">
                    Connect publishers with SEO agencies for high-quality
                    backlinks. Streamlined content creation and link building in
                    one platform.
                  </p>
                </div>
                <div className="flex flex-col gap-2 min-[400px]:flex-row">
                  <Button asChild size="lg">
                    <Link href="/register">
                      Get Started <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>
                  <Button variant="outline" size="lg" asChild>
                    <Link href="#how-it-works">Learn More</Link>
                  </Button>
                </div>
              </motion.div>
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="flex items-center justify-center"
              >
                <div className="relative w-full max-w-[500px] aspect-video rounded-xl overflow-hidden border bg-background shadow-xl">
                  <Image
                    src="https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=1000"
                    alt="Backlink marketplace dashboard"
                    width={500}
                    height={500}
                    className="absolute inset-0 w-full h-full object-cover"
                    onError={(e) => {
                      // @ts-ignore
                      e.target.src =
                        "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=1000";
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-500/30 to-purple-500/30"></div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center space-y-4 bg-background/80 p-4 rounded-lg">
                      <Globe className="h-16 w-16 mx-auto text-primary" />
                      <h3 className="text-2xl font-bold">
                        Connect. Create. Rank.
                      </h3>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section id="how-it-works" className="w-full">
          <div className="container px-4 md:px-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="flex flex-col items-center justify-center space-y-4 text-center"
            >
              <div className="space-y-2">
                <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl">
                  How It Works
                </h2>
                <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                  Our platform connects publishers, clients, and content writers
                  in a seamless workflow
                </p>
              </div>
            </motion.div>
            <div className="mx-auto grid max-w-5xl items-center gap-6 py-12 lg:grid-cols-3 lg:gap-12">
              {[
                {
                  icon: Globe,
                  title: "For Publishers",
                  description:
                    "List your website, set your prices, and receive backlink orders. We handle content creation and client management.",
                },
                {
                  icon: Search,
                  title: "For SEO Agencies",
                  description:
                    "Find quality backlink opportunities filtered by niche, DA, and price. Order content and links in one place.",
                },
                {
                  icon: Shield,
                  title: "For Content Writers",
                  description:
                    "Join our network of writers, get assigned to projects, and earn money creating SEO-optimized content.",
                },
              ].map((item, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="flex flex-col items-center space-y-4 rounded-lg border p-6 shadow-sm"
                >
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
                    <item.icon className="h-8 w-8 text-primary" />
                  </div>
                  <h3 className="text-xl font-bold">{item.title}</h3>
                  <p className="text-center text-muted-foreground">
                    {item.description}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="w-full">
          <div className="container px-4 md:px-6">
            <div className="flex flex-col items-center justify-center space-y-4 text-center">
              <div className="space-y-2">
                <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl">
                  Key Features
                </h2>
                <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                  Everything you need for successful backlink building
                </p>
              </div>
            </div>
            <div className="mx-auto grid max-w-5xl grid-cols-1 gap-6 py-12 md:grid-cols-2 lg:gap-12">
              {[
                {
                  title: "Quality Publishers",
                  description:
                    "All publishers are manually reviewed and verified for quality metrics like DA and spam score.",
                },
                {
                  title: "Integrated Content Creation",
                  description:
                    "Content writing is included with every backlink, with options for client review and editing.",
                },
                {
                  title: "Transparent Pricing",
                  description:
                    "Clear pricing structure with no hidden fees. Pay only when backlinks are successfully published.",
                },
                {
                  title: "Comprehensive Dashboard",
                  description:
                    "Track orders, manage content, and monitor backlink status all in one place.",
                },
                {
                  title: "Secure Payments",
                  description:
                    "Integrated payment processing with Stripe and PayPal for secure transactions.",
                },
                {
                  title: "SEO Metrics Integration",
                  description:
                    "View key SEO metrics like Domain Authority and Spam Score to make informed decisions.",
                },
              ].map((feature, index) => (
                <div key={index} className="flex items-start space-x-4">
                  <CheckCircle className="mt-1 h-6 w-6 flex-shrink-0 text-primary" />
                  <div>
                    <h3 className="font-bold">{feature.title}</h3>
                    <p className="text-muted-foreground">
                      {feature.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* For Publishers Section */}
        <section className="bg-muted py-12 md:py-24">
          <div className="container mx-auto px-6">
            <div className="grid gap-12 md:grid-cols-2 md:items-center">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
              >
                <h2 className="text-3xl font-bold tracking-tight">
                  For Publishers
                </h2>
                <p className="mt-4 text-muted-foreground">
                  Monetize your website with high-quality, relevant content that
                  adds value for your readers.
                </p>
                <ul className="mt-8 space-y-4">
                  <li className="flex items-start">
                    <CheckCircle className="mr-2 h-5 w-5 text-primary" />
                    <span>
                      Earn consistent revenue from your digital real estate
                    </span>
                  </li>
                  <li className="flex items-start">
                    <CheckCircle className="mr-2 h-5 w-5 text-primary" />
                    <span>
                      Receive professionally written content that matches your
                      site's style
                    </span>
                  </li>
                  <li className="flex items-start">
                    <CheckCircle className="mr-2 h-5 w-5 text-primary" />
                    <span>
                      Full control over content approval and placement
                    </span>
                  </li>
                  <li className="flex items-start">
                    <CheckCircle className="mr-2 h-5 w-5 text-primary" />
                    <span>Timely payments with transparent reporting</span>
                  </li>
                </ul>
                <Button className="mt-8" asChild>
                  <Link href="/onboarding/publishers">Join as a Publisher</Link>
                </Button>
              </motion.div>
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="relative h-64 overflow-hidden rounded-lg md:h-96"
              >
                <Image
                  src="https://images.unsplash.com/photo-1553877522-43269d4ea984?q=80&w=1000"
                  alt="Publisher dashboard"
                  fill
                  className="object-cover"
                  onError={(e) => {
                    // @ts-ignore
                    e.target.src =
                      "https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=1000";
                  }}
                />
              </motion.div>
            </div>
          </div>
        </section>

        {/* For Clients Section */}
        <section className="">
          <div className="container mx-auto px-6">
            <div className="grid gap-12 md:grid-cols-2 md:items-center">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
                className="order-2 md:order-1 relative h-64 overflow-hidden rounded-lg md:h-96"
              >
                <Image
                  src="https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?q=80&w=1000"
                  alt="Client dashboard"
                  fill
                  className="object-cover"
                  onError={(e) => {
                    // @ts-ignore
                    e.target.src =
                      "https://images.unsplash.com/photo-1552664730-d307ca884978?q=80&w=1000";
                  }}
                />
              </motion.div>
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="order-1 md:order-2"
              >
                <h2 className="text-3xl font-bold tracking-tight">
                  For Clients
                </h2>
                <p className="mt-4 text-muted-foreground">
                  Acquire high-quality backlinks from relevant websites that
                  boost your SEO performance.
                </p>
                <ul className="mt-8 space-y-4">
                  <li className="flex items-start">
                    <CheckCircle className="mr-2 h-5 w-5 text-primary" />
                    <span>
                      Access to a curated network of quality publishers
                    </span>
                  </li>
                  <li className="flex items-start">
                    <CheckCircle className="mr-2 h-5 w-5 text-primary" />
                    <span>
                      Professional content creation included in all packages
                    </span>
                  </li>
                  <li className="flex items-start">
                    <CheckCircle className="mr-2 h-5 w-5 text-primary" />
                    <span>Detailed reporting and link tracking</span>
                  </li>
                  <li className="flex items-start">
                    <CheckCircle className="mr-2 h-5 w-5 text-primary" />
                    <span>Scalable solutions for businesses of all sizes</span>
                  </li>
                </ul>
                <Button className="mt-8" asChild>
                  <Link href="/onboarding/client">Join as a Client</Link>
                </Button>
              </motion.div>
            </div>
          </div>
        </section>

        {/* For Writers Section */}
        <section className="bg-muted py-12 md:py-24">
          <div className="container mx-auto px-6">
            <div className="grid gap-12 md:grid-cols-2 md:items-center">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
              >
                <h2 className="text-3xl font-bold tracking-tight">
                  For Writers
                </h2>
                <p className="mt-4 text-muted-foreground">
                  Join our network of content creators and get paid for writing
                  high-quality articles.
                </p>
                <ul className="mt-8 space-y-4">
                  <li className="flex items-start">
                    <CheckCircle className="mr-2 h-5 w-5 text-primary" />
                    <span>
                      Consistent writing opportunities in various niches
                    </span>
                  </li>
                  <li className="flex items-start">
                    <CheckCircle className="mr-2 h-5 w-5 text-primary" />
                    <span>
                      Competitive pay rates based on experience and quality
                    </span>
                  </li>
                  <li className="flex items-start">
                    <CheckCircle className="mr-2 h-5 w-5 text-primary" />
                    <span>Flexible schedule and remote work</span>
                  </li>
                  <li className="flex items-start">
                    <CheckCircle className="mr-2 h-5 w-5 text-primary" />
                    <span>
                      Opportunity to build your portfolio and expertise
                    </span>
                  </li>
                </ul>
                <Button className="mt-8" asChild>
                  <Link href="/onboarding/writer">Join as a Writer</Link>
                </Button>
              </motion.div>
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="relative h-64 overflow-hidden rounded-lg md:h-96"
              >
                <Image
                  src="https://images.unsplash.com/photo-1455390582262-044cdead277a?q=80&w=1000"
                  alt="Writer workspace with laptop and notebook"
                  fill
                  className="object-cover"
                  onError={(e) => {
                    // @ts-ignore
                    e.target.src =
                      "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?q=80&w=1000";
                  }}
                />
              </motion.div>
            </div>
          </div>
        </section>

        {/* Real-world Examples Section */}
        <section className="w-full">
          <div className="container px-4 md:px-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="flex flex-col items-center justify-center space-y-4 text-center mb-12"
            >
              <div className="space-y-2">
                <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl">
                  Real-world Examples
                </h2>
                <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                  See how our platform helps businesses improve their SEO
                  performance
                </p>
              </div>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[
                {
                  image:
                    "https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=800",
                  fallback:
                    "https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=800",
                  title: "Tech Startup Growth",
                  description:
                    "A tech startup increased organic traffic by 156% in 6 months using our backlink marketplace.",
                },
                {
                  image:
                    "https://images.unsplash.com/photo-1543286386-713bdd548da4?q=80&w=800",
                  fallback:
                    "https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=800",
                  title: "Publisher Success",
                  description:
                    "How a niche blog generated $5,000 monthly passive income through our platform.",
                },
                {
                  image:
                    "https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?q=80&w=800",
                  fallback:
                    "https://images.unsplash.com/photo-1488190211105-8b0e65b80b4e?q=80&w=800",
                  title: "Writer Opportunities",
                  description:
                    "How freelance writers earn consistent income creating content for backlink orders.",
                },
              ].map((example, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="rounded-lg overflow-hidden border shadow-sm"
                >
                  <div className="aspect-video relative">
                    <Image
                      src={example.image}
                      alt={example.title}
                      width={800}
                      height={800}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        // @ts-ignore
                        e.target.src = example.fallback;
                      }}
                    />
                  </div>
                  <div className="p-6">
                    <h3 className="text-xl font-bold mb-2">{example.title}</h3>
                    <p className="text-muted-foreground mb-4">
                      {example.description}
                    </p>
                    <Button variant="outline" size="sm" asChild>
                      <Link href="/case-studies">Read Case Study</Link>
                    </Button>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="w-full py-12 md:py-24 bg-primary text-primary-foreground">
          <div className="container px-4 md:px-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="flex flex-col items-center justify-center space-y-4 text-center"
            >
              <div className="space-y-2">
                <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl">
                  Ready to Get Started?
                </h2>
                <p className="max-w-[900px] md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                  Join our platform today and revolutionize your backlink
                  strategy
                </p>
              </div>
              <div className="flex flex-col gap-2 min-[400px]:flex-row">
                <Button size="lg" variant="secondary" asChild>
                  <Link href="/register">
                    Create Account <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="bg-transparent border-primary-foreground text-primary-foreground hover:bg-primary-foreground/10"
                  asChild
                >
                  <Link href="/login">Login</Link>
                </Button>
              </div>
            </motion.div>
          </div>
        </section>
        {/* <section className="py-20">
          <div className="container mx-auto px-6">
            <div className="rounded-lg bg-primary p-8 md:p-12 text-center text-primary-foreground">
              <h2 className="text-3xl font-bold tracking-tight">
                Ready to Get Started?
              </h2>
              <p className="mx-auto mt-4 max-w-2xl">
                Join thousands of publishers, clients, and writers already using
                BacklinkPool to grow their businesses.
              </p>
              <Button className="mt-8" size="lg" variant="secondary" asChild>
                <Link href="/register">Create Your Account</Link>
              </Button>
            </div>
          </div>
        </section> */}
      </main>
      <Footer></Footer>
    </div>
  );
}
