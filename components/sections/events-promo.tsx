"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowRight, Star } from "lucide-react";
import { Button } from "@/components/ui/button";

const EVENT_TYPES = [
  {
    title: "Birthday Party",
    image: "/photos/go-karting/go-karting-2.jpg",
  },
  {
    title: "Corporate Party",
    image: "/photos/bowling/bowling-4.jpg",
  }
];

export function EventsPromo() {
  return (
    <section className="py-16 md:py-20 relative overflow-hidden bg-background">
      {/* Background Decorative Elements */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-secondary/5 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-[600px] h-[600px] bg-primary/5 blur-[120px] rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-8 text-center md:text-left">
          <div className="w-full space-y-3 mx-auto md:mx-0">
            <span className="bg-secondary/10 text-secondary border border-secondary/20 text-[10px] px-4 py-1.5 rounded-none font-black uppercase tracking-[0.3em] inline-flex items-center gap-2">
              <Star className="w-3 h-3 fill-current" /> Premium Bookings
            </span>
            <h2 className="font-display text-5xl md:text-6xl lg:text-7xl font-black text-foreground uppercase tracking-tightest leading-[0.9] whitespace-nowrap">
              Host Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-primary/80 to-primary/40">Big Event</span>
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {EVENT_TYPES.map((event, idx) => (
            <motion.div
              key={event.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.2, duration: 0.6 }}
              className="relative group h-[400px] overflow-hidden border border-border/10 bg-background-secondary/50 backdrop-blur-sm"
            >

              {/* Image with overlay */}
              <div className="absolute inset-0 z-0">
                <Image
                  src={event.image}
                  alt={event.title}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-1000"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
              </div>

              {/* Content Containers */}
              <div className="absolute inset-0 z-10 p-8 flex flex-col items-center justify-center text-center">
                <div className="space-y-6">
                  <h3 className="font-display text-5xl md:text-6xl font-black text-white uppercase tracking-tightest drop-shadow-2xl">
                    {event.title}
                  </h3>
                  
                  <div className="relative z-30">
                    <Button 
                      asChild
                      variant="cta"
                      className="h-12 px-8 font-display text-sm font-black uppercase tracking-widest shadow-xl shadow-primary/20 hover:scale-105 transition-transform"
                    >
                      <Link href={`/contact?type=${encodeURIComponent(event.title)}`}>
                        Inquire Now <ArrowRight className="w-4 h-4 ml-2" />
                      </Link>
                    </Button>
                  </div>
                </div>
              </div>

              {/* Hover Borders */}
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary/50 to-transparent scale-x-0 group-hover:scale-x-100 transition-transform duration-700" />
              <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary/50 to-transparent scale-x-0 group-hover:scale-x-100 transition-transform duration-700" />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
