"use client";
import Link from "next/link";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { ProgressiveBlur } from "@/components/ui/progressive-blur";
import { TimelineContent } from "@/components/ui/timeline-animation";
import { useRef } from "react";
import { ArrowRight, Play, Zap, Users, Trophy, Phone, Layers, Flame } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useActivities } from "@/lib/hooks/use-activities";
import { useActivityImages, toSanitySlug } from "@/lib/hooks/use-activity-images";

/** Static fallback config per activity — used for tags, URLs, and descriptions. */
const ACTIVITY_META: Record<
  string,
  { name: string; url: string; des: string; tag: string }
> = {
  "go-karting": {
    name: "Go-Karting",
    url: "/activities/pro-go-karting",
    des: "High-speed racing on our pro circuit.",
    tag: "Most Popular",
  },
  bowling: {
    name: "Cosmic Bowling",
    url: "/activities/cosmic-bowling",
    des: "Neon lights, music & perfect strikes.",
    tag: "Groups",
  },
  paintball: {
    name: "Tactical Paintball",
    url: "/activities/tactical-paintball",
    des: "Tactical team combat in varied zones.",
    tag: "Adrenaline",
  },
  arcade: {
    name: "FEC Area",
    url: "/activities/vr-multiplayer",
    des: "Arcade games, VR, ticket redemption, FX1 simulator & more.",
    tag: "Family Fun",
  },
  carnival: {
    name: "Happy Hippo Carnival",
    url: "/activities/carnival",
    des: "Fun-filled carnival rides and games for all ages.",
    tag: "New",
  },
};

const COMBO_ACTIVITY = {
  id: "combo",
  name: "Combo",
  url: "/activities/combos",
  des: "Bundle multiple experiences at a better per-person price.",
  tag: "Save",
};

/** Static fallback images used when Sanity data hasn't loaded yet. */
const FALLBACK_IMAGES: Record<string, string> = {
  "go-karting": "/photos/go-karting/go-karting-primary.jpg",
  bowling: "/photos/bowling/bowling-primary.jpg",
  paintball: "/photos/paintball/paintball-primary.jpg",
  arcade: "/photos/arcade/arcade-1.png",
  carnival: "/photos/carnival/carnival-1.png",
};

/**
 * Build the activities list dynamically from API data + Sanity images.
 * Falls back to static data when either source is unavailable.
 */
function buildActivities(
  activitiesData: any[] | undefined,
  imageMap: Record<string, any> | undefined,
) {
  const slugOrder = ["go-karting", "bowling", "paintball", "arcade", "carnival"];

  // If API data is available, filter to only active activities
  const activeSlugs = activitiesData
    ? new Set(activitiesData.map((a: any) => a.slug))
    : null;

  const result = slugOrder
    .filter((sanitySlug) => {
      if (!activeSlugs) return true; // show all while loading
      const meta = ACTIVITY_META[sanitySlug];
      if (!meta) return false;
      const dbSlug = meta.url.split("/").pop();
      return dbSlug ? activeSlugs.has(dbSlug) : false;
    })
    .map((sanitySlug) => {
      const meta = ACTIVITY_META[sanitySlug]!;
      const sanityData = imageMap?.[sanitySlug];
      const imgSrc =
        sanityData?.primaryImageUrl ?? FALLBACK_IMAGES[sanitySlug] ?? "";

      return {
        id: sanitySlug,
        name: meta.name,
        url: meta.url,
        des: meta.des,
        imgSrc,
        tag: meta.tag,
      };
    });

  // Always append the combo card
  const comboImg =
    imageMap?.["go-karting"]?.primaryImageUrl ??
    FALLBACK_IMAGES["go-karting"] ??
    "";
  result.push({ ...COMBO_ACTIVITY, imgSrc: comboImg });

  return result;
}

export function CombinedHeroSection() {
  const timelineRef = useRef<HTMLDivElement>(null);
  const { data: activitiesData } = useActivities();
  const { data: imageMap } = useActivityImages();

  const filteredActivities = buildActivities(
    activitiesData as any[] | undefined,
    imageMap,
  );

  const revealVariants = {
    visible: (i: number) => ({
      y: 0,
      opacity: 1,
      filter: "blur(0px)",
      transition: {
        delay: i * 0.1,
        duration: 0.5,
        ease: [0.25, 0.4, 0.25, 1],
      },
    }),
    hidden: {
      filter: "blur(12px)",
      y: 20,
      opacity: 0,
    },
  };

  return (
    <main ref={timelineRef} className="relative overflow-hidden">
      {/* ── DARK IMMERSIVE HERO ── */}
      <section className="relative min-h-[80vh] flex flex-col justify-center bg-background">
        {/* Full-bleed background video */}
        <div className="absolute inset-0">
          <video
            autoPlay
            muted
            loop
            playsInline
            poster="/photos/go-karting/go-karting-primary.jpg"
            className="absolute inset-0 w-full h-full object-cover object-center"
          >
            <source src="/hero-video.mp4" type="video/mp4" />
          </video>
          {/* Multi-layer overlay for depth and readability */}
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/70 to-background/30" />
          <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-background via-background/40 to-transparent" />
        </div>

        {/* Accent glow effects */}
        <div className="absolute top-[30%] left-1/2 -translate-x-1/2 w-[800px] h-[600px] bg-primary/10 blur-[200px] rounded-full pointer-events-none" />
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[1000px] h-[200px] bg-background blur-[60px] rounded-full pointer-events-none" />

        {/* Hero Content */}
        <div className="relative z-10 max-w-screen-xl mx-auto px-4 sm:px-6 w-full pt-24 sm:pt-32 pb-12 flex flex-col items-center text-center">
          <div className="max-w-4xl flex flex-col items-center">
            <TimelineContent
              as="a"
              href="/activities/carnival"
              animationNum={1}
              timelineRef={timelineRef}
              customVariants={revealVariants}
              className="group relative inline-flex items-center gap-3 bg-white/5 backdrop-blur-md border border-white/20 py-2 pl-2 pr-5 text-xs font-body hover:bg-white/10 hover:border-white/40 transition-all duration-300 mb-10 overflow-hidden"
            >
              {/* Shine effect */}
              <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent group-hover:animate-shimmer" />

              <span className="relative z-10 bg-primary px-3 py-1.5 text-[10px] sm:text-xs font-black text-white uppercase tracking-widest shadow-[0_0_15px_rgba(var(--primary),0.5)]">
                New
              </span>
              <span className="relative z-10 text-white/90 text-sm font-medium tracking-wide">
                Introducing <span className="font-bold text-white">Happy Hippo Carnival</span>
              </span>
              <ArrowRight className="relative z-10 w-4 h-4 text-white/70 group-hover:translate-x-1 transition-transform" />
            </TimelineContent>

            {/* Main Headline */}
            <TimelineContent
              as="h1"
              animationNum={2}
              timelineRef={timelineRef}
              customVariants={revealVariants}
              className="font-display text-4xl sm:text-6xl lg:text-8xl xl:text-[8rem] font-black leading-[1] tracking-tighter text-white mb-6 sm:mb-8 drop-shadow-2xl"
            >
              Experience the
              <br />
              <span className="relative inline-block mt-2">
                <span className="relative z-10 text-transparent bg-clip-text bg-gradient-to-br from-white via-[#00BCD4] to-secondary">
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
              className="font-body text-white/60 text-base sm:text-lg md:text-xl max-w-2xl leading-relaxed mb-8 sm:mb-12"
            >
              Premium Arcade & Adventure Booking Platform in Pune — Bowling, Go-Karting, Paintball, Amusement Rides, VR Gaming & More.
            </TimelineContent>

            {/* CTA Buttons */}
            <TimelineContent
              as="div"
              animationNum={4}
              timelineRef={timelineRef}
              customVariants={revealVariants}
              className="flex flex-wrap items-center justify-center gap-5"
            >
              <Button asChild size="lg" className="h-14 sm:h-16 px-8 sm:px-12 text-base sm:text-lg font-bold w-full sm:w-auto">
                <Link href="/activities" className="flex items-center gap-2.5">
                  Book Now
                  <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="h-14 sm:h-16 px-8 sm:px-12 text-base sm:text-lg w-full sm:w-auto">
                <Link href="/contact" className="flex items-center gap-2.5">
                  <Phone className="w-5 h-5 fill-current" />
                  Contact Us
                </Link>
              </Button>
            </TimelineContent>
          </div>
        </div>
      </section>

      {/* ── ACTIVITY CARDS STRIP ── */}
      <section className="relative bg-background py-20 -mt-1">
        <div className="max-w-screen-xl mx-auto px-4 sm:px-6 relative z-10">
          {/* Section Label */}
          <div className="flex items-center justify-between mb-10">
            <div>
              <span className="badge-sport badge-action mb-2 inline-flex text-[10px]">
                <Flame className="w-3 h-3 mr-1.5 fill-current" /> PICK YOUR
              </span>
              <h2 className="font-display text-4xl md:text-5xl font-black text-foreground tracking-tightest leading-[1.1]">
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
          <div className="grid lg:grid-cols-3 md:grid-cols-2 sm:grid-cols-2 grid-cols-1 gap-4 sm:gap-8">
            {filteredActivities.map((activity, index) => {
              const isCombo = activity.id === "combo";
              return (
                <TimelineContent
                  as="a"
                  animationNum={index}
                  timelineRef={timelineRef}
                  key={activity.id}
                  href={activity.url}
                  className="group block"
                >
                  <div className="relative aspect-[4/5] overflow-hidden bg-foreground/5 border border-border/60 hover:border-primary/30 shadow-sm hover:shadow-xl transition-all duration-500 hover:-translate-y-2">
                    {isCombo ? (
                      <>
                        <Image
                          src={activity.imgSrc}
                          alt="Indoor go-karting at High Octane"
                          fill
                          priority={index < 3}
                          className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                        />
                        <div
                          className="absolute inset-0 bg-gradient-to-br from-secondary/45 via-secondary/15 to-primary/10 mix-blend-multiply"
                          aria-hidden
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" aria-hidden />
                        <div className="absolute left-3 top-3 z-[15] flex items-center gap-2">
                          <span className="bg-primary px-2.5 py-1 font-display text-[10px] font-black uppercase tracking-widest text-primary-foreground shadow-md">
                            {activity.tag}
                          </span>
                          <span className="flex h-8 w-8 items-center justify-center border border-white/35 bg-black/45 text-white shadow-md">
                            <Layers className="h-4 w-4" strokeWidth={2} aria-hidden />
                          </span>
                        </div>
                      </>
                    ) : (
                      <Image
                        src={activity.imgSrc}
                        alt={activity.name}
                        fill
                        priority={index < 3}
                        className="w-full h-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                    )}

                    {/* Progressive bottom blur */}
                    <ProgressiveBlur
                      className="pointer-events-none absolute bottom-0 left-0 h-[60%] w-full z-10"
                      blurIntensity={1.2}
                      blurLayers={6}
                    />
                    <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/80 via-black/30 to-transparent z-10 opacity-70 transition-opacity group-hover:opacity-100" />

                    {/* Bottom content */}
                    <div className="absolute bottom-5 left-5 right-5 z-20">
                      <div className="flex flex-col gap-2 transition-transform duration-300 group-hover:-translate-y-1">
                        <h3 className="font-display text-2xl font-bold leading-tight text-white">{activity.name}</h3>
                        <p className="line-clamp-2 pr-4 font-body text-sm text-white/70">{activity.des}</p>
                        <div className="pt-1">
                          {isCombo ? (
                            <span className="inline-flex items-center gap-1.5 rounded-none border border-white/40 bg-white/10 px-4 py-2 font-body text-[12px] font-bold uppercase tracking-wide text-white backdrop-blur-[2px] transition-colors hover:border-white/60 hover:bg-white/15">
                              View offers
                              <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 px-4 py-1.5 font-body text-[12px] font-semibold text-primary transition-all hover:text-primary/80">
                              Book Now
                              <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </TimelineContent>
              );
            })}
          </div>

          {/* Mobile "View All" link */}
          <div className="sm:hidden mt-8">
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
