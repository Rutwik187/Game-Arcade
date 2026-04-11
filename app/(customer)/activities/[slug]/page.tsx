"use client";

import Image from "next/image";
import { useParams } from "next/navigation";
import { AlertCircle, FileText, Loader2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { BookingWidget } from "@/components/booking/booking-widget";
import { useActivity } from "@/lib/hooks/use-activities";

export default function ActivityPage() {
  const { slug } = useParams();
  const { data: activity, isLoading } = useActivity(slug as string);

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
        <p className="text-muted-foreground font-display uppercase tracking-widest text-lg">Activity Not Found</p>
      </div>
    );
  }

  const act = activity as any;

  return (
    <div className="min-h-screen bg-background relative pb-24">
      {/* Header Banner - Only for visual aesthetics */}
      <div className="h-32 bg-gradient-hero carbon-texture w-full" />

      <div className="max-w-7xl mx-auto px-6 w-full -mt-16 z-10 relative">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-8 items-start">

          {/* ── LEFT COLUMN ── */}
          <div className="space-y-8">
            {/* Gallery */}
            <div>
              <div className="aspect-video rounded-xl overflow-hidden relative border border-border/10 shadow-xl">
                {act.image ? (
                  <Image src={act.image} alt={act.name} fill unoptimized className="object-cover" />
                ) : (
                  <div className="w-full h-full bg-background-elevated flex items-center justify-center">
                    <span className="text-muted-foreground font-display uppercase tracking-widest text-sm">No Image</span>
                  </div>
                )}
              </div>
              <div className="flex gap-2 mt-3 overflow-x-auto pb-2">
                {[act.image, act.image, act.image].filter(Boolean).map((src, idx) => (
                  <div key={idx} className="relative w-32 h-20 rounded-lg overflow-hidden border border-border/10 cursor-pointer hover:border-primary/50 transition-colors opacity-70 hover:opacity-100 flex-shrink-0">
                    <Image src={src} alt="Thumbnail" fill unoptimized className="object-cover" />
                  </div>
                ))}
              </div>
            </div>

            {/* Title & Stats */}
            <div>
              <h1 className="font-display text-5xl md:text-6xl font-black uppercase text-foreground tracking-tight">
                {act.name}
              </h1>
              <div className="flex gap-3 flex-wrap mt-4">
                <Badge variant="secondary" className="px-3 py-1 text-sm bg-secondary/10 border-secondary/20 font-body">
                  {act.difficulty}
                </Badge>
                <Badge variant="secondary" className="px-3 py-1 text-sm bg-primary/10 border-primary/20 text-primary font-body">
                  {act.minAge}+ Years
                </Badge>
                <Badge variant="secondary" className="px-3 py-1 text-sm bg-background-elevated border-border/20 font-body">
                  {act.durationMin} Mins Session
                </Badge>
              </div>
            </div>

            {/* Description */}
            <div className="prose prose-invert prose-p:font-body max-w-none text-muted-foreground whitespace-pre-wrap">
              <p className="text-lg">
                {act.description}
              </p>
            </div>

            {/* Pricing Table */}
            {act.pricing && act.pricing.length > 0 && (
              <div className="space-y-4">
                <h3 className="font-display text-2xl uppercase font-bold flex items-center gap-2">
                  <FileText className="w-5 h-5 text-primary" />
                  Pricing Layout
                </h3>
                <div className="border border-border/10 rounded-lg overflow-hidden bg-background-secondary">
                  <Table>
                    <TableHeader className="bg-background-elevated">
                      <TableRow className="border-border/10 hover:bg-transparent">
                        <TableHead className="text-muted-foreground font-body uppercase text-xs tracking-widest py-3">Timing</TableHead>
                        <TableHead className="text-muted-foreground font-body uppercase text-xs tracking-widest py-3 text-center">Day Type</TableHead>
                        <TableHead className="text-muted-foreground font-body uppercase text-xs tracking-widest py-3 text-right">Price</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {act.pricing.map((p: any) => (
                        <TableRow key={p.id} className="border-border/10 hover:bg-background-elevated transition-colors group">
                          <TableCell className="font-body text-foreground py-4">{p.label} ({p.startTime}-{p.endTime})</TableCell>
                          <TableCell className="font-body text-muted-foreground py-4 text-center uppercase text-xs tracking-widest">{p.dayType}</TableCell>
                          <TableCell className="font-mono text-secondary text-right font-bold">₹{p.price}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            )}

            {/* Rules Accordion */}
            <div className="space-y-4">
              <h3 className="font-display text-2xl uppercase font-bold flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-primary" />
                Rules & Requirements
              </h3>
              <Accordion type="single" collapsible className="w-full bg-background-secondary border border-border/10 rounded-lg overflow-hidden">
                <AccordionItem value="rules" className="border-border/10 px-4">
                  <AccordionTrigger className="font-display text-sm md:text-base uppercase tracking-widest text-foreground hover:text-primary hover:no-underline">
                    Safety Rules
                  </AccordionTrigger>
                  <AccordionContent className="font-body text-muted-foreground whitespace-pre-wrap">
                    {act.rules}
                  </AccordionContent>
                </AccordionItem>
                <AccordionItem value="capacity" className="border-border/10 px-4">
                  <AccordionTrigger className="font-display text-sm md:text-base uppercase tracking-widest text-foreground hover:text-primary hover:no-underline">
                    Player Capacity
                  </AccordionTrigger>
                  <AccordionContent className="font-body text-muted-foreground">
                    Minimum {act.minPlayers} players, maximum {act.maxPlayers} players per session.
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </div>
          </div>

          {/* ── RIGHT COLUMN (Booking Widget) ── */}
          <div className="relative">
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
