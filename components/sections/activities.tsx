"use client"

import { motion, Variants } from "framer-motion"
import { ArrowRight, Clock, Users } from "lucide-react"
import Image from "next/image"
import Link from "next/link"

const siteActivities = [
  {
    name: "Go-Karting",
    price: "499",
    image: "/images/go-karting.jpg",
    href: "/activities/pro-go-karting",
    desc: "High-speed racing on our pro circuit.",
    tag: "MOST POPULAR",
    tagColor: "badge-red",
    accentColor: "bg-primary",
    textAccent: "text-primary",
    borderAccent: "border-primary"
  },
  {
    name: "Bowling",
    price: "349",
    image: "/images/bowling.jpg",
    href: "/activities/cosmic-bowling",
    desc: "Neon lights, music & perfect strikes.",
    tag: "GREAT FOR GROUPS",
    tagColor: "badge-blue",
    accentColor: "bg-secondary",
    textAccent: "text-secondary",
    borderAccent: "border-secondary"
  },
  {
    name: "Paintball",
    price: "599",
    image: "/images/paintball.jpg",
    href: "/activities/tactical-paintball",
    desc: "Tactical team combat in varied zones.",
    tag: "ADRENALINE RUSH",
    tagColor: "badge-yellow",
    accentColor: "bg-[hsl(38_95%_52%)]",
    textAccent: "text-[hsl(38_95%_52%)]",
    borderAccent: "border-[hsl(38_95%_52%)]"
  },
  {
    name: "VR Gaming",
    price: "499",
    image: "/images/vr-gaming.jpeg",
    href: "/activities/vr-multiplayer",
    desc: "Step into new worlds with state-of-the-art VR.",
    tag: "IMMERSIVE",
    tagColor: "badge-blue",
    accentColor: "bg-[hsl(270_80%_55%)]",
    textAccent: "text-[hsl(270_80%_55%)]",
    borderAccent: "border-[hsl(270_80%_55%)]"
  },
]

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1, delayChildren: 0.1 } }
}

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 30 },
  show: {
    opacity: 1, y: 0,
    transition: { duration: 0.7, ease: "easeOut" }
  }
}

export function ActivitiesSection() {
  return (
    <section className="relative w-full bg-background py-24 border-t border-border/40 overflow-hidden">
      {/* Decorative background elements */}
      <div className="absolute top-12 right-0 w-64 h-64 rounded-full bg-primary/5 blur-[80px] pointer-events-none" />
      <div className="absolute bottom-12 left-0 w-48 h-48 rounded-full bg-secondary/5 blur-[80px] pointer-events-none" />

      {/* Section header */}
      <div className="max-w-7xl mx-auto px-6 relative z-10 mb-4">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
          <div>
            <span className="badge-sport badge-red mb-3 inline-flex">
              ⚡ Choose Your Thrill
            </span>
            <h2 className="font-display text-5xl md:text-6xl text-foreground tracking-wide">
              OUR ACTIVITIES
            </h2>
            <p className="font-body text-muted-foreground mt-3 max-w-lg text-base">
              State-of-the-art facilities built for maximum adrenaline. From speed records to strike zones — we&apos;ve got you covered.
            </p>
          </div>
          <Link
            href="/activities"
            className="flex items-center gap-2 font-body font-semibold text-primary hover:text-primary/80 transition-colors shrink-0 group"
          >
            View All Activities
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
        <div className="speed-divider mt-6" />
      </div>

      {/* ActivityGrid */}
      <motion.div
        variants={container}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-80px" }}
        className="max-w-7xl mx-auto px-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-10 relative z-10"
      >
        {siteActivities.map((activity, i) => (
          <motion.div key={i} variants={fadeUp}>
            <Link href={activity.href} className="block group h-full">
              <div className={`relative bg-white rounded-2xl overflow-hidden border border-border/60 hover:border-transparent shadow-sm hover:shadow-xl transition-all duration-400 h-[440px] flex flex-col group-hover:-translate-y-1`}>
                
                {/* Image */}
                <div className="relative h-[55%] w-full overflow-hidden flex-shrink-0">
                  <Image
                    src={activity.image}
                    alt={activity.name}
                    fill
                    unoptimized
                    className="object-cover group-hover:scale-108 transition-transform duration-600 ease-out"
                  />
                  {/* Gradient overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
                  
                  {/* Tag badge */}
                  <div className="absolute top-3 left-3">
                    <span className={`badge-sport ${activity.tagColor}`}>{activity.tag}</span>
                  </div>
                  
                  {/* Price */}
                  <div className="absolute bottom-3 right-3 bg-white/95 backdrop-blur-sm px-3 py-1 rounded-full font-stat text-sm font-bold text-foreground shadow-sm">
                    From ₹{activity.price}
                  </div>
                </div>

                {/* Content */}
                <div className={`flex-1 p-5 flex flex-col border-t-[3px] ${activity.borderAccent} bg-white`}>
                  <h3 className={`font-display text-3xl tracking-wide text-foreground group-hover:${activity.textAccent} transition-colors`}>
                    {activity.name}
                  </h3>
                  <p className="font-body text-sm text-muted-foreground mt-1.5 flex-1 line-clamp-2">
                    {activity.desc}
                  </p>
                  
                  <div className={`flex items-center gap-1.5 mt-4 ${activity.textAccent} font-body text-sm font-bold`}>
                    <span>Book Now</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-200" />
                  </div>
                </div>
              </div>
            </Link>
          </motion.div>
        ))}
      </motion.div>
    </section>
  )
}
