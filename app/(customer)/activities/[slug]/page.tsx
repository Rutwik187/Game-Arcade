"use client";

import Image from "next/image";
import { useParams } from "next/navigation";
import { AlertCircle, FileText, Loader2, Clock, Users, Flame } from "lucide-react";

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { BookingWidget } from "@/components/booking/booking-widget";
import { useActivity } from "@/lib/hooks/use-activities";

export default function ActivityPage() {
  const { slug } = useParams();
  const { data: activityRaw, isLoading } = useActivity(slug as string);
  // useActivity returns the full activity object with gamePricing nested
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

  const act = activity as any;

  // --- OVERRIDES ---
  let showAge = true;
  let showDuration = true;
  let showCapacity = true;
  let displayDescription = act.description || "";
  let displayRules = act.rules || "";
  let displayPricing = act.gamePricing ? [...act.gamePricing] : [];
  
  if (act.slug === 'pro-go-karting' || (act.name && act.name.toLowerCase().includes('kart'))) {
    showAge = false;
    showCapacity = false;
    
    displayDescription = displayDescription.replace(/sodhi karts/gi, "Go Kart specifications");
    displayDescription = displayDescription.replace(/\b\d+m\s+track\b/gi, "270m track");
    
    if (!displayDescription.toLowerCase().includes("270m track")) {
      displayDescription = `The only indoor go-karting track. Track length: 270m track. Vehicles: High Octane Go Kart specifications.\n\n${displayDescription}`;
    }

    displayDescription = displayDescription.replace(/12-player capacity/gi, "");
    displayRules = displayRules.replace(/12-player capacity/gi, "");

    displayDescription = displayDescription.replace(/10-minute session/gi, "");
    displayPricing = displayPricing.filter(p => !p.label.toLowerCase().includes('10-minute') && !p.label.toLowerCase().includes('10 min'));
  } else if (act.slug === 'cosmic-bowling' || (act.name && act.name.toLowerCase().includes('bowl'))) {
    showAge = false;
    showDuration = false;
    
    displayDescription += "\n\nFeatures: Professional 4 lanes.";
    displayRules = "T&C apply.";
    
    displayPricing = displayPricing.filter(p => !p.label.toLowerCase().includes('standard admission'));
  } else if (act.slug === 'tactical-paintball' || (act.name && act.name.toLowerCase().includes('paintball'))) {
    showAge = false;
    showDuration = false;
    showCapacity = false;
    
    displayDescription = "The only indoor paintball arena.";
    displayRules = "Minimum 2 players and maximum 10 players.";
    
    displayPricing = displayPricing.filter(p => !p.label.toLowerCase().includes('25-shot') && !p.label.toLowerCase().includes('25 shot'));
  }

  return (
    <div className="min-h-screen bg-background relative pb-24">
      {/* Header Banner */}
      <div className="h-[40vh] w-full relative">
        {/* Background dark with secondary blue accent */}
        <div className="absolute inset-0 bg-[#0A1220] overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-secondary/30 to-transparent mix-blend-multiply" />
          <div className="absolute inset-0 sport-texture opacity-[0.03]" />
          {act.image && (
            <Image src={act.image} alt={act.name} fill unoptimized className="object-cover opacity-60 mix-blend-overlay" />
          )}
          <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background to-transparent" />
        </div>
        <div className="max-w-7xl mx-auto px-6 h-full flex items-end pb-8 relative z-10">
          <div className="bg-white px-4 py-2 rounded-lg font-stat font-bold text-sm border-l-4 border-secondary shadow-lg inline-flex items-center gap-2">
            <Flame className="w-4 h-4 text-secondary" /> {act.difficulty} Level
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 w-full -mt-4 z-20 relative">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-10 items-start">

          {/* ── LEFT COLUMN ── */}
          <div className="space-y-10">
            {/* Title & Stats */}
            <div>
              <h1 className="font-display text-5xl md:text-7xl text-foreground tracking-wide uppercase">
                {act.name}
              </h1>

              <div className="flex gap-4 flex-wrap mt-6">
                {showAge && (
                  <div className="flex items-center gap-2 bg-white border border-secondary/10 px-4 py-2.5 rounded-xl shadow-sm">
                    <div className="w-8 h-8 rounded-lg bg-secondary/10 flex items-center justify-center">
                      <Users className="w-4 h-4 text-secondary" />
                    </div>
                    <div>
                      <p className="font-body text-[10px] uppercase tracking-widest text-foreground-muted">Age Limit</p>
                      <p className="font-stat font-bold text-sm leading-none text-foreground">{act.minAge}+ Years</p>
                    </div>
                  </div>
                )}

                {showDuration && (
                  <div className="flex items-center gap-2 bg-white border border-border/80 px-4 py-2.5 rounded-xl shadow-sm">
                    <div className="w-8 h-8 rounded-lg bg-secondary/10 flex items-center justify-center">
                      <Clock className="w-4 h-4 text-secondary" />
                    </div>
                    <div>
                      <p className="font-body text-[10px] uppercase tracking-widest text-muted-foreground">Duration</p>
                      <p className="font-stat font-bold text-sm leading-none">{act.durationMin} Mins</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Gallery */}
            <div>
              <div className="aspect-video rounded-2xl overflow-hidden relative border-2 border-white shadow-xl bg-muted">
                {act.image ? (
                  <Image src={act.image} alt={act.name} fill unoptimized className="object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <span className="font-display tracking-widest text-muted-foreground">No Image</span>
                  </div>
                )}
              </div>
            </div>

            {/* Description */}
            <div className="prose prose-p:font-body max-w-none text-muted-foreground prose-p:leading-relaxed prose-p:text-lg whitespace-pre-wrap">
              <p>
                {displayDescription}
              </p>
            </div>

            {/* Pricing Table */}
            {displayPricing && displayPricing.length > 0 && (
              <div className="space-y-4">
                <h3 className="font-display text-3xl uppercase flex items-center gap-2 text-foreground">
                  <FileText className="w-6 h-6 text-secondary" />
                  PRICING LAYOUT
                </h3>
                <div className="card-sporty overflow-hidden">
                  <Table>
                    <TableHeader className="bg-background-secondary">
                      <TableRow className="border-border/60 hover:bg-transparent">
                        <TableHead className="text-foreground font-body uppercase text-xs tracking-widest py-4 font-bold">Package</TableHead>
                        <TableHead className="text-foreground font-body uppercase text-xs tracking-widest py-4 text-center font-bold">Day Type</TableHead>
                        <TableHead className="text-foreground font-body uppercase text-xs tracking-widest py-4 text-right font-bold">Price</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {displayPricing.map((p: any) => (
                        <TableRow key={p.id} className="border-border/40 hover:bg-secondary/5 transition-colors">
                          <TableCell className="font-body text-foreground py-4 font-semibold">{p.label}</TableCell>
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
              <h3 className="font-display text-3xl uppercase flex items-center gap-2 text-foreground">
                <AlertCircle className="w-6 h-6 text-secondary" />
                RULES & REQUIREMENTS
              </h3>
              <Accordion type="single" collapsible className="w-full card-sporty p-2">
                <AccordionItem value="rules" className="border-b border-border/40 px-4">
                  <AccordionTrigger className="font-display text-lg uppercase tracking-widest text-foreground hover:text-secondary hover:no-underline py-4">
                    Safety Rules
                  </AccordionTrigger>
                  <AccordionContent className="font-body text-foreground-muted whitespace-pre-wrap pb-4 leading-relaxed">
                    {displayRules}
                  </AccordionContent>
                </AccordionItem>
                {showCapacity && (
                  <AccordionItem value="capacity" className="border-0 px-4">
                    <AccordionTrigger className="font-display text-lg uppercase tracking-widest text-foreground hover:text-secondary hover:no-underline py-4">
                      Player Capacity
                    </AccordionTrigger>
                    <AccordionContent className="font-body text-muted-foreground pb-4">
                      Minimum <span className="font-bold text-foreground">{act.minPlayers}</span> players, maximum <span className="font-bold text-foreground">{act.maxPlayers}</span> players per session.
                    </AccordionContent>
                  </AccordionItem>
                )}
              </Accordion>
            </div>
          </div>

          {/* ── RIGHT COLUMN (Booking Widget) ── */}
          <div className="relative sticky top-28">
            <BookingWidget
              activity={{
                id: act.id,
                title: act.name,
                slug: act.slug,
                price: `₹${act.gamePricing?.[0]?.price || '0'}`,
                image: act.image || "",
                duration: `${act.durationMin} Mins`,
                capacity: `${act.minPlayers}-${act.maxPlayers} Players`
              }}
            />
          </div>

        </div>
      </div>
    </div>
  );
}
