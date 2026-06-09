"use client";

import Image from "next/image";
import { useParams } from "next/navigation";
import { AlertCircle, FileText, Loader2, Users, Flame, Star } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { BookingWidget } from "@/components/booking/booking-widget";
import { ComboOffersSection } from "@/components/combo/combo-offers-section";
import { useActivity } from "@/lib/hooks/use-activities";
import { useActivityImages, toSanitySlug } from "@/lib/hooks/use-activity-images";

/* ─────────────────────────────────────────────
 * Display-override configuration per activity.
 *
 * Each key is matched against `act.slug`.
 * Only the fields you specify are overridden —
 * everything else falls through from the API.
 * ───────────────────────────────────────────── */

const UNIVERSAL_RULES =
  "Online booking secures your spot at the venue but does not guarantee a fixed time slot for activities. All games operate on a first-come, first-served basis, and waiting time may apply.";

interface SlugOverride {
  /** Override the display name shown in the UI */
  displayName?: string;
  /** Completely replace the description */
  description?: string;
  /** Append extra text to the API description */
  descriptionSuffix?: string;
  /** Completely replace the rules text */
  rules?: string;
  /** Hide the Age Limit stat chip */
  hideAge?: boolean;
  /** Pricing labels (lowercased) to filter out */
  excludePricingLabels?: string[];
  /** Hide the Difficulty Level badge */
  hideDifficulty?: boolean;
}

const ACTIVITY_OVERRIDES: Record<string, SlugOverride> = {
  "pro-go-karting": {
    description: "Strap in. Hit the throttle. Conquer Pune's only indoor 270m racing track—blast through sharp turns, chase pure speed, and race head-to-head with your family and friends in High Octane karts.",
    hideAge: true,
    rules: "Go Kart Basic Safety Rules\n\n\u2022 Minimum height & age required.\n\u2022 Not allowed for pregnant women or people with serious health issues.\n\u2022 Helmet is compulsory. Tie long hair & avoid loose clothing.\n\u2022 No bumping or hitting other karts or tires in the surrounding area.\n\u2022 Listen to marshals at all times, listen to marshals briefing carefully. Do not stop on track. Enter/exit only when told. Stay seated in the kart.\n\u2022 Keep hands on steering at all times. Report any issue immediately.",
    excludePricingLabels: ["10-minute", "10 min"],
  },
  "cosmic-bowling": {
    descriptionSuffix: "\n\nFeatures: Professional 4 lanes.",
    rules: "General Rules\n\n\u2022 Bowling shoes are compulsory, keep shoes dry (avoid slipping).\n\u2022 Follow staff instructions, do not step on the lane. Stay behind the foul line.\n\u2022 One player at a time, don't throw 2 balls at a time.\n\u2022 Keep food & drinks away from lanes.\n\u2022 Children must be supervised.\n\u2022 Use a suitable ball weight. Do not sit or climb on machines.\n\nPlay Safe. Respect the Lane. Enjoy the Game!",
    hideAge: true,
    hideDifficulty: true,
    excludePricingLabels: ["standard admission"],
  },
  "tactical-paintball": {
    description: "Squad Up. Step In. Own the Arena — Pune's Only Indoor Paintball War Zone.",
    rules: "Paintball Basic Safety Rules\n\n\u2022 Mask ON = Game ON & Mask OFF = Game STOP\n\u2022 Don't touch the trigger unless playing. Never point outside the field.\n\u2022 No shooting in safe zones. Follow referee instructions.\n\u2022 Don't shoot too close. If very near, say \"SURRENDER\".\n\u2022 Avoid shooting at close range. Any damage or injury caused will be your responsibility.\n\u2022 No pushing or fighting. No abusive language.\n\u2022 Follow the marshal's instructions and enjoy your game.",
    hideAge: true,
    excludePricingLabels: ["25-shot", "25 shot"],
  },
  "vr-multiplayer": {
    hideAge: true,
    displayName: "FEC Area",
    description: "Arcade games including VR games, ticket redemption games, FX1 stimulator, soft play for kids, and kiddie rides.",
    rules: "Rules for FEC\n\n\u2022 Use all games properly— no hitting or misuse. Report any issue to staff immediately.\n\u2022 Keep food & drinks away from machines.\n\u2022 Kids must be accompanied by parents/guardians and do not leave them unattended.\n\u2022 Secure your belongings (mobile, wallet, etc.) Management will not be responsible for theft or lost.\n\u2022 Smoking, and drinking of alcohol inside the gaming premises is prohibited.\n\nBonus/game card is not applicable on go kart and paintball.",
  },
  carnival: {
    displayName: "Happy Hippo Carnival",
    description: "Fun-filled carnival rides and games for the whole family. Enjoy exciting rides, carnival games, and entertainment for all ages.",
    rules: "General Safety Rules - The Happy Hippo Carnival\n\n\u2022 Follow staff instructions at all times. No running inside the park.\n\u2022 No pushing or rough behavior. Children must be with adults.\n\u2022 Stay out of restricted areas. No alcohol or smoking allowed.\n\u2022 Follow height & age rules. Keep hands & legs inside. Do not stand or move while the ride is on.\n\u2022 Help us maintain a clean environment for a better experience.\n\u2022 Not allowed for pregnant women or people with serious health issues.\n\u2022 Kids must be accompanied by parents/guardians and do not leave them unattended.\n\n🏰 Bouncy / Inflatable Rules\n\n\u2022 Remove shoes & sharp items. No food or drinks inside.\n\u2022 Play safely – no rough play.\n\nStay Safe. Play Smart. Have Fun!",
    hideAge: true,
    hideDifficulty: true,
  },
};

/** Static fallback images per DB slug — used when Sanity data isn't loaded yet. */
const FALLBACK_IMAGES: Record<string, string> = {
  "pro-go-karting": "/photos/go-karting/go-karting-primary.jpg",
  "cosmic-bowling": "/photos/bowling/bowling-primary.jpg",
  "tactical-paintball": "/photos/paintball/paintball-primary.jpg",
  "vr-multiplayer": "/photos/arcade/arcade-1.png",
  carnival: "/photos/carnival/carnival-1.png",
};

/**
 * Applies display overrides to raw activity data.
 * Returns a new object — never mutates the source.
 */
function applyOverrides(
  act: any,
  sanityImages?: { primaryImageUrl: string | null; gallery: Array<{ url: string; caption?: string }> | null } | null,
) {
  const config = ACTIVITY_OVERRIDES[act.slug] ?? {};

  const name = config.displayName ?? act.name ?? "";

  let description = act.description ?? "";
  if (config.description != null) {
    description = config.description;
  } else if (config.descriptionSuffix) {
    description += config.descriptionSuffix;
  }

  const rules = config.rules ?? act.rules ?? "";

  let pricing = act.gamePricing ? [...act.gamePricing] : [];
  if (config.excludePricingLabels?.length) {
    pricing = pricing.filter((p: any) => {
      const label = (p.label ?? "").toLowerCase();
      return !config.excludePricingLabels!.some((term) => label.includes(term));
    });
  }

  // Resolve image: Sanity primary → fallback map → DB image field
  const image =
    sanityImages?.primaryImageUrl ??
    FALLBACK_IMAGES[act.slug] ??
    act.image ??
    "";

  // Gallery: Sanity gallery images (empty array if none)
  const gallery = sanityImages?.gallery ?? [];

  return {
    name,
    description,
    rules,
    pricing,
    showAge: !config.hideAge,
    showDifficulty: !config.hideDifficulty,
    image,
    gallery,
  };
}

/* ─────────────────────────────────────────────
 *  Component
 * ───────────────────────────────────────────── */

export default function ActivityPage() {
  const { slug } = useParams();
  const { data: activityRaw, isLoading } = useActivity(slug as string);
  const { data: imageMap } = useActivityImages();
  const activity = activityRaw as any;

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
      </div>
    );
  }

  if (!activity || !activity.isActive) {
    const displayName = activity ? (applyOverrides(activity).name || activity.name) : "Activity Not Found";
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background p-6">
        <div className="max-w-md w-full text-center space-y-6">
          <div className="w-16 h-16 bg-destructive/10 rounded-full flex items-center justify-center mx-auto text-destructive animate-pulse">
            <AlertCircle className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <h1 className="font-display uppercase tracking-wider text-2xl text-foreground">
              {displayName}
            </h1>
            <p className="font-body text-muted-foreground">
              {activity
                ? "This activity is currently disabled by the administrator and is unavailable for booking."
                : "The requested activity does not exist or has been removed."}
            </p>
          </div>
          <button
            onClick={() => window.location.href = "/activities"}
            className="inline-flex h-11 items-center justify-center border border-border/60 hover:bg-white/5 px-6 font-display text-xs uppercase tracking-widest text-foreground transition-all active:scale-95"
          >
            Back to Activities
          </button>
        </div>
      </div>
    );
  }

  // Resolve Sanity images for this activity
  const sanitySlug = toSanitySlug(activity.slug);
  const sanityImages = imageMap?.[sanitySlug] ?? null;
  const display = applyOverrides(activity, sanityImages);

  return (
    <div className="min-h-screen bg-background relative pb-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 w-full pt-8 md:pt-16 z-20 relative">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-8 lg:gap-10 items-start">

          {/* ── LEFT COLUMN ── */}
          <div className="space-y-10">
            {/* Title & Stats */}
            <div>
              {display.showDifficulty && activity.difficulty && (
                <div className="bg-secondary/10 px-4 py-2 rounded-lg font-stat font-bold text-sm text-secondary inline-flex items-center gap-2 mb-4">
                  <Flame className="w-4 h-4 text-secondary" /> {activity.difficulty} Level
                </div>
              )}
              <h1 className="font-display text-3xl sm:text-5xl md:text-7xl text-foreground tracking-wide uppercase">
                {display.name}
              </h1>

              <div className="flex gap-4 flex-wrap mt-6">
                {display.showAge && (
                  <div className="flex items-center gap-2 bg-card text-card-foreground border rounded-md px-4 py-2.5 shadow-sm">
                    <div className="w-8 h-8 rounded-lg bg-secondary/10 flex items-center justify-center">
                      <Users className="w-4 h-4 text-secondary" />
                    </div>
                    <div>
                      <p className="font-body text-[10px] uppercase tracking-widest text-foreground-muted">Age Limit</p>
                      <p className="font-stat font-bold text-sm leading-none text-foreground">{activity.minAge}+ Years</p>
                    </div>
                  </div>
                )}


              </div>
            </div>

            {/* Primary Image */}
            <div className="flex justify-center lg:block">
              <div className="w-full flex-shrink-0 lg:w-3/4 aspect-[4/5] md:max-h-[700px] rounded-lg overflow-hidden relative border shadow-sm bg-muted">
                {display.image ? (
                  <Image src={display.image} alt={display.name} fill unoptimized className="object-cover object-top" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <span className="font-display tracking-widest text-muted-foreground">No Image</span>
                  </div>
                )}
              </div>
            </div>

            {/* Gallery Grid */}
            {display.gallery.length > 0 && (
              <div className="space-y-4">
                <h3 className="font-display text-xl sm:text-3xl uppercase flex items-center gap-2 text-foreground">
                  Gallery
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {display.gallery.map((img: { url: string; caption?: string }, idx: number) => (
                    <div
                      key={idx}
                      className="group relative aspect-[4/3] rounded-lg overflow-hidden border border-border/40 bg-muted shadow-sm hover:shadow-lg transition-shadow"
                    >
                      <Image
                        src={img.url}
                        alt={img.caption || `${display.name} gallery ${idx + 1}`}
                        fill
                        unoptimized
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      {img.caption && (
                        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-3 opacity-0 group-hover:opacity-100 transition-opacity">
                          <p className="font-body text-xs text-white/90 truncate">{img.caption}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Description */}
            <div className="prose prose-p:font-body max-w-none text-muted-foreground prose-p:leading-relaxed prose-p:text-lg whitespace-pre-wrap">
              <p>{display.description}</p>
            </div>

            {/* Pricing Table */}
            {display.pricing.length > 0 && (
              <div className="space-y-4">
                <h3 className="font-display text-xl sm:text-3xl uppercase flex items-center gap-2 text-foreground">
                  <FileText className="w-6 h-6 text-secondary" />
                  PRICING LAYOUT
                </h3>
                <div className="border rounded-lg overflow-hidden bg-card text-card-foreground shadow-sm">
                  <Table>
                    <TableHeader className="bg-background-secondary">
                      <TableRow className="border-border/60 hover:bg-transparent">
                        <TableHead className="text-foreground font-body uppercase text-xs tracking-widest py-4 font-bold">Package</TableHead>
                        <TableHead className="text-foreground font-body uppercase text-xs tracking-widest py-4 text-center font-bold">Day Type</TableHead>
                        <TableHead className="text-foreground font-body uppercase text-xs tracking-widest py-4 text-right font-bold">Price</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {display.pricing.map((p: any) => (
                        <TableRow key={p.id} className="border-border/40 hover:bg-secondary/5 transition-colors">
                          <TableCell className="font-body text-foreground py-4 font-semibold">
                            <div className="flex flex-wrap items-center gap-2">
                              <span>{p.label}</span>
                              {p.isMostPopular ? (
                                <Badge
                                  variant="outline"
                                  className="font-body text-[10px] uppercase tracking-widest border-secondary/40 bg-secondary/10 text-secondary gap-1 pl-1.5 pr-2 py-0.5"
                                >
                                  <Star className="w-3 h-3 shrink-0 fill-secondary/30" aria-hidden />
                                  Most popular
                                </Badge>
                              ) : null}
                            </div>
                          </TableCell>
                          <TableCell className="font-body text-foreground-muted py-4 text-center uppercase text-xs tracking-widest">
                            <span className="bg-background-secondary px-2 py-1 rounded border border-border/40">{p.dayType}</span>
                          </TableCell>
                          <TableCell className="font-stat text-secondary text-xl font-bold text-right pt-5">₹{p.price}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            )}

            {/* Rules Accordion */}
            <div className="space-y-4">
              <h3 className="font-display text-xl sm:text-3xl uppercase flex items-center gap-2 text-foreground">
                <AlertCircle className="w-5 h-5 sm:w-6 sm:h-6 text-secondary" />
                RULES & REQUIREMENTS
              </h3>
              <Accordion type="single" collapsible className="w-full border rounded-lg bg-card p-2">
                <AccordionItem value="rules" className="border-b border-border/40 px-4">
                  <AccordionTrigger className="font-display text-lg uppercase tracking-widest text-foreground hover:text-secondary hover:no-underline py-4">
                    Safety Rules
                  </AccordionTrigger>
                  <AccordionContent className="font-body text-foreground-muted whitespace-pre-wrap pb-4 leading-relaxed">
                    {display.rules}
                  </AccordionContent>
                </AccordionItem>
                <AccordionItem value="terms" className="border-b border-border/40 px-4">
                  <AccordionTrigger className="font-display text-lg uppercase tracking-widest text-foreground hover:text-secondary hover:no-underline py-4">
                    Terms & Conditions
                  </AccordionTrigger>
                  <AccordionContent className="font-body text-foreground-muted whitespace-pre-wrap pb-4 leading-relaxed">
                    {UNIVERSAL_RULES}
                  </AccordionContent>
                </AccordionItem>

              </Accordion>
            </div>
          </div>

          {/* ── RIGHT COLUMN (Booking Widget) ── */}
          <div className="relative sticky top-28">
            <BookingWidget
              activity={{
                id: activity.id,
                title: display.name,
                slug: activity.slug,
                type: activity.type,
                price: `₹${display.pricing[0]?.price ?? activity.gamePricing?.[0]?.price ?? "0"}`,
                image: display.image || "",
              }}
            />
          </div>

        </div>

        <div className="mt-10 border-t border-border/60 pt-10 lg:mt-16 lg:pt-16">
          <ComboOffersSection filterActivitySlug={activity.slug} showIntro={false} surface="panel" />
        </div>
      </div>
    </div>
  );
}
