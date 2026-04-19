"use client";
import Link from "next/link";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { ProgressiveBlur } from "@/components/ui/progressive-blur";
import { TimelineContent } from "@/components/ui/timeline-animation";
import { useRef } from "react";
import { ArrowRight, Play, Zap, Users, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";

export const siteActivities = [
  {
    id: "go-karting",
    name: "Go-Karting",
    url: "/activities/pro-go-karting",
    des: "High-speed racing on our pro circuit.",
    imgSrc: "/photos/go-karting/go-karting-1.jpg",
    tag: "Most Popular",
  },
  {
    id: "bowling",
    name: "Cosmic Bowling",
    url: "/activities/cosmic-bowling",
    des: "Neon lights, music & perfect strikes.",
    imgSrc: "/photos/bowling/bowling-1.png",
    tag: "Groups",
  },
  {
    id: "paintball",
    name: "Tactical Paintball",
    url: "/activities/tactical-paintball",
    des: "Tactical team combat in varied zones.",
    imgSrc: "/photos/paintball/paintball-1.png",
    tag: "Adrenaline",
  },
  {
    id: "arcade",
    name: "FEC Area",
    url: "/activities/vr-multiplayer",
    des: "Arcade games, VR, ticket redemption, FX1 simulator & more.",
    imgSrc: "/photos/arcade/arcade-1.png",
    tag: "Family Fun",
  },
  {
    id: "carnival",
    name: "Carnival",
    url: "/activities/carnival",
    des: "Fun-filled carnival rides and games for all ages.",
    imgSrc: "/photos/carnival/carnival-1.png",
    tag: "New",
  },
];


export function CombinedHeroSection() {
  const timelineRef = useRef<HTMLDivElement>(null);

  const revealVariants = {
    visible: (i: number) => ({
      y: 0,
      opacity: 1,
      filter: "blur(0px)",
      transition: {
        delay: i * 0.15,
        duration: 0.7,
        ease: [0.25, 0.4, 0.25, 1],
      },
    }),
    hidden: {
      filter: "blur(12px)",
      y: 30,
      opacity: 0,
    },
  };

  return (
    <main ref={timelineRef} className="relative overflow-hidden">
      {/* ── DARK IMMERSIVE HERO ── */}
      <section className="relative min-h-[80vh] flex flex-col justify-center bg-[#070B14]">
        {/* Full-bleed background image */}
        <div className="absolute inset-0">
          <Image
            src="/photos/go-karting/go-karting-1.jpg"
            alt="High Octane Racing"
            fill
            priority
            className="object-cover object-center"
          />
          {/* Multi-layer overlay for depth and readability */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#070B14] via-[#070B14]/70 to-[#070B14]/30" />
          <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#070B14] via-[#070B14]/40 to-transparent" />
        </div>

        {/* Accent glow effects */}
        <div className="absolute top-[30%] left-1/2 -translate-x-1/2 w-[800px] h-[600px] bg-primary/10 blur-[200px] rounded-full pointer-events-none" />
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[1000px] h-[200px] bg-[#070B14] blur-[60px] rounded-full pointer-events-none" />

        {/* Hero Content */}
        <div className="relative z-10 max-w-screen-xl mx-auto px-6 w-full pt-32 pb-12 flex flex-col items-center text-center">
          <div className="max-w-4xl flex flex-col items-center">
            <TimelineContent
              as="a"
              href="/activities/carnival"
              animationNum={1}
              timelineRef={timelineRef}
              customVariants={revealVariants}
              className="group relative inline-flex items-center gap-3 rounded-full bg-white/5 backdrop-blur-md border border-white/20 py-2 pl-2 pr-5 text-xs font-body hover:bg-white/10 hover:border-white/40 transition-all duration-300 mb-10 overflow-hidden"
            >
              {/* Shine effect */}
              <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent group-hover:animate-shimmer" />
              
              <span className="relative z-10 rounded-full bg-primary px-3 py-1.5 text-[10px] sm:text-xs font-black text-white uppercase tracking-widest shadow-[0_0_15px_rgba(var(--primary),0.5)]">
                New
              </span>
              <span className="relative z-10 text-white/90 text-sm font-medium tracking-wide">
                Introducing <span className="font-bold text-white">Carnival</span>
              </span>
              <ArrowRight className="relative z-10 w-4 h-4 text-white/70 group-hover:translate-x-1 transition-transform" />
            </TimelineContent>

            {/* Main Headline */}
            <TimelineContent
              as="h1"
              animationNum={2}
              timelineRef={timelineRef}
              customVariants={revealVariants}
              className="font-display text-6xl sm:text-7xl lg:text-8xl xl:text-[8rem] font-black leading-[0.85] tracking-tighter text-white mb-8 drop-shadow-2xl"
            >
              Experience the
              <br />
              <span className="relative inline-block mt-2">
                <span className="relative z-10 text-transparent bg-clip-text bg-gradient-to-br from-white via-[#80C2FF] to-primary">
                  Ultimate Thrill
                </span>
                <span className="absolute inset-0 bg-primary/30 blur-[40px] -z-10" />
              </span>
            </TimelineContent>

            {/* Subheadline */}
            <TimelineContent
              as="p"
              animationNum={3}
              timelineRef={timelineRef}
              customVariants={revealVariants}
              className="font-body text-white/60 text-lg sm:text-xl max-w-2xl leading-relaxed mb-12"
            >
              The ultimate destination for adrenaline seekers. Pro-level Go-Karting, Bowling, Paintball & VR Gaming under one roof.
            </TimelineContent>

            {/* CTA Buttons */}
            <TimelineContent
              as="div"
              animationNum={4}
              timelineRef={timelineRef}
              customVariants={revealVariants}
              className="flex flex-wrap items-center justify-center gap-5"
            >
              <Button asChild size="lg" className="bg-primary text-white hover:brightness-110 shadow-2xl shadow-primary/30 h-16 px-12 text-lg font-bold">
                <Link href="/activities" className="flex items-center gap-2.5">
                  Book Now
                  <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="border-white/20 text-white bg-white/5 hover:bg-white/10 h-16 px-12 text-lg">
                <Link href="/activities" className="flex items-center gap-2.5">
                  <Play className="w-5 h-5 fill-current" />
                  Explore Activities
                </Link>
              </Button>
            </TimelineContent>
          </div>
        </div>
      </section>

      {/* ── ACTIVITY CARDS STRIP ── */}
      <section className="relative bg-background py-20 -mt-1">
        <div className="max-w-screen-xl mx-auto px-6 relative z-10">
          {/* Section Label */}
          <div className="flex items-center justify-between mb-10">
            <div>
              <span className="badge-sport badge-action mb-2 inline-flex text-[10px]">
                ⚡ Choose Your Thrill
              </span>
              <h2 className="font-display text-4xl md:text-5xl font-black text-foreground tracking-tightest">
                Our Activities
              </h2>
            </div>
            <Link
              href="/activities"
              className="hidden sm:flex items-center gap-2 font-body font-semibold text-sm text-primary hover:text-primary/80 transition-colors group"
            >
              View All
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          {/* Activity Grid */}
          <div className="grid lg:grid-cols-3 md:grid-cols-2 sm:grid-cols-2 grid-cols-1 gap-8">
            {siteActivities.map((activity, index) => (
              <TimelineContent
                as="a"
                animationNum={index + 7}
                timelineRef={timelineRef}
                key={activity.id}
                href={activity.url}
                className="group block"
              >
                <div className="relative aspect-[4/5] rounded-3xl overflow-hidden bg-foreground/5 border border-border/60 hover:border-primary/30 shadow-sm hover:shadow-xl transition-all duration-500 hover:-translate-y-2">
                  <Image
                    src={activity.imgSrc}
                    alt={activity.name}
                    fill
                    unoptimized
                    className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-700 ease-out"
                  />

                  {/* Progressive bottom blur */}
                  <ProgressiveBlur
                    className="pointer-events-none absolute bottom-0 left-0 h-[60%] w-full z-10"
                    blurIntensity={1.2}
                    blurLayers={6}
                  />
                  <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/80 via-black/30 to-transparent z-10 opacity-70 group-hover:opacity-100 transition-opacity" />

                  {/* Tag */}
                  <div className="absolute top-4 right-4 z-20">
                    <span className="bg-white/90 backdrop-blur text-[10px] font-bold font-body uppercase tracking-wider text-foreground px-3 py-1.5 rounded-xl shadow-lg">
                      {activity.tag}
                    </span>
                  </div>

                  {/* Bottom content */}
                  <div className="absolute bottom-5 left-5 right-5 z-20">
                    <div className="flex flex-col gap-2 transition-transform duration-300 group-hover:-translate-y-1">
                      <h3 className="font-display text-2xl font-bold text-white leading-tight">
                        {activity.name}
                      </h3>
                      <p className="font-body text-sm text-white/70 line-clamp-2 pr-4">
                        {activity.des}
                      </p>
                      <div className="pt-1">
                        <span className="inline-flex items-center gap-1.5 bg-primary text-white font-body text-[12px] px-4 py-1.5 rounded-2xl font-semibold shadow-lg shadow-primary/20 hover:brightness-110 transition-all">
                          Book Now
                          <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </TimelineContent>
            ))}
          </div>

          {/* Mobile "View All" link */}
          <div className="sm:hidden mt-8 text-center">
            <Link
              href="/activities"
              className="inline-flex items-center gap-2 font-body font-semibold text-primary text-sm"
            >
              View All Activities
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}

// Ensure backward compatibility
export const HeroSection = CombinedHeroSection;
export const ActivitiesSection = () => null;
