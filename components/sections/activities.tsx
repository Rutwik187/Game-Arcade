"use client"

import { motion, Variants } from "framer-motion"
import { ArrowRight } from "lucide-react"
import Image from "next/image"
import Link from "next/link"

const siteActivities = [
  { name: "Go-Karting", price: "499", image: "/images/go-karting.jpg", href: "/activities/pro-go-karting", desc: "Experience the thrill of high-speed racing on our pro circuit." },
  { name: "Bowling", price: "349", image: "/images/bowling.jpg", href: "/activities/cosmic-bowling", desc: "Neon lights, pumping music, and perfect strikes." },
  { name: "Paintball", price: "599", image: "/images/paintball.jpg", href: "/activities/tactical-paintball", desc: "Tactical team combat across varied urban and jungle zones." },
  { name: "VR Gaming", price: "499", image: "/images/vr-gaming.jpeg", href: "/activities/vr-multiplayer", desc: "Step into entirely new worlds with our state-of-the-art virtual reality experiences." },
]

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1, delayChildren: 0.2 } }
}

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 30 },
  show: {
    opacity: 1, y: 0,
    transition: { duration: 0.8, ease: "easeOut" }
  }
}

export function ActivitiesSection() {
  return (
    <section className="relative w-full bg-background py-24 border-t border-border/10 overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[150px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 relative z-10 text-center mb-16">
        <h2 className="font-display text-4xl md:text-5xl font-black uppercase text-foreground tracking-tight">
          Choose Your <span className="text-gradient-accent">Thrill</span>
        </h2>
        <p className="font-body text-muted-foreground mt-4 max-w-xl mx-auto text-lg">
          State-of-the-art facilities engineered for maximum adrenaline. Whether you're chasing lap records or striking out, we've got you covered.
        </p>
      </div>

      <motion.div
        variants={container}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-100px" }}
        className="max-w-7xl mx-auto px-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 relative z-10"
      >
        {siteActivities.map((activity, i) => (
          <motion.div key={i} variants={fadeUp}>
            <Link href={activity.href} className="block group">
              <div className="relative bg-background-elevated border border-border/20 rounded-2xl overflow-hidden hover:border-primary/50 hover:shadow-[0_0_30px_hsl(var(--primary)/0.15)] transition-all duration-500 h-[450px] flex flex-col">

                {/* Image Area */}
                <div className="relative h-2/3 w-full overflow-hidden">
                  <Image
                    src={activity.image}
                    alt={activity.name}
                    fill
                    unoptimized
                    className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-background-elevated via-background-elevated/40 to-transparent" />
                  <div className="absolute top-4 right-4 bg-background/80 backdrop-blur-md border border-border/50 px-3 py-1 rounded-full font-mono text-xs text-foreground font-semibold">
                    From ₹{activity.price}
                  </div>
                </div>

                {/* Content Area */}
                <div className="flex-1 px-8 pb-8 flex flex-col justify-end bg-background-elevated z-10 -mt-12 relative">
                  <h3 className="font-display font-black text-3xl uppercase tracking-wide text-foreground group-hover:text-primary transition-colors">
                    {activity.name}
                  </h3>
                  <p className="font-body text-sm text-muted-foreground mt-2 line-clamp-2">
                    {activity.desc}
                  </p>

                  <div className="flex items-center gap-2 mt-4 text-primary font-body text-sm font-bold uppercase tracking-widest opacity-0 -translate-x-4 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300">
                    Explore <ArrowRight className="w-4 h-4" />
                  </div>
                </div>

                {/* Bottom Hover Line */}
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-accent scale-x-0 group-hover:scale-x-100 transition-transform origin-left duration-500" />
              </div>
            </Link>
          </motion.div>
        ))}
      </motion.div>
    </section>
  )
}
