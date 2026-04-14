"use client";
import Link from "next/link";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { ProgressiveBlur } from "@/components/ui/progressive-blur";
import { TimelineContent } from "@/components/ui/timeline-animation";
import { useRef } from "react";
import { ArrowRight, Star } from "lucide-react";

export const siteActivities = [
  {
    id: "go-karting",
    name: "Go-Karting",
    url: "/activities/pro-go-karting",
    des: "High-speed racing on our pro circuit.",
    imgSrc: "/images/go-karting.jpg",
    tag: "Most Popular",
  },
  {
    id: "bowling",
    name: "Cosmic Bowling",
    url: "/activities/cosmic-bowling",
    des: "Neon lights, music & perfect strikes.",
    imgSrc: "/images/bowling.jpg",
    tag: "Groups",
  },
  {
    id: "paintball",
    name: "Tactical Paintball",
    url: "/activities/tactical-paintball",
    des: "Tactical team combat in varied zones.",
    imgSrc: "/images/paintball.jpg",
    tag: "Adrenaline",
  },
  {
    id: "vr-gaming",
    name: "VR Gaming",
    url: "/activities/vr-multiplayer",
    des: "Step into new worlds with our state-of-the-art VR.",
    imgSrc: "/images/vr-gaming.jpeg",
    tag: "Immersive",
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
        delay: i * 0.2,
        duration: 0.6,
        ease: "easeOut"
      },
    }),
    hidden: {
      filter: "blur(10px)",
      y: 20,
      opacity: 0,
    },
  };

  return (
    <main ref={timelineRef} className="bg-gradient-to-b from-[hsl(207_60%_92%)] via-[hsl(207_50%_95%)] to-[hsl(207_60%_96%)] min-h-screen relative overflow-hidden pb-24">
      {/* Background decorations */}
      <div className="absolute top-[-10%] right-[-5%] w-[600px] h-[600px] bg-secondary/10 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-[20%] left-[-10%] w-[500px] h-[500px] bg-secondary/5 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute inset-0 sport-texture opacity-[0.03] pointer-events-none" />

      {/* Hero Content Top */}
      <div className="pt-32 pb-10 max-w-screen-2xl mx-auto px-6 relative z-10">
        <article className="w-fit mx-auto 2xl:max-w-5xl xl:max-w-4xl max-w-2xl text-center space-y-6">

          <TimelineContent
            as="a"
            href="/activities/vr-multiplayer"
            animationNum={2}
            timelineRef={timelineRef}
            customVariants={revealVariants}
            className="flex w-fit mx-auto items-center gap-1 rounded-full bg-blue-600 shadow-md border-4 border-blue-200/50 py-0.5 pl-0.5 pr-4 text-xs font-body hover:scale-105 transition-transform"
          >
            <div className="rounded-full bg-white px-2.5 py-1 text-xs font-bold text-blue-600 tracking-wider uppercase flex items-center gap-1">
              ✨ New
            </div>
            <p className="text-white sm:text-sm text-xs inline-block ml-1">
              Introducing
              <span className="px-1 font-bold">VR Multiplayer</span>
            </p>

            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="currentColor"
              className="h-3 w-3 text-white ml-2"
            >
              <path
                fillRule="evenodd"
                d="M12.97 3.97a.75.75 0 0 1 1.06 0l7.5 7.5a.75.75 0 0 1 0 1.06l-7.5 7.5a.75.75 0 1 1-1.06-1.06l6.22-6.22H3a.75.75 0 0 1 0-1.5h16.19l-6.22-6.22a.75.75 0 0 1 0-1.06Z"
                clipRule="evenodd"
              ></path>
            </svg>
          </TimelineContent>

          <TimelineContent
            as="h1"
            animationNum={3}
            timelineRef={timelineRef}
            customVariants={revealVariants}
            className="font-display 2xl:text-[5rem] xl:text-[4.5rem] sm:text-6xl text-5xl leading-[0.95] tracking-tight uppercase"
          >
            Experience the{" "}
            <span className="font-black bg-gradient-to-r from-secondary to-[hsl(200_85%_50%)] bg-clip-text text-transparent inline-block">
              Ultimate
            </span>{" "}
            Thrill at{" "}
            <span className="font-black text-foreground block md:inline-block mt-2 md:mt-0">
              High Octane.
            </span>
          </TimelineContent>

          <TimelineContent
            as="p"
            animationNum={4}
            timelineRef={timelineRef}
            customVariants={revealVariants}
            className="font-body text-muted-foreground lg:text-xl sm:text-lg text-base max-w-2xl mx-auto leading-relaxed"
          >
            State-of-the-art facilities engineered for maximum adrenaline. Secure your slot today and join thousands of daily racers.
          </TimelineContent>

        </article>

        {/* Activity Grid */}
        <div className="grid lg:grid-cols-4 md:grid-cols-2 grid-cols-1 gap-6 pt-24">
          {siteActivities.map((activity, index) => {
            return (
              <TimelineContent
                as="a"
                animationNum={index + 6}
                timelineRef={timelineRef}
                key={activity.id}
                href={activity.url}
                className="group transition-all aspect-[4/5] rounded-3xl bg-background border border-border/60 shadow-sm hover:shadow-2xl overflow-hidden relative block hover:-translate-y-2 duration-300"
              >
                <figure className="relative h-full w-full">
                  <Image
                    src={activity.imgSrc}
                    alt={activity.name}
                    fill
                    unoptimized
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-[cubic-bezier(0.2,0.8,0.2,1)]"
                  />
                </figure>

                {/* Custom Blur Layer matching Others1 */}
                <ProgressiveBlur
                  className="pointer-events-none absolute bottom-0 left-0 h-[60%] w-full z-10"
                  blurIntensity={1.2}
                  blurLayers={6}
                />

                {/* Stronger bottom gradient for readability over the blur */}
                <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/80 via-black/30 to-transparent z-10 opacity-70 group-hover:opacity-100 transition-opacity" />

                <div className="absolute top-4 right-4 z-20">
                  <span className="bg-white/90 backdrop-blur block text-[10px] font-bold font-body uppercase tracking-wider text-foreground px-3 py-1.5 rounded-full shadow-lg">
                    {activity.tag}
                  </span>
                </div>

                <div className="absolute bottom-6 left-6 right-6 z-20 pointer-events-auto">
                  <div className="flex flex-col gap-2 transform transition-transform duration-300 group-hover:-translate-y-2">
                    <div>
                      <h1 className="font-display text-3xl font-bold uppercase tracking-wide text-white drop-shadow-sm leading-none">
                        {activity.name}
                      </h1>
                      <p className="font-body text-sm text-white/80 line-clamp-2 pr-4 transition-all duration-300 mt-1">
                        {activity.des}
                      </p>
                    </div>
                    
                    <div className="pt-2 transition-all duration-300">
                      <span className="inline-flex items-center gap-1.5 bg-primary text-white font-display uppercase tracking-widest text-[10px] px-3 py-1.5 rounded-lg font-bold shadow-md hover:bg-primary/90 transition-colors">
                        Book Now
                        <ArrowRight className="w-3 h-3" />
                      </span>
                    </div>
                  </div>
                </div>
              </TimelineContent>
            );
          })}
        </div>
      </div>
    </main>
  );
}

// Ensure backward compatibility since the user referred to the hero
export const HeroSection = CombinedHeroSection;
export const ActivitiesSection = () => null; // Empty to prevent duplication below
