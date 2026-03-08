import Image from "next/image";
import { AlertCircle, FileText, CheckCircle2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { BookingWidget } from "@/components/booking/booking-widget";

const ACTIVITY = {
  id: "1",
  title: "Pro Go-Karting",
  slug: "go-karting",
  price: "₹499",
  image: "/images/go-karting.jpg",
  duration: "15 Mins",
  capacity: "1-12 Players",
};

export default function ActivityPage() {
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
                <Image src={ACTIVITY.image} alt={ACTIVITY.title} fill className="object-cover" />
              </div>
              <div className="flex gap-2 mt-3 overflow-x-auto pb-2">
                {[ACTIVITY.image, ACTIVITY.image, ACTIVITY.image].map((src, idx) => (
                  <div key={idx} className="relative w-32 h-20 rounded-lg overflow-hidden border border-border/10 cursor-pointer hover:border-primary/50 transition-colors opacity-70 hover:opacity-100 flex-shrink-0">
                    <Image src={src} alt="Thumbnail" fill className="object-cover" />
                  </div>
                ))}
              </div>
            </div>

            {/* Title & Stats */}
            <div>
              <h1 className="font-display text-5xl md:text-6xl font-black uppercase text-foreground tracking-tight">
                {ACTIVITY.title}
              </h1>
              <div className="flex gap-3 flex-wrap mt-4">
                <Badge variant="secondary" className="px-3 py-1 text-sm bg-secondary/10 border-secondary/20 font-body">
                  Top Speed: 60 KMPH
                </Badge>
                <Badge variant="secondary" className="px-3 py-1 text-sm bg-primary/10 border-primary/20 text-primary font-body">
                  Track Length: 800m
                </Badge>
                <Badge variant="secondary" className="px-3 py-1 text-sm bg-background-elevated border-border/20 font-body">
                  {ACTIVITY.duration} Sessions
                </Badge>
              </div>
            </div>

            {/* Description */}
            <div className="prose prose-invert prose-p:font-body max-w-none text-muted-foreground">
              <p className="text-lg">
                Experience the ultimate rush on our state-of-the-art multi-level track. 
                Our electric karts deliver instant torque, making every corner an opportunity to overtake.
                Perfect for adrenaline junkies and casual racers alike.
              </p>
            </div>

            {/* Pricing Table */}
            <div className="space-y-4">
              <h3 className="font-display text-2xl uppercase font-bold flex items-center gap-2">
                <FileText className="w-5 h-5 text-primary" />
                Pricing Layout
              </h3>
              <div className="border border-border/10 rounded-lg overflow-hidden bg-background-secondary">
                <Table>
                  <TableHeader className="bg-background-elevated">
                    <TableRow className="border-border/10 hover:bg-transparent">
                      <TableHead className="text-muted-foreground font-body uppercase text-xs tracking-widest py-3">Session Type</TableHead>
                      <TableHead className="text-muted-foreground font-body uppercase text-xs tracking-widest py-3 text-right">Morning</TableHead>
                      <TableHead className="text-muted-foreground font-body uppercase text-xs tracking-widest py-3 text-right">Evening</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow className="border-border/10 hover:bg-background-elevated transition-colors group">
                      <TableCell className="font-body text-foreground py-4">Standard Race (15 Min)</TableCell>
                      <TableCell className="font-mono text-secondary text-right">₹499</TableCell>
                      <TableCell className="font-mono text-secondary text-right">₹699</TableCell>
                    </TableRow>
                    <TableRow className="border-border/10 hover:bg-background-elevated transition-colors group">
                      <TableCell className="font-body text-foreground py-4">Grand Prix (30 Min)</TableCell>
                      <TableCell className="font-mono text-secondary text-right">₹899</TableCell>
                      <TableCell className="font-mono text-secondary text-right">₹1199</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </div>
            </div>

            {/* Rules Accordion */}
            <div className="space-y-4">
              <h3 className="font-display text-2xl uppercase font-bold flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-primary" />
                Rules & Requirements
              </h3>
              <Accordion type="single" collapsible className="w-full bg-background-secondary border border-border/10 rounded-lg overflow-hidden">
                <AccordionItem value="item-1" className="border-border/10 px-4">
                  <AccordionTrigger className="font-display text-sm md:text-base uppercase tracking-widest text-foreground hover:text-primary hover:no-underline">
                    Safety Gear Requirements
                  </AccordionTrigger>
                  <AccordionContent className="font-body text-muted-foreground">
                    Helmets and neck braces are mandatory and provided on-site. Closed-toe shoes are required. Loose clothing must be secured.
                  </AccordionContent>
                </AccordionItem>
                <AccordionItem value="item-2" className="border-border/10 px-4">
                  <AccordionTrigger className="font-display text-sm md:text-base uppercase tracking-widest text-foreground hover:text-primary hover:no-underline">
                    Age & Height Restrictions
                  </AccordionTrigger>
                  <AccordionContent className="font-body text-muted-foreground">
                    Minimum height: 130cm. Minimum age: 12 years. Minors must be accompanied by an adult.
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </div>
          </div>

          {/* ── RIGHT COLUMN (Booking Widget) ── */}
          <div className="relative">
             <BookingWidget activity={ACTIVITY} />
          </div>

        </div>
      </div>
    </div>
  );
}
