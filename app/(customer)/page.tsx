"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { Star, Target, ShieldCheck, Flag, ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { HeroSection } from "@/components/sections/hero";
import { TimelineContent } from "@/components/ui/timeline-animation";

export default function HomePage() {
  const [timeLeft, setTimeLeft] = React.useState(3600);
  const timelineRef = React.useRef<HTMLDivElement>(null);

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

  const revealVariants = {
    visible: (i: number) => ({
      y: 0,
      opacity: 1,
      filter: "blur(0px)",
      transition: { delay: i * 0.15, duration: 0.6, ease: "easeOut" },
    }),
    hidden: { filter: "blur(10px)", y: 20, opacity: 0 },
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="flex flex-col w-full bg-white relative"
      ref={timelineRef}
    >
      <HeroSection />

      {/* ── COMBO OFFER ── (Moved Above Features) */}
      <section className="py-24 max-w-7xl mx-auto px-6 w-full relative z-10">
        <TimelineContent
          as="div"
          animationNum={1}
          timelineRef={timelineRef}
          customVariants={revealVariants}
          className="rounded-[2.5rem] overflow-hidden relative shadow-2xl"
          style={{
            background: "linear-gradient(135deg, #141A2E 0%, #1A2854 60%, #541A1A 100%)"
          }}
        >
          {/* Pattern overlay */}
          <div className="absolute inset-0 sport-texture opacity-20" />

          {/* Red diagonal accent */}
          <div
            className="absolute right-0 top-0 bottom-0 w-1/2 bg-primary/20 backdrop-blur-3xl"
            style={{ clipPath: "polygon(20% 0, 100% 0, 100% 100%, 0 100%)" }}
          />

          <div className="relative z-10 p-10 md:p-16 flex flex-col lg:flex-row gap-12 items-center">
            {/* Left: text */}
            <div className="flex-1 space-y-6">
              <span className="bg-white/10 text-white backdrop-blur border border-white/20 text-xs px-4 py-1.5 rounded-full font-bold uppercase tracking-wider inline-flex">
                🔥 Weekend Pass • Save 20%
              </span>
              <h2 className="font-display text-5xl md:text-[5.5rem] text-white tracking-tight leading-[0.85] uppercase">
                ALL-ACCESS<br />THRILL PASS
              </h2>
              <p className="font-body text-white/80 max-w-lg text-lg leading-relaxed">
                Get access to Go-Karting, Bowling, and Paintball for an entire day. Limited time offer ending soon.
              </p>

              <div className="flex flex-wrap items-center gap-6 pt-4">
                <div className="flex items-center gap-4 bg-white/10 backdrop-blur-md px-6 py-4 rounded-2xl border border-white/20 shadow-inner">
                  <span className="font-body text-xs uppercase tracking-widest text-white/70">Ends In</span>
                  <span className="font-display text-primary text-4xl leading-none">{formatTime(timeLeft)}</span>
                </div>
                <Button
                  className="bg-primary hover:bg-primary/90 text-white font-display tracking-widest text-lg px-8 h-16 rounded-2xl shadow-xl hover:shadow-[0_8px_30px_hsl(12_92%_50%_/_0.5)] hover:-translate-y-1 transition-all"
                >
                  CLAIM OFFER →
                </Button>
              </div>
            </div>

            {/* Right: price card */}
            <div className="w-full lg:max-w-[340px]">
              <div className="bg-white/95 backdrop-blur-xl rounded-3xl p-8 shadow-2xl border border-white/50">
                <div className="flex items-end justify-between mb-6">
                  <div>
                    <p className="font-body text-xs font-bold uppercase tracking-widest text-primary mb-1">Limited Offer</p>
                    <p className="font-display text-muted-foreground line-through text-3xl">₹2499</p>
                  </div>
                  <p className="font-display text-6xl text-foreground leading-none">₹1999</p>
                </div>
                <div className="h-px bg-border/80 w-full mb-6" />
                <ul className="space-y-4 font-body text-base text-foreground font-medium">
                  {[
                    "2 Go-Karting Sessions",
                    "1 Game of Bowling",
                    "100 Paintballs",
                    "Free Energy Drink"
                  ].map((item, i) => (
                    <li key={i} className="flex items-center gap-3">
                      <span className="w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-black flex-shrink-0">✓</span>
                      {item}
                    </li>
                  ))}
                </ul>
                <Button className="w-full mt-8 bg-blue-600 hover:bg-blue-700 text-white hover:shadow-[0_8px_30px_hsl(220_90%_50%_/_0.4)] font-display text-xl tracking-wider h-14 rounded-2xl transition-all">
                  GET THIS DEAL
                </Button>
              </div>
            </div>
          </div>
        </TimelineContent>
      </section>

      {/* ── WHY CHOOSE US (Editorial Bento Layout) ── */}
      <section className="py-32 bg-foreground relative overflow-hidden">
        {/* Abstract dark tech aesthetic */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-blue-900/20 via-foreground to-foreground pointer-events-none" />
        <div className="absolute inset-0 sport-texture opacity-10 pointer-events-none" />

        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="flex flex-col md:flex-row gap-12 justify-between items-end mb-16">
            <div className="space-y-6 max-w-2xl">
              <TimelineContent as="div" animationNum={2} timelineRef={timelineRef} customVariants={revealVariants} className="flex items-center gap-4">
                <div className="h-px w-12 bg-primary" />
                <span className="text-primary font-display tracking-[0.2em] uppercase text-sm font-bold">The High Octane Standard</span>
              </TimelineContent>
              <TimelineContent as="h2" animationNum={3} timelineRef={timelineRef} customVariants={revealVariants} className="font-display text-5xl md:text-[5.5rem] text-white tracking-tight uppercase leading-[0.85]">
                ENGINEERED FOR <br className="hidden md:block" />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-primary/40">ADRENALINE</span>
              </TimelineContent>
            </div>
            <TimelineContent as="p" animationNum={4} timelineRef={timelineRef} customVariants={revealVariants} className="font-body text-white/50 text-lg md:max-w-sm leading-relaxed mb-2">
              We don't do basic. Every track, lane, and combat zone is meticulously crafted to deliver a pulse-pounding, professional-grade experience.
            </TimelineContent>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 auto-rows-[280px]">
            {/* Bento Block 1 - Large Visual */}
            <TimelineContent
              as="div"
              animationNum={5}
              timelineRef={timelineRef}
              customVariants={revealVariants}
              className="lg:col-span-8 row-span-2 relative rounded-[2rem] overflow-hidden group shadow-2xl bg-black"
            >
              <Image
                src="https://images.unsplash.com/photo-1552820728-8b83bb6b773f?q=80&w=2600&auto=format&fit=crop"
                alt="Premium Go-Karting Track"
                fill
                className="object-cover opacity-60 group-hover:opacity-80 group-hover:scale-105 transition-all duration-700 ease-in-out mix-blend-luminosity hover:mix-blend-normal"
                unoptimized
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent opacity-80" />

              <div className="absolute bottom-10 left-10 right-10">
                <div className="w-16 h-16 rounded-full bg-primary/20 backdrop-blur-md flex items-center justify-center border border-primary/30 mb-6">
                  <ShieldCheck className="w-8 h-8 text-primary" />
                </div>
                <h3 className="font-display text-4xl uppercase tracking-wide text-white mb-2">Championship Grade Gear</h3>
                <p className="font-body text-lg text-white/70 max-w-xl">
                  From Birel ART karts to pro-tier laser tag vests, our equipment is sourced strictly from industry-leading manufacturers for zero-compromise performance.
                </p>
              </div>
            </TimelineContent>

            {/* Bento Block 2 - Small Upper */}
            <TimelineContent
              as="div"
              animationNum={6}
              timelineRef={timelineRef}
              customVariants={revealVariants}
              className="lg:col-span-4 row-span-1 relative rounded-[2rem] p-8 border border-white/10 bg-white/5 backdrop-blur-xl flex flex-col justify-between hover:bg-white/10 transition-colors"
            >
              <div className="flex justify-between items-start">
                <Flag className="w-8 h-8 text-blue-400" />
                <span className="text-white/20 font-display text-5xl leading-none font-bold">02</span>
              </div>
              <div>
                <h3 className="font-display text-2xl uppercase tracking-wide text-white mb-2">Pro-Level Track Masters</h3>
                <p className="font-body text-sm text-white/60">
                  Trained pit-crews and safety officials managing the chaos, ensuring you push the limits safely.
                </p>
              </div>
            </TimelineContent>

            {/* Bento Block 3 - Small Lower with Blue Accent */}
            <TimelineContent
              as="div"
              animationNum={7}
              timelineRef={timelineRef}
              customVariants={revealVariants}
              className="lg:col-span-4 row-span-1 relative rounded-[2rem] p-8 overflow-hidden group border border-blue-500/30"
            >
              <div className="absolute inset-0 bg-blue-600/20 group-hover:bg-blue-600/30 transition-colors" />
              <div className="absolute -right-20 -bottom-20 w-64 h-64 bg-blue-500 blur-[80px] rounded-full opacity-40 group-hover:scale-150 transition-transform duration-700 pointer-events-none" />

              <div className="relative z-10 flex flex-col justify-between h-full">
                <div className="flex justify-between items-start">
                  <Target className="w-8 h-8 text-white" />
                  <span className="text-white/20 font-display text-5xl leading-none font-bold">03</span>
                </div>
                <div>
                  <h3 className="font-display text-2xl uppercase tracking-wide text-white mb-2">Zero Friction Booking</h3>
                  <p className="font-body text-sm text-blue-100/70">
                    Skip the lines entirely. Real-time availability, instant slot locking, and seamless check-in on arrival.
                  </p>
                </div>
              </div>
            </TimelineContent>
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ── */}
      <section className="py-24 bg-background-secondary relative overflow-hidden">
        <div className="absolute inset-0 sport-texture opacity-[0.03]" />
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="mb-20 flex flex-col md:flex-row justify-between items-end gap-6">
            <div className="space-y-4">
              <TimelineContent as="div" animationNum={5} timelineRef={timelineRef} customVariants={revealVariants} className="flex items-center gap-3">
                <div className="h-px w-8 bg-primary" />
                <span className="text-primary font-display tracking-[0.2em] uppercase text-xs font-bold">What our racers say</span>
              </TimelineContent>
              <TimelineContent as="h2" animationNum={6} timelineRef={timelineRef} customVariants={revealVariants} className="font-display text-5xl md:text-7xl text-foreground tracking-tight uppercase leading-none">
                WALL OF <span className="text-transparent bg-clip-text bg-gradient-to-r from-secondary to-secondary/40">FAME</span>
              </TimelineContent>
            </div>
            <TimelineContent as="p" animationNum={7} timelineRef={timelineRef} customVariants={revealVariants} className="font-body text-muted-foreground text-lg max-w-sm">
              Real feedback from real adrenaline junkies. Join the ranks of our satisfied thrill-seekers.
            </TimelineContent>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { name: "Arjun S.", role: "Go-Karting Fan", text: "Absolutely insane experience! The karts are incredibly fast and the track is challenging. Perfect weekend spot!", avatar: "A" },
              { name: "Priya M.", role: "Bowling Champion", text: "Best bowling alley in Raipur hands down. The cosmic lighting and music make it so much more fun!", avatar: "P" },
              { name: "Rahul K.", role: "Paintball Warrior", text: "Tactical paintball was epic. Well-organized team, great gear, and the zone layouts are strategically brilliant.", avatar: "R" },
              { name: "Sneha T.", role: "VR Enthusiast", text: "VR gaming blew my mind! State-of-the-art headsets and the multiplayer modes are addictive. 10/10!", avatar: "S" },
            ].map((review, i) => (
              <TimelineContent
                key={i}
                as="div"
                animationNum={i + 8}
                timelineRef={timelineRef}
                customVariants={revealVariants}
                className="p-8 rounded-3xl border border-border/60 bg-white shadow-xl flex flex-col gap-6 hover:-translate-y-1 transition-transform"
              >
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star key={star} className="w-5 h-5 fill-[hsl(38_95%_52%)] text-[hsl(38_95%_52%)] drop-shadow-sm" />
                  ))}
                </div>
                <p className="font-body text-base text-foreground italic leading-relaxed flex-1">
                  &ldquo;{review.text}&rdquo;
                </p>
                <div className="flex items-center gap-4 pt-4 border-t border-border/80">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center font-display text-primary text-xl border border-primary/20">
                    {review.avatar}
                  </div>
                  <div>
                    <p className="font-body font-bold text-base text-foreground">{review.name}</p>
                    <p className="font-body text-xs font-semibold uppercase tracking-wider text-muted-foreground">{review.role}</p>
                  </div>
                </div>
              </TimelineContent>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA BANNER ── */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <TimelineContent
            as="div"
            animationNum={9}
            timelineRef={timelineRef}
            customVariants={revealVariants}
            className="bg-foreground rounded-[3rem] py-20 px-8 relative overflow-hidden shadow-2xl"
          >
            <div className="absolute inset-0 sport-texture opacity-10" />
            <div className="absolute top-[-50%] right-[-10%] w-[800px] h-[800px] bg-primary/20 blur-[100px] rounded-full pointer-events-none" />

            <div className="relative z-10 space-y-10">
              <span className="bg-white/10 text-white border border-white/20 text-xs px-5 py-2 rounded-full font-bold uppercase tracking-[0.2em] inline-flex">
                🏁 Ready to Race?
              </span>
              <h2 className="font-display text-5xl md:text-[6.5rem] text-white tracking-tight uppercase leading-[0.8]">
                BOOK YOUR <span className="text-transparent bg-clip-text bg-gradient-to-b from-primary to-primary/60 block md:inline">ADVENTURE</span>
              </h2>
              <p className="font-body text-white/70 max-w-2xl mx-auto text-xl leading-relaxed">
                Join 10,000+ thrill-seekers who&apos;ve experienced the ultimate rush at High Octane. Secure your slot today.
              </p>
              <div className="flex flex-col sm:flex-row gap-6 justify-center pt-4">
                <Button
                  asChild
                  className="bg-primary text-white hover:bg-primary/90 font-display tracking-widest text-xl px-14 h-20 rounded-2xl shadow-[0_12px_40px_hsl(12_92%_50%_/_0.4)] hover:-translate-y-1.5 transition-all duration-300"
                >
                  <Link href="/book" className="flex items-center gap-3">BOOK NOW <ArrowRight className="w-6 h-6" /></Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  className="border-white/20 text-white bg-white/5 hover:bg-white/10 font-display tracking-widest text-xl px-14 h-20 rounded-2xl hover:-translate-y-1.5 transition-all duration-300"
                >
                  <Link href="/activities">EXPLORE ACTIVITIES</Link>
                </Button>
              </div>
            </div>
          </TimelineContent>
        </div>
      </section>
    </motion.div>
  );
}
