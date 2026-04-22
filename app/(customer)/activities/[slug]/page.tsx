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
    rules: "Safety Rules\n\n👤 Driver Eligibility\n\n\u2022  Minimum height: (set e.g. 4 ft / 120 cm)\n\u2022  Minimum age: (e.g. 10+ or as per your policy)\n\u2022  No intoxicated or under-influence persons allowed\n\u2022  Not allowed for:\n    * Pregnant women\n    * People with heart/back/neck issues\n    * Anyone feeling dizzy or unwell\n\n\u2501\n\n🪦 Mandatory Safety Gear\n\n\u2022  Helmet must be worn at all times\n\u2022  Hair must be tied (for long hair)\n\u2022  Closed shoes required (no slippers/sandals)\n\u2022  Loose clothing, scarves, dupattas not allowed\n\n\u2501\n\n🚦 Driving Rules (On Track)\n\n\u2022  No bumping or deliberate collisions\n\u2022  No drifting, spinning, or reckless driving\n\u2022  Maintain safe distance from other karts\n\u2022  Follow track direction \u2013 no reverse driving\n\u2022  No stopping in the middle of the track\n\u2022  Obey all marshal instructions immediately\n\n\u2501\n\n🚨 Flag Signals (Must Understand)\n\n\u2022  🟢 Green: Start / Track clear\n\u2022  🟡 Yellow: Slow down \u2013 caution ahead\n\u2022  🔴 Red: Stop immediately\n\u2022  \u26ab Black: Exit track (rule violation or issue)\n\u2022  🏁 Chequered: Race finished\n\n👉 Display these clearly at entry and briefing area\n\n\u2501\n\n🧑\u200d\u2708\ufe0f Pit & Entry/Exit Rules\n\n\u2022  Enter/exit only when instructed by staff\n\u2022  Sit properly before kart starts\n\u2022  No getting out of kart on track\n\u2022  Hands on steering, feet inside kart at all times\n\n\u2501\n\n\u2699\ufe0f Kart Safety\n\n\u2022  Seat belt must be secured before start\n\u2022  Do not touch engine or mechanical parts\n\u2022  Report any issue (brake, steering) immediately\n\n\u2501\n\n👨\u200d👩\u200d👧 For Parents / Spectators\n\n\u2022  No leaning over barriers\n\u2022  Keep safe distance from track\n\u2022  Children must be supervised\n\n\u2501\n\n🧯 Emergency & Operations\n\n\u2022  Follow marshal instructions without delay\n\u2022  In case of accident, stay seated unless told otherwise\n\u2022  Fire extinguishers and first-aid must be accessible\n\u2022  Staff must be trained in emergency handling",
    excludePricingLabels: ["10-minute", "10 min"],
  },
  "cosmic-bowling": {
    descriptionSuffix: "\n\nFeatures: Professional 4 lanes.",
    rules: "🎳 10-Pin Bowling Safety Rules\n\n👤 General Rules\n\n\u2022  Follow staff instructions at all times\n\u2022  Do not run inside the bowling area\n\u2022  Food & drinks must stay away from the lane area\n\u2022  Children must be supervised by adults\n\u2022  Report any spills or hazards immediately\n\n\u2501\n\n👟 Proper Footwear\n\n\u2022  Only bowling shoes allowed on lanes\n\u2022  No outside shoes beyond seating area\n\u2022  Ensure shoes are dry before stepping on the approach\n    👉 (Wet floors = major slipping hazard)\n\n\u2501\n\n🚶\u200d\u2642\ufe0f Approach Area Safety\n\n\u2022  Do not step onto the lane (oiled surface is slippery)\n\u2022  Stay behind the foul line\n\u2022  Only one person bowls at a time per lane\n\u2022  Wait for your turn\u2014respect lane courtesy\n\n\u2501\n\n🎯 While Bowling\n\n\u2022  Hold the ball properly with both hands before throw\n\u2022  Make sure the lane is clear before bowling\n\u2022  Do not throw the ball if someone is on the lane\n\u2022  No trick shots, jumping, or horseplay\n\n\u2501\n\n\u26a0\ufe0f Ball Handling Safety\n\n\u2022  Use the correct ball weight (avoid injury)\n\u2022  Keep fingers away from ball return opening\n\u2022  Do not insert fingers while ball is moving/returning\n\u2022  Never climb or sit on ball return machines\n\n\u2501\n\n🧑\u200d🤝\u200d🧑 Player Conduct\n\n\u2022  No pushing, rough play, or distractions\n\u2022  Avoid crossing into other lanes during play\n\u2022  Maintain safe distance from other players\n\n\u2501\n\n👨\u200d👩\u200d👧 Kids Safety\n\n\u2022  Use lighter balls and lane bumpers for kids\n\u2022  Adults must assist young children\n\u2022  No running or playing near lanes\n\n\u2501\n\n🛠\ufe0f Equipment Safety\n\n\u2022  Do not tamper with scoring system or machines\n\u2022  Report stuck balls or pin issues to staff\n\u2022  Do not enter pinsetter area (strictly restricted)\n\n\u2501\n\n🚨 Emergency Rules\n\n\u2022  Follow staff instructions during any issue\n\u2022  In case of injury, inform staff immediately",
    hideAge: true,
    hideDifficulty: true,
    excludePricingLabels: ["standard admission"],
  },
  "tactical-paintball": {
    description: "Squad Up. Step In. Own the Arena — Pune's Only Indoor Paintball War Zone.",
    rules: "🛡\ufe0f 1. Mandatory Protective Gear\n\n\u2022  Always wear a full-face mask (goggles + face protection)\n\u2022  Use chest guard, gloves, and neck protector (recommended)\n\u2022  Never remove your mask inside the playing field\n\n\u2501\n\n🔫 2. Marker (Gun) Safety\n\n\u2022  Keep barrel cover (barrel sock) ON when not playing\n\u2022  Finger off the trigger unless shooting\n\u2022  Never point the marker at someone outside the game\n\u2022  Use only field-approved markers and paintballs\n\n\u2501\n\n🚧 3. Field Rules & Boundaries\n\n\u2022  Stay within designated playing area\n\u2022  Respect safe zones (no shooting allowed)\n\u2022  Follow referee instructions at all times\n\u2022  No blind firing (shoot only when you can see your target)\n\n\u2501\n\n\u26a0\ufe0f 4. Safe Shooting Distance\n\n\u2022  Maintain minimum distance (usually 10\u201315 feet)\n\u2022  If too close \u2192 say \u201cSURRENDER\u201d instead of shooting\n\u2022  Avoid aiming at head, neck, or groin\n\n\u2501\n\n👕 5. Proper Clothing\n\n\u2022  Wear full sleeves and full pants\n\u2022  Use closed shoes with good grip\n\u2022  Avoid loose or slippery clothing\n\n\u2501\n\n🚫 6. Behavior & Discipline\n\n\u2022  No physical contact (pushing, grabbing)\n\u2022  No abusive language or aggressive behavior\n\u2022  No running blindly or unsafe sliding in tight indoor spaces\n\n\u2501\n\n🧑\u200d\u2695\ufe0f 7. Health & Emergency Readiness\n\n\u2022  Keep a first-aid kit on site\n\u2022  Staff should be trained for emergencies\n\u2022  Players with asthma/heart issues should inform beforehand\n\n\u2501\n\n🧾 8. Briefing Before Game\n\n\u2022  Mandatory safety briefing for all players\n\u2022  Explain rules, signals, and emergency stop command\n\u2022  Ensure every player understands before starting\n\n\u2501\n\n🛑 Golden Rule\n\n👉 Mask ON = Game ON\n👉 Mask OFF = Game STOP",
    hideAge: true,
    excludePricingLabels: ["25-shot", "25 shot"],
  },
  "vr-multiplayer": {
    hideAge: true,
    displayName: "FEC Area",
    description: "Arcade games including VR games, ticket redemption games, FX1 stimulator, soft play for kids, and kiddie rides.",
    rules: "Game Zone Safety & Rules\n\n👤 General Rules\n\n\u2022  Follow all staff instructions at all times\n\u2022  No running, pushing, or rough behavior\n\u2022  Maintain queue discipline at all game stations\n\u2022  Children must be supervised by adults\n\u2022  Do not enter restricted or staff-only areas\n\n\u2501\n\n\u26a1 Electrical & Equipment Safety\n\n\u2022  Do not touch wires, plugs, or open panels\n\u2022  Do not hit, kick, or misuse machines\n\u2022  Report any malfunction immediately\n\u2022  Do not insert coins/cards forcefully\n\u2022  Keep liquids away from all machines\n\n\u2501\n\n🕹\ufe0f While Playing Games\n\n\u2022  Use equipment gently and as instructed\n\u2022  Wait for your turn\u2014no crowding around machines\n\u2022  Do not distract other players during gameplay\n\u2022  Follow time limits for each game\n\u2022  Stop immediately if staff instructs\n\n\u2501\n\n🥽 VR / Simulator Safety (if applicable)\n\n\u2022  Wear VR headset properly as guided\n\u2022  Stay within marked play area\n\u2022  Do not remove headset while moving\n\u2022  Not recommended for:\n    * People with epilepsy\n    * Heart conditions or motion sickness\n\u2022  Stop if you feel dizzy or uncomfortable\n\n\u2501\n\n👟 Personal Safety\n\n\u2022  Wear comfortable clothing and proper footwear\n\u2022  Secure loose items (mobile, wallet, etc.)\n\u2022  Tie long hair where required\n\u2022  No food or drinks near gaming equipment\n\n\u2501\n\n👨\u200d👩\u200d👧 Kids Safety\n\n\u2022  Use age-appropriate games only\n\u2022  Parents should guide younger children\n\u2022  No climbing on machines or seats\n\n\u2501\n\n🚫 Restricted Behavior\n\n\u2022  No smoking, alcohol, or intoxicated entry\n\u2022  No abusive language or fighting\n\u2022  No damaging property (penalty will apply)",
  },
  "carnival": {
    displayName: "Happy Hippo Carnival",
    description: "Fun-filled carnival rides and games for the whole family. Enjoy exciting rides, carnival games, and entertainment for all ages.",
    rules: "General Safety Rules (For All Visitors)\n\n\u2022  Follow instructions given by staff at all times\n\u2022  Do not run inside the park premises\n\n\u2022  No pushing, jumping queues, or rough behavior\n\u2022  Children must be supervised by adults\n\u2022  Do not enter restricted or staff-only areas\n\u2022  No alcohol, smoking, or intoxicated entry allowed\n\n\u2501\n\n🎢 Ride Safety Rules\n\n\u2022  Follow height, weight, and age restrictions.\n\u2022  Always use seat belts / safety bars properly\n\u2022  Keep hands, arms, and legs inside the ride at all times\n\u2022  Do not stand or move during the ride\n\u2022  Remove loose items\n\u2022  Do not ride if:\n    * Pregnant\n    * Have heart/back/neck problems\n    * Feeling dizzy or unwell\n\n\u2501\n\n🏰 Inflatable / Bouncy Castle Rules\n\n\u2022  Remove shoes, sharp objects, and accessories\n\u2022  No food or drinks inside inflatables\n\u2022  Limit number of children at one time (capacity control)\n\u2022  Separate small kids and bigger kids if possible\n\u2022  No flips, wrestling, or rough play\n\u2022  Exit immediately if instructed by Staff.\n\n\u2501\n\n🚨 Emergency Rules\n\n\u2022  Follow staff instructions during any emergency\n\u2022  Do not panic or rush\n\u2022  Emergency exits should be clearly marked\n\u2022  First-aid station location should be displayed",
    hideAge: true,
    hideDifficulty: true,
  },
};

/**
 * Applies display overrides to raw activity data.
 * Returns a new object — never mutates the source.
 */
function applyOverrides(act: any) {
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

  return {
    name,
    description,
    rules,
    pricing,
    showAge: !config.hideAge,
    showDifficulty: !config.hideDifficulty,
  };
}

/* ─────────────────────────────────────────────
 *  Component
 * ───────────────────────────────────────────── */

export default function ActivityPage() {
  const { slug } = useParams();
  const { data: activityRaw, isLoading } = useActivity(slug as string);
  const activity = activityRaw as any;

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
      </div>
    );
  }

  if (!activity) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <p className="font-display uppercase tracking-widest text-lg text-muted-foreground">Activity Not Found</p>
      </div>
    );
  }

  const display = applyOverrides(activity);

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

            {/* Gallery */}
            <div className="flex justify-center lg:block">
              <div className="w-full flex-shrink-0 lg:w-3/4 aspect-[4/5] md:max-h-[700px] rounded-lg overflow-hidden relative border shadow-sm bg-muted">
                {activity.image ? (
                  <Image src={activity.image} alt={display.name} fill unoptimized className="object-cover object-top" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <span className="font-display tracking-widest text-muted-foreground">No Image</span>
                  </div>
                )}
              </div>
            </div>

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
                image: activity.image || "",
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
