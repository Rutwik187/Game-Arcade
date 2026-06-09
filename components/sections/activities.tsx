"use client"

import { motion, Variants } from "framer-motion"
import { ArrowRight, Clock, Users, Flame } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { useActivityImages } from "@/lib/hooks/use-activity-images"

/** Static metadata per activity — used for labels, links, and styling. */
const ACTIVITY_META = [
  {
    sanitySlug: "go-karting",
    name: "Go-Karting",
    price: "499",
    href: "/activities/pro-go-karting",
    desc: "The only indoor go-karting track.",
    tag: "MOST POPULAR",
    tagColor: "badge-action",
    accentColor: "bg-primary",
    textAccent: "text-primary",
    borderAccent: "border-primary",
    fallbackImage: "/photos/go-karting/go-karting-primary.jpg",
  },
  {
    sanitySlug: "bowling",
    name: "Bowling",
    price: "349",
    href: "/activities/cosmic-bowling",
    desc: "Neon lights, music & perfect strikes.",
    tag: "GREAT FOR GROUPS",
    tagColor: "badge-navy",
    accentColor: "bg-secondary",
    textAccent: "text-secondary",
    borderAccent: "border-secondary",
    fallbackImage: "/photos/bowling/bowling-primary.jpg",
  },
  {
    sanitySlug: "paintball",
    name: "Paintball",
    price: "599",
    href: "/activities/tactical-paintball",
    desc: "Squad Up. Step In. Own the Arena — Pune's Only Indoor Paintball War Zone.",
    tag: "ADRENALINE RUSH",
    tagColor: "badge-accent",
    accentColor: "bg-warning/20",
    textAccent: "text-warning",
    borderAccent: "border-warning/30",
    fallbackImage: "/photos/paintball/paintball-primary.jpg",
  },
  {
    sanitySlug: "arcade",
    name: "FEC Area",
    price: "499",
    href: "/activities/vr-multiplayer",
    desc: "Arcade games including VR games, ticket redemption games, FX1 stimulator, soft play for kids, and kiddie rides.",
    tag: "IMMERSIVE",
    tagColor: "badge-navy",
    accentColor: "bg-secondary/10",
    textAccent: "text-secondary",
    borderAccent: "border-secondary/20",
    fallbackImage: "/photos/arcade/arcade-1.png",
  },
  {
    sanitySlug: "carnival",
    name: "Happy Hippo Carnival",
    price: "399",
    href: "/activities/carnival",
    desc: "Fun-filled carnival rides and games for all ages.",
    tag: "NEW",
    tagColor: "badge-action",
    accentColor: "bg-primary/10",
    textAccent: "text-primary",
    borderAccent: "border-primary/20",
    fallbackImage: "/photos/carnival/carnival-1.png",
  },
]

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1, delayChildren: 0.1 } },
}

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 30 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: "easeOut" },
  },
}

export function ActivitiesSection() {
  const { data: imageMap } = useActivityImages()

  return (
    <section className="relative w-full bg-background py-32 border-t border-border/40 overflow-hidden">
      {/* Decorative background elements */}
      <div className="absolute top-12 right-0 w-64 h-64 bg-primary/5 blur-[80px] pointer-events-none" />
      <div className="absolute bottom-12 left-0 w-48 h-48 bg-secondary/5 blur-[80px] pointer-events-none" />

      {/* Section header */}
      <div className="max-w-7xl mx-auto px-6 relative z-10 mb-4">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
          <div>
            <span className="badge-sport badge-action mb-3 inline-flex">
              <Flame className="w-3 h-3 mr-1.5 fill-current" /> PICK YOUR ADRENALINE
            </span>
            <h2 className="font-display text-5xl md:text-6xl text-foreground tracking-wide font-bold">
              Our Activities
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
        className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-5 mt-10 relative z-10"
      >
        {ACTIVITY_META.map((activity, i) => {
          const sanityData = imageMap?.[activity.sanitySlug]
          const imageSrc = sanityData?.primaryImageUrl ?? activity.fallbackImage

          return (
            <motion.div key={i} variants={fadeUp}>
              <Link href={activity.href} className="block group h-full">
                <div className={`relative bg-card rounded-none overflow-hidden border border-border/60 hover:border-transparent shadow-sm hover:shadow-xl transition-all duration-400 h-[500px] flex flex-col group-hover:-translate-y-1`}>

                  {/* Image */}
                  <div className="relative h-[65%] w-full overflow-hidden flex-shrink-0">
                    <Image
                      src={imageSrc}
                      alt={activity.name}
                      fill
                      unoptimized
                      className="object-cover object-top group-hover:scale-108 transition-transform duration-600 ease-out"
                    />
                    {/* Gradient overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />

                    {/* Tag badge */}
                    <div className="absolute top-3 left-3">
                      <span className={`badge-sport ${activity.tagColor}`}>{activity.tag}</span>
                    </div>

                    {/* Price */}
                    <div className="absolute bottom-3 right-3 bg-black/40 backdrop-blur-md px-3 py-1 rounded-none font-stat text-sm font-bold text-white shadow-sm">
                      From ₹{activity.price}
                    </div>
                  </div>

                  {/* Content */}
                  <div className={`flex-1 p-5 flex flex-col border-t-[3px] ${activity.borderAccent} bg-card`}>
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
          )
        })}
      </motion.div>
    </section>
  )
}
