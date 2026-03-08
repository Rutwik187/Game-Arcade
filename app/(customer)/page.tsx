"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion, Variants } from "framer-motion";
import { Star } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { CountUp } from "@/components/common/count-up";

// Dummy data for activities
const ACTIVITIES = [
  {
    title: "Go-Karting",
    price: "₹499",
    image: "/images/go-karting.jpg",
    href: "/activities/go-karting",
  },
  {
    title: "Bowling",
    price: "₹399",
    image: "/images/bowling.jpg",
    href: "/activities/bowling",
  },
  {
    title: "Paintball",
    price: "₹599",
    image: "/images/paintball.jpg",
    href: "/activities/paintball",
  },
];

const container: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } },
};

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
};

export default function HomePage() {
  const shouldReduceMotion = useReducedMotion();
  const [timeLeft, setTimeLeft] = React.useState(3600); // 1 hour for demo

  React.useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, "0");
    const s = (seconds % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.3 }}
      className="flex flex-col w-full"
    >
      {/* ── HERO SECTION ── */}
      <section className="min-h-[90vh] bg-gradient-hero carbon-texture relative overflow-hidden flex items-center pt-24 pb-16">
        {/* Animated background blobs (CSS keyframes alternative via absolute divs) */}
        <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-primary/20 rounded-full blur-[120px] mix-blend-screen animate-pulse-glow" />
        <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-secondary/10 rounded-full blur-[100px] mix-blend-screen animate-pulse-glow" style={{ animationDelay: "1s" }} />

        <div className="max-w-7xl mx-auto px-6 w-full relative z-10">
          <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="flex flex-col gap-6 max-w-4xl"
          >
            <motion.h1 variants={fadeUp} className="font-display font-black text-[clamp(3rem,8vw,6rem)] uppercase leading-[0.85] text-foreground tracking-tighter">
              Feel The
              <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary inline-block py-2">
                Adrenaline
              </span>
            </motion.h1>
            <motion.p variants={fadeUp} className="font-stat text-secondary text-xl tracking-widest uppercase">
              The Ultimate Arcade & Adventure Destination
            </motion.p>
            <motion.div variants={fadeUp} className="flex flex-col sm:flex-row gap-4 mt-4">
              <Button variant="cta" size="xl" asChild>
                <Link href="/book">BOOK NOW &rarr;</Link>
              </Button>
              <Button variant="outline" size="xl" asChild>
                <Link href="/activities">EXPLORE ACTIVITIES</Link>
              </Button>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ── ACTIVITY CARDS STRIP ── */}
      <section className="py-16 px-6 max-w-7xl mx-auto w-full -mt-24 relative z-20">
        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-100px" }}
          variants={container}
          className="grid grid-cols-1 md:grid-cols-3 gap-6"
        >
          {ACTIVITIES.map((activity) => (
            <motion.div key={activity.title} variants={fadeUp}>
              <Link href={activity.href} className="block">
                <Card className="relative overflow-hidden aspect-[4/5] group cursor-pointer bg-background-secondary border-border/10 hover:border-primary/60 hover:glow-primary-sm transition-all duration-500 rounded-xl">
                  <Image
                    src={activity.image}
                    alt={activity.title}
                    fill
                    className={cn(
                      "object-cover transition-transform duration-700",
                      !shouldReduceMotion && "group-hover:scale-105"
                    )}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/20 to-transparent" />
                  
                  <Badge variant="secondary" className="absolute top-4 right-4 font-mono text-base border-border">
                    From {activity.price}
                  </Badge>

                  <div className="absolute bottom-6 left-6 right-6">
                    <h3 className="font-display font-black text-4xl text-foreground uppercase tracking-tight group-hover:text-primary transition-colors">
                      {activity.title}
                    </h3>
                  </div>
                </Card>
              </Link>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* ── STATS BAR ── */}
      <section className="bg-background-secondary border-y border-border/10 py-12">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8 divide-x divide-border/5">
          {[
            { value: 15, label: "Activities", suffix: "+" },
            { value: 50, label: "Karts Ready", suffix: "" },
            { value: 10, label: "Bowling Lanes", suffix: "" },
            { value: 100, label: "Happy Racers daily", suffix: "k" },
          ].map((stat, i) => (
            <div key={i} className="flex flex-col items-center justify-center text-center px-4">
              <div className="flex items-center text-primary font-stat text-5xl font-bold">
                <CountUp to={stat.value} duration={2} />
                <span>{stat.suffix}</span>
              </div>
              <span className="font-body text-xs uppercase tracking-widest text-muted-foreground mt-2">
                {stat.label}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* ── OFFERS / COMBOS ── */}
      <section className="py-24 max-w-7xl mx-auto px-6 w-full object-cover">
        <div className="flex flex-col md:flex-row gap-12 items-center bg-background-elevated rounded-2xl border border-border/10 p-8 md:p-12 overflow-hidden relative">
          <div className="absolute top-0 right-0 w-64 h-full bg-gradient-accent opacity-10 skew-x-12 translate-x-1/2" />
          
          <div className="flex-1 space-y-6 relative z-10">
            <Badge className="bg-primary/20 text-primary border-primary/30 text-sm py-1">WEEKEND PASS • SAVE 20%</Badge>
            <h2 className="font-display text-4xl md:text-5xl font-black uppercase text-foreground">
              All-Access Thrill Pass
            </h2>
            <p className="font-body text-muted-foreground max-w-md">
              Get access to Go-Karting, Bowling, and Paintball for an entire day. Limited time offer ending soon.
            </p>
            <div className="flex flex-wrap items-center gap-6 pt-2">
              <div className="flex items-center gap-4 bg-background-secondary px-6 py-3 rounded-lg border border-border/10">
                <span className="font-body text-xs uppercase tracking-widest text-muted-foreground">Ends In</span>
                <span className="font-mono text-secondary text-3xl font-bold shadow-sm">{formatTime(timeLeft)}</span>
              </div>
              <Button variant="glow" size="xl">CLAIM OFFER &rarr;</Button>
            </div>
          </div>
          
          <div className="flex-1 w-full mx-auto max-w-sm relative z-10">
             <Card className="bg-glass border-border/10 p-6 flex flex-col gap-4 glow-primary-sm">
                <div className="font-stat text-3xl font-bold flex justify-between items-center">
                  <span className="text-muted-foreground line-through text-xl">₹2499</span>
                  <span className="text-secondary text-5xl">₹1999</span>
                </div>
                <div className="speed-divider w-full" />
                <ul className="space-y-3 font-body text-sm text-foreground">
                  <li className="flex items-center gap-2">✓ 2 Go-Karting Sessions</li>
                  <li className="flex items-center gap-2">✓ 1 Game of Bowling</li>
                  <li className="flex items-center gap-2">✓ 100 Paintballs</li>
                  <li className="flex items-center gap-2">✓ Free Energy Drink</li>
                </ul>
             </Card>
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ── */}
      <section className="py-16 px-6 max-w-7xl mx-auto w-full">
        <div className="text-center mb-12">
          <h2 className="font-display text-4xl font-black uppercase tracking-tight text-foreground">Wall of Fame</h2>
          <p className="font-body text-muted-foreground mt-2">Don't just take our word for it.</p>
        </div>
        
        <ScrollArea className="w-full pb-8">
          <div className="flex gap-6 pb-4">
            {[1, 2, 3, 4].map((i) => (
              <Card key={i} className="min-w-[300px] md:min-w-[380px] bg-glass border-border/10 rounded-xl p-6 flex flex-col gap-4">
                <div className="flex gap-1 text-secondary">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star key={star} className="w-5 h-5 fill-current" />
                  ))}
                </div>
                <p className="font-body text-sm text-foreground italic flex-1">
                  "Absolutely insane experience! The karts are incredibly fast and the track layout is challenging. Perfect weekend spot with friends. Will be coming back for sure."
                </p>
                <div className="flex items-center gap-3 pt-4 border-t border-border/10">
                  <div className="w-10 h-10 rounded-full bg-background-elevated flex items-center justify-center font-display text-primary text-xl">
                    R{i}
                  </div>
                  <div>
                    <p className="font-display uppercase text-sm font-bold text-foreground tracking-widest">Racer {i}00</p>
                    <p className="font-body text-xs text-muted-foreground">Go-Karting Enthusiast</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
          <ScrollBar orientation="horizontal" />
        </ScrollArea>
      </section>
    </motion.div>
  );
}
