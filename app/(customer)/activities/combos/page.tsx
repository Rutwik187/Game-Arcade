"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { ComboOffersSection } from "@/components/combo/combo-offers-section";

export default function ActivityCombosPage() {
  return (
    <div className="min-h-screen bg-background pb-24 ">
     

      <div className="mx-auto max-w-5xl px-4 sm:px-6 pt-6 md:pt-12">
        <ComboOffersSection surface="plain" showIntro />

        {/* Disclaimer Section */}
        <div className="mt-12 md:mt-16 rounded-none border border-border/60 bg-muted/20 p-4 sm:p-6 md:p-8">
          <p className="font-display text-sm font-black uppercase tracking-widest text-foreground/80 mb-3">
            Disclaimer
          </p>
          <p className="font-body text-sm leading-relaxed text-muted-foreground">
            All bundle deals and adventure combos are valid for a single visit date and include only the activities mentioned. 
            Activity scheduling is subject to on-ground availability, and waiting time may apply during peak hours. 
            For any clarification, customization, or assistance before booking, please contact{" "}
            <Link href="tel:8600063778" className="font-bold text-secondary hover:underline">8600063778</Link> /{" "}
            <Link href="tel:9763939392" className="font-bold text-secondary hover:underline">9763939392</Link>.
          </p>
        </div>
      </div>
    </div>
  );
}
