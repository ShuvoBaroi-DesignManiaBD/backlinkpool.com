"use client";

import { Mail, MapPin, Phone } from "lucide-react";
import { motion } from "framer-motion";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { fadeInUp, staggerContainer, listItem } from "@/lib/animations";

export default function ContactPage() {
  return (
    <motion.div
      variants={staggerContainer}
      initial="initial"
      animate="animate"
      className="container py-10 max-w-6xl mx-auto"
    >
      <motion.div variants={fadeInUp} className="mx-auto max-w-3xl text-center">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
          Contact Us
        </h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Have questions or need assistance? We're here to help.
        </p>
      </motion.div>

      <motion.div
        variants={staggerContainer}
        className="mt-16 grid gap-8 md:grid-cols-3"
      >
        {[
          {
            icon: Phone,
            title: "Phone",
            subtitle: "Mon-Fri from 8am to 5pm",
            contact: "+1 (555) 123-4567",
            href: "tel:+1-555-123-4567",
          },
          {
            icon: Mail,
            title: "Email",
            subtitle: "We'll respond within 24 hours",
            contact: "support@BacklinkPool.com",
            href: "mailto:support@BacklinkPool.com",
          },
          {
            icon: MapPin,
            title: "Office",
            subtitle: "Come say hello at our office",
            contact: "123 Market St, Suite 456\nSan Francisco, CA 94103",
            href: null,
          },
        ].map((item, index) => (
          <motion.div key={index} variants={listItem}>
            <Card className="group hover:shadow-lg transition-shadow duration-300">
              <CardContent className="flex flex-col items-center text-center p-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 group-hover:bg-primary/20 transition-colors duration-300">
                  <item.icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="mt-4 text-lg font-bold">{item.title}</h3>
                <p className="mt-2 text-muted-foreground">{item.subtitle}</p>
                <p className="mt-2">
                  {item.href ? (
                    <a
                      href={item.href}
                      className="text-primary hover:underline"
                    >
                      {item.contact}
                    </a>
                  ) : (
                    item.contact.split("\n").map((line, i) => (
                      <span key={i} className="block">
                        {line}
                      </span>
                    ))
                  )}
                </p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </motion.div>

      <motion.div variants={fadeInUp} className="mx-auto mt-16 max-w-3xl">
        <Card className="hover:shadow-lg transition-shadow duration-300">
          <CardContent className="p-8">
            <h2 className="text-2xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              Send us a message
            </h2>
            <p className="mt-2 text-muted-foreground">
              Fill out the form below and we'll get back to you as soon as
              possible.
            </p>
            <form className="mt-8 space-y-6">
              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="name">Name</Label>
                  <Input
                    id="name"
                    placeholder="Your name"
                    className="transition-all duration-300 focus:ring-2 focus:ring-primary/20"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="Your email"
                    className="transition-all duration-300 focus:ring-2 focus:ring-primary/20"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="subject">Subject</Label>
                <Input
                  id="subject"
                  placeholder="How can we help you?"
                  className="transition-all duration-300 focus:ring-2 focus:ring-primary/20"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="message">Message</Label>
                <Textarea
                  id="message"
                  placeholder="Your message"
                  className="min-h-[120px] transition-all duration-300 focus:ring-2 focus:ring-primary/20"
                />
              </div>
              <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Button
                  type="submit"
                  className="w-full md:w-auto bg-primary hover:bg-primary/90 text-white"
                >
                  Send Message
                </Button>
              </motion.div>
            </form>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
}
