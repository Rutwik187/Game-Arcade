"use client"

import { motion, Variants } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Target, Crosshair, ArrowRight, ChevronDown, Star } from "lucide-react"


const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.2 } }
}

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 32, filter: "blur(4px)" },
  show: {
    opacity: 1, y: 0, filter: "blur(0px)",
    transition: { duration: 0.7, ease: "easeOut" }
  }
}

export function HeroSection() {
  return (
    <section className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden bg-background">

      {/* ── Background Layers ── */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Gradient blobs */}
        <motion.div className="absolute top-[-20%] right-[-10%] w-[600px] h-[600px] rounded-full bg-primary/8 blur-[120px]"
          animate={{ x: [0, 30, 0], y: [0, -20, 0] }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }} />
        <motion.div className="absolute bottom-[-10%] left-[-5%] w-[400px] h-[400px] rounded-full bg-secondary/5 blur-[100px]"
          animate={{ x: [0, -20, 0], y: [0, 15, 0] }}
          transition={{ duration: 16, repeat: Infinity, ease: "easeInOut", delay: 2 }} />

        {/* Carbon texture */}
        <div className="absolute inset-0 opacity-[0.03]"
          style={{ backgroundImage: `repeating-linear-gradient(45deg, hsl(var(--foreground)) 0px, hsl(var(--foreground)) 1px, transparent 1px, transparent 8px)` }} />

        {/* Speed lines */}
        <div className="absolute top-[15%] left-[-10%] w-[120%] h-[1px] bg-gradient-to-r from-transparent via-primary/20 to-transparent rotate-[-8deg]" />
        <div className="absolute top-[18%] left-[-10%] w-[120%] h-[1px] bg-gradient-to-r from-transparent via-primary/10 to-transparent rotate-[-8deg]" />
        
        {/* Vignette edge darkening */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,hsl(var(--background))_100%)] opacity-80" />
      </div>

      {/* ── Main Content ── */}
      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-6 flex flex-col items-center text-center"
      >
        {/* Badge */}
        <motion.div variants={fadeUp} className="mb-6">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-primary/30 bg-primary/8 backdrop-blur-sm">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            <span className="font-body text-xs uppercase tracking-[0.2em] text-primary font-semibold">
              Now Open for Bookings
            </span>
          </div>
        </motion.div>

        {/* Headline */}
        <motion.div variants={fadeUp} className="mb-8">
          <p className="font-display font-black text-xl uppercase tracking-[0.3em] text-muted-foreground mb-1">
            Raipur's Premier
          </p>
          <h1
            className="font-display font-black uppercase leading-[0.88] tracking-tight text-foreground"
            style={{ fontSize: 'clamp(4rem, 13vw, 11rem)' }}
          >
            High<br />
            <span className="text-gradient-accent">Octane</span>
          </h1>
          <p className="font-display font-black text-2xl md:text-4xl uppercase tracking-[0.1em] text-muted-foreground mt-3">
            Adventure Awaits
          </p>
        </motion.div>

        {/* Activities row */}
        <motion.div variants={fadeUp} className="flex items-center justify-center gap-3 md:gap-6 mb-10 flex-wrap">
          {[
            { icon: <Target className="w-4 h-4" />, label: "Go-Karting" },
            { icon: <Target className="w-4 h-4" />, label: "Bowling" },
            { icon: <Crosshair className="w-4 h-4" />, label: "Paintball" },
          ].map((item, i) => (
            <div key={i} className="flex items-center gap-3">
              {i > 0 && <span className="w-1 h-1 rounded-full bg-primary/60" />}
              <div className="flex items-center gap-1.5 text-muted-foreground hover:text-foreground transition-colors group cursor-default">
                <span className="text-primary group-hover:scale-110 transition-transform">{item.icon}</span>
                <span className="font-display text-sm md:text-base uppercase tracking-widest font-bold">{item.label}</span>
              </div>
            </div>
          ))}
        </motion.div>

        {/* CTAs */}
        <motion.div variants={fadeUp} className="flex flex-col items-center gap-4">
          <div className="flex flex-col sm:flex-row items-center gap-3">
            <Button variant="cta" size="xl"
              className="w-full sm:w-auto min-w-[220px] animate-pulse-glow font-display tracking-widest">
              BOOK YOUR SLOT
            </Button>
            <Button variant="outline" size="xl"
              className="w-full sm:w-auto min-w-[220px] font-display tracking-widest hover:border-primary/60 hover:text-primary">
              EXPLORE ACTIVITIES
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </div>

          <div className="flex items-center gap-2 text-muted-foreground mt-4">
            <div className="flex -space-x-2">
              {[1,2,3,4].map(n => (
                <div key={n} className="w-6 h-6 rounded-full bg-background-elevated border border-border" />
              ))}
            </div>
            <span className="font-body text-xs">
              <span className="text-foreground font-semibold">10,000+</span> adventures booked
            </span>
            <div className="flex">
              {[1,2,3,4,5].map(n => (
                <Star key={n} className="w-3 h-3 fill-secondary text-secondary" />
              ))}
            </div>
          </div>
        </motion.div>
      </motion.div>



      {/* ── Scroll Cue ── */}
      <motion.div
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1"
        animate={{ y: [0, 8, 0] }}
        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
      >
        <span className="font-body text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Scroll</span>
        <ChevronDown className="w-4 h-4 text-muted-foreground" />
      </motion.div>

    </section>
  )
}
