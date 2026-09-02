"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { HeroSection } from "@/components/sections/hero";
import { TimelineContent } from "@/components/ui/timeline-animation";
import { InteractiveImageBentoGallery, type ImageItem } from "@/components/ui/bento-gallery";
import { EventsPromo } from "@/components/sections/events-promo";
import { useActivityImages } from "@/lib/hooks/use-activity-images";

/** Static fallback gallery — used while Sanity data loads. */
const FALLBACK_GALLERY: ImageItem[] = [
  { id: "gk-1", title: "High-Speed Go-Karting", desc: "Unleash your inner racer on our professionally designed high-speed circuit.", url: "/photos/go-karting/go-karting-primary.jpg" },
  { id: "gk-2", title: "Pro-Racing Line", desc: "Master the corners and find the perfect line in our championship-grade karts.", url: "/photos/go-karting/go-karting-3.jpg" },
  { id: "gk-3", title: "Podium Finish", desc: "Celebrate your victory and push your limits in every heat.", url: "/photos/go-karting/go-karting-2.jpg" },
  { id: "arc-1", title: "Neon Gaming Zone", desc: "Immerse yourself in the latest arcade classics and cutting-edge simulators.", url: "/photos/arcade/arcade-3.png" },
  { id: "arc-2", title: "Legendary Arcades", desc: "From retro hits to prize redemption, there's a game for every skill level.", url: "/photos/arcade/arcade-2.png" },
  { id: "arc-3", title: "Simulated Thrills", desc: "Experience ultra-realistic racing and flight sims in our gaming arena.", url: "/photos/arcade/arcade-1.png" },
  { id: "bw-1", title: "Cosmic Bowling", desc: "Light up the night with our glow-in-the-dark paths and professional lanes.", url: "/photos/bowling/bowling-3.png" },
  { id: "bw-2", title: "The Strike Zone", desc: "Precision and power come together for the ultimate bowling showdown.", url: "/photos/bowling/bowling-2.png" },
  { id: "bw-3", title: "Perfect Frame", desc: "Celebrate every strike and spare in a vibrant, high-energy atmosphere.", url: "/photos/bowling/bowling-primary.jpg" },
  { id: "bw-4", title: "Bowling Legends", desc: "Gather your squad and dominate the lanes in our premium bowling center.", url: "/photos/bowling/bowling-5.jpg" },
  { id: "bw-5", title: "Champion's Lane", desc: "Precision meets performance in our state-of-the-state bowling facility.", url: "/photos/bowling/bowling-4.jpg" },
  { id: "pb-1", title: "Tactical Paintball", desc: "Strategic team combat in our urban warfare inspired combat zones.", url: "/photos/paintball/paintball-primary.jpg" },
  { id: "cn-1", title: "Happy Hippo Carnival", desc: "Classic charm meets modern thrills in our enchanting carnival park.", url: "/photos/carnival/carnival-2.png" },
  { id: "cn-2", title: "Whimsical Rides", desc: "From the Ferris wheel to high-speed swings, excitement awaits.", url: "/photos/carnival/carnival-3.jpg" },
  { id: "cn-3", title: "Festival Fun", desc: "Unforgettable memories and pure joy at our family-friendly carnival.", url: "/photos/carnival/carnival-1.png" },
];

/**
 * Build gallery items from Sanity activity images.
 * Flattens all primary + gallery images into a single list.
 */
function buildGalleryFromSanity(
  imageMap: Record<string, any>,
): ImageItem[] {
  const items: ImageItem[] = [];
  const slugOrder = ["go-karting", "arcade", "bowling", "paintball", "carnival"];

  for (const slug of slugOrder) {
    const data = imageMap[slug];
    if (!data) continue;

    // Add primary image
    if (data.primaryImageUrl) {
      items.push({
        id: `sanity-${slug}-primary`,
        title: data.activityName,
        desc: `${data.activityName} at High Octane Sports`,
        url: data.primaryImageUrl,
      });
    }

    // Add gallery images
    if (data.gallery) {
      data.gallery.forEach((img: any, idx: number) => {
        if (img.url) {
          items.push({
            id: `sanity-${slug}-${idx}`,
            title: img.caption || data.activityName,
            desc: img.caption || `Captured at ${data.activityName}`,
            url: img.url,
          });
        }
      });
    }
  }

  return items;
}

export function HomePageClient({
  offerOfTheDay,
  children,
}: {
  /** Server-rendered Offer of the Day section, slotted in below the hero. */
  offerOfTheDay?: React.ReactNode;
  children?: React.ReactNode;
}) {
  const timelineRef = React.useRef<HTMLDivElement>(null);
  const { data: imageMap } = useActivityImages();

  // Use Sanity images if available, otherwise fall back to static list
  const galleryImages = React.useMemo(() => {
    if (!imageMap || Object.keys(imageMap).length === 0) {
      return FALLBACK_GALLERY;
    }
    const sanityItems = buildGalleryFromSanity(imageMap);
    return sanityItems.length > 0 ? sanityItems : FALLBACK_GALLERY;
  }, [imageMap]);

  const revealVariants = {
    visible: (i: number) => ({
      y: 0,
      opacity: 1,
      filter: "blur(0px)",
      transition: { delay: i * 0.1, duration: 0.5, ease: "easeOut" },
    }),
    hidden: { filter: "blur(10px)", y: 20, opacity: 0 },
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="flex flex-col w-full bg-background relative"
      ref={timelineRef}
    >
      <HeroSection />

      {offerOfTheDay}

      <EventsPromo />

      {children}

      <InteractiveImageBentoGallery
        imageItems={galleryImages}
        title="High Octane Gallery"
        description="Explore the moments of pure adrenaline captured across our different activity zones."
      />

      {/* --- CTA BANNER --- */}
      <section className="py-10 md:py-16 lg:py-20 bg-background text-left">
        <div className="mx-auto px-4 sm:px-6">
          <TimelineContent
            as="div"
            animationNum={0}
            timelineRef={timelineRef}
            customVariants={revealVariants}
            className="bg-black/40 backdrop-blur-xl rounded-none py-12 sm:py-16 md:py-20 px-5 sm:px-8 md:px-16 lg:px-24 relative overflow-hidden shadow-2xl border border-white/5"
          >
            <div className="absolute inset-0 sport-texture opacity-10" />
            <div className="absolute top-[-50%] right-[-10%] w-[800px] h-[800px] bg-secondary/15 blur-[100px] rounded-full pointer-events-none" />

            <div className="relative z-10 space-y-10">
              <span className="bg-white/10 text-white border border-white/20 text-xs px-5 py-2 rounded-none font-bold uppercase tracking-[0.2em] inline-flex">
                Ready to Race?
              </span>
              <h2 className="font-display text-3xl sm:text-4xl md:text-5xl lg:text-[7.5rem] text-white tracking-tightest uppercase leading-[1.1] font-black drop-shadow-2xl">
                BOOK YOUR <br className="md:hidden" />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-primary/80 to-primary/40">
                  ADVENTURE
                </span>
              </h2>
              <p className="font-body text-white/70 max-w-2xl mx-0 text-base sm:text-xl leading-relaxed">
                Join 10,000+ thrill-seekers who have experienced the ultimate rush at High Octane. Secure your slot today.
              </p>
              <div className="flex flex-col sm:flex-row gap-6 justify-start pt-4">
                <Button
                  asChild
                  className="font-display text-base sm:text-xl h-14 sm:h-20 shadow-2xl shadow-primary/30 w-full sm:w-auto"
                >
                  <Link href="/activities" className="flex items-center gap-3">
                    BOOK NOW <ArrowRight className="w-6 h-6" />
                  </Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  className="border-white/20 text-white bg-white/5 hover:bg-white/10 font-display text-base sm:text-xl h-14 sm:h-20 shadow-xl hover:-translate-y-1.5 transition-all duration-300 w-full sm:w-auto"
                >
                  <Link href="/contact">CONTACT US</Link>
                </Button>
              </div>
            </div>
          </TimelineContent>
        </div>
      </section>
    </motion.div>
  );
}
