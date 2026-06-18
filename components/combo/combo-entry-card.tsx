"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { Layers, ArrowRight } from "lucide-react";

import { cn } from "@/lib/utils";
import { useActivityImages } from "@/lib/hooks/use-activity-images";
import { useCombos } from "@/lib/hooks/use-activities";

const FALLBACK_IMAGE = "/photos/go-karting/go-karting-primary.jpg";

/**
 * Sixth activity tile — mirrors {@link ActivityCard}: photo, gradient overlay, footer strip, then content.
 * Now fully dynamic: fetches combo count and derives description from real data.
 */
export function ComboEntryCard({ className }: { className?: string }) {
  const { data: imageMap } = useActivityImages();
  const { data: combosData } = useCombos();
  const comboImage = imageMap?.["go-karting"]?.primaryImageUrl ?? FALLBACK_IMAGE;

  const comboList = (combosData as any[] | undefined) ?? [];
  const comboCount = comboList.length;

  // Build a dynamic description from the combo activity names
  const description = React.useMemo(() => {
    if (comboCount === 0) return "Bundle multiple experiences at a better per-person price.";
    const activityNames = new Set<string>();
    for (const combo of comboList) {
      for (const line of combo.lines ?? []) {
        activityNames.add(line.activity?.name ?? "");
      }
    }
    const names = [...activityNames].filter(Boolean).slice(0, 4);
    if (names.length === 0) return "Bundle multiple experiences — one checkout, per-person pricing.";
    const joined = names.length <= 2 ? names.join(" & ") : `${names.slice(0, -1).join(", ")} & ${names[names.length - 1]}`;
    return `Bundle ${joined} and more — one checkout, per-person pricing.`;
  }, [comboList, comboCount]);

  return (
    <Link
      href="/activities/combos"
      className={cn(
        "group flex h-full flex-col overflow-hidden rounded-none border border-border/60 bg-card text-left shadow-sm transition-all duration-300",
        "hover:-translate-y-1 hover:border-secondary/30 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        className
      )}
    >
      <div className="relative aspect-[4/5] w-full shrink-0 overflow-hidden">
        <Image
          src={comboImage}
          alt="Indoor go-karting at High Octane"
          fill
          unoptimized
          className="object-cover object-center transition-transform duration-600 ease-out group-hover:scale-[1.03]"
          sizes="(max-width: 768px) 100vw, 33vw"
        />
        <div
          className="absolute inset-0 bg-gradient-to-br from-secondary/50 via-secondary/20 to-primary/15 mix-blend-multiply"
          aria-hidden
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent" aria-hidden />

        <div className="absolute left-3 right-3 top-3 z-10 flex flex-wrap items-start justify-between gap-2">
          <span className="bg-primary px-2.5 py-1 font-display text-[10px] font-black uppercase tracking-[0.12em] text-primary-foreground shadow-md">
            Bundles
          </span>
          <span
            className="flex h-9 w-9 items-center justify-center border border-white/40 bg-black/40 text-white shadow-md"
            aria-hidden
          >
            <Layers className="h-4 w-4" strokeWidth={2} />
          </span>
        </div>

        <div className="absolute bottom-0 left-0 right-0 z-10 px-4 pb-10 pt-16">
          <p className="font-display text-[10px] font-bold uppercase tracking-[0.22em] text-white/85">Multi-experience</p>
          <p className="mt-0.5 font-display text-2xl font-black uppercase tracking-wide text-white drop-shadow-sm">Combo</p>
        </div>

        <div className="absolute bottom-3 right-3 z-10 bg-background-elevated/90 backdrop-blur-sm px-3 py-1.5 font-stat text-xs font-bold text-primary shadow-md">
          {comboCount > 0 ? `${comboCount} offer${comboCount !== 1 ? "s" : ""}` : "View offers"}
        </div>
      </div>

      <div className="flex flex-1 flex-col border-t-[3px] border-secondary bg-card p-5">
        <p className="font-body text-sm leading-relaxed text-muted-foreground">
          {description}
        </p>
        <div className="mt-auto flex items-center justify-between border-t border-border/50 pt-4">
          <span className="font-display text-sm font-bold uppercase tracking-wider text-foreground transition-colors group-hover:text-secondary">
            View all offers
          </span>
          <span
            className="flex h-9 w-9 items-center justify-center bg-secondary text-secondary-foreground transition-colors group-hover:bg-primary group-hover:text-primary-foreground"
            aria-hidden
          >
            <ArrowRight className="h-4 w-4" />
          </span>
        </div>
      </div>
    </Link>
  );
}
