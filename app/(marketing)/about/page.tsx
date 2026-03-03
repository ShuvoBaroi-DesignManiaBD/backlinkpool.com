"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Award, BarChart2, Lightbulb } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-white">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Hero Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mx-auto max-w-3xl text-center"
        >
          <h1 className="text-5xl font-bold tracking-tight sm:text-6xl text-primary">
            About BacklinkPool
          </h1>
          <p className="mt-6 text-xl text-gray-600">
            Connecting publishers, clients, and writers in the backlink
            ecosystem
          </p>
        </motion.div>

        {/* Mission Section */}
        <div className="mt-24 grid gap-12 md:grid-cols-2 items-center">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <h2 className="text-3xl font-bold text-primary">Our Mission</h2>
            <p className="mt-6 text-lg text-gray-600 leading-relaxed">
              At BacklinkPool, we're on a mission to transform the backlink
              marketplace by creating a transparent, efficient, and high-quality
              platform that connects publishers with SEO agencies and
              businesses.
            </p>
            <p className="mt-4 text-lg text-gray-600 leading-relaxed">
              We believe that quality backlinks should be accessible to
              businesses of all sizes, and that publishers should be fairly
              compensated for their valuable digital real estate. Our platform
              is designed to eliminate the traditional pain points of backlink
              acquisition while maintaining the highest standards of quality and
              relevance.
            </p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="relative h-[500px] rounded-2xl overflow-hidden shadow-xl"
          >
            <Image
              src="https://images.unsplash.com/photo-1552664730-d307ca884978?q=80&w=1000"
              alt="Team collaboration"
              fill
              className="object-cover"
              priority
              onError={(e) => {
                // @ts-ignore
                e.target.src =
                  "https://images.unsplash.com/photo-1600880292203-757bb62b4baf?q=80&w=1000";
              }}
            />
          </motion.div>
        </div>

        {/* Values Section */}
        <div className="mt-24">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-3xl font-bold text-center text-primary"
          >
            Our Values
          </motion.h2>
          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {[
              {
                title: "Quality",
                description:
                  "We prioritize quality over quantity, ensuring that every backlink provides real value to both publishers and clients.",
                Icon: Award,
                image:
                  "https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=500",
                imageFallback:
                  "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?q=80&w=500",
              },
              {
                title: "Transparency",
                description:
                  "We believe in complete transparency in pricing, metrics, and processes, so all parties know exactly what to expect.",
                Icon: BarChart2,
                image:
                  "https://images.unsplash.com/photo-1491895200222-0fc4a4c35e18?q=80&w=500",
                imageFallback:
                  "https://images.unsplash.com/photo-1554224155-6726b3ff858f?q=80&w=500",
              },
              {
                title: "Innovation",
                description:
                  "We continuously improve our platform and processes to provide the best possible experience for all users.",
                Icon: Lightbulb,
                image:
                  "https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=500",
                imageFallback:
                  "https://images.unsplash.com/photo-1519389950473-47ba0277781c?q=80&w=500",
              },
            ].map((value, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="bg-white rounded-xl border border-gray-100 p-8 shadow-lg hover:shadow-xl transition-shadow duration-300 relative overflow-hidden group"
              >
                <div className="absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity duration-300">
                  <Image
                    src={value.image}
                    alt={value.title}
                    fill
                    className="object-cover"
                    onError={(e) => {
                      // @ts-ignore
                      e.target.src = value.imageFallback;
                    }}
                  />
                </div>
                <div className="relative z-10">
                  <div className="h-12 w-12 mb-6 rounded-lg bg-primary/10 flex items-center justify-center">
                    <value.Icon className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="text-xl font-bold text-primary">
                    {value.title}
                  </h3>
                  <p className="mt-4 text-gray-600 leading-relaxed">
                    {value.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Team Section */}
        {/* <div className="mt-24">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-3xl font-bold text-center text-primary"
          >
            Our Team
          </motion.h2>
          <div className="mt-12 grid gap-8 md:grid-cols-4">
            {[
              {
                name: "Alex Johnson",
                role: "CEO & Founder",
                image:
                  "https://images.unsplash.com/photo-1560250097-0b93528c311a?q=80&w=300",
                imageFallback:
                  "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=300",
                bio: "SEO veteran with 15+ years of experience in digital marketing and link building.",
              },
              {
                name: "Sarah Chen",
                role: "CTO",
                image:
                  "https://images.unsplash.com/photo-1580489944761-15a19d654956?q=80&w=300",
                imageFallback:
                  "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?q=80&w=300",
                bio: "Tech leader with expertise in building scalable platforms and marketplace solutions.",
              },
              {
                name: "Michael Rodriguez",
                role: "Head of Publisher Relations",
                image:
                  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=300",
                imageFallback:
                  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=300",
                bio: "Former publisher who understands the needs and challenges of content creators.",
              },
              {
                name: "Emma Wilson",
                role: "Head of Client Success",
                image:
                  "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=300",
                imageFallback:
                  "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=300",
                bio: "Customer success expert focused on delivering exceptional results for clients.",
              },
            ].map((member, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="text-center group"
              >
                <div className="relative mx-auto h-48 w-48 overflow-hidden rounded-full border-4 border-white shadow-lg transition-transform duration-300 group-hover:scale-105">
                  <Image
                    src={member.image}
                    alt={member.name}
                    fill
                    className="object-cover"
                    onError={(e) => {
                      // @ts-ignore
                      e.target.src = member.imageFallback;
                    }}
                  />
                </div>
                <h3 className="mt-6 text-xl font-bold text-gray-900">
                  {member.name}
                </h3>
                <p className="text-sm font-medium text-primary">
                  {member.role}
                </p>
                <p className="mt-4 text-sm text-gray-600 leading-relaxed">
                  {member.bio}
                </p>
              </motion.div>
            ))}
          </div>
        </div> */}

        {/* CTA Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mt-24 rounded-2xl bg-gradient-to-r from-[#111827] to-[#3c4c61] p-12 text-center text-white"
        >
          <h2 className="text-3xl font-bold">Join Our Growing Network</h2>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-white/90">
            Whether you're a publisher looking to monetize your website, a
            business seeking quality backlinks, or a writer wanting to create
            content, we'd love to have you join our community.
          </p>
          <div className="mt-8 flex justify-center gap-6">
            <Button
              asChild
              size="lg"
              variant="secondary"
              className="text-[#111827] hover:bg-white font-semibold"
            >
              <Link href="/register">
                Get Started <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="text-primary bg-transparent text-white hover:bg-white/10 hover:text-white font-semibold"
            >
              <Link href="/contact">Contact Us</Link>
            </Button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
