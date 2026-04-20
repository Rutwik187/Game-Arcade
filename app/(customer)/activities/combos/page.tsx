"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { ComboOffersSection } from "@/components/combo/combo-offers-section";

export default function ActivityCombosPage() {
  return (
    <div className="min-h-screen bg-background pb-24 ">
     

      <div className="mx-auto max-w-5xl px-6 pt-10 md:pt-12">
        <ComboOffersSection surface="plain" showIntro />
      </div>
    </div>
  );
}
