"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Tag, Minus, Plus, ShoppingCart, CheckCircle2, Clock, Zap,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useDailyOffers } from "@/lib/hooks/use-daily-offers";
import { useCartStore } from "@/lib/store/useCartStore";
import type { DailyOfferDTO } from "@/lib/daily-offer-server";

// ── Countdown Timer ──────────────────────────────────────────────────────────

function useCountdown() {
  const [timeLeft, setTimeLeft] = React.useState({ hours: 0, minutes: 0, seconds: 0 });

  React.useEffect(() => {
    function calc() {
      const now = new Date();
      const endOfDay = new Date(now);
      endOfDay.setHours(23, 59, 59, 999);
      const diff = Math.max(0, endOfDay.getTime() - now.getTime());
      return {
        hours: Math.floor(diff / (1000 * 60 * 60)),
        minutes: Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)),
        seconds: Math.floor((diff % (1000 * 60)) / 1000),
      };
    }
    setTimeLeft(calc());
    const timer = setInterval(() => setTimeLeft(calc()), 1000);
    return () => clearInterval(timer);
  }, []);

  return timeLeft;
}

function CountdownDisplay() {
  const { hours, minutes, seconds } = useCountdown();
  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    <div className="flex items-center gap-1">
      {[
        { label: "HRS", value: pad(hours) },
        { label: "MIN", value: pad(minutes) },
        { label: "SEC", value: pad(seconds) },
      ].map((unit, i) => (
        <React.Fragment key={unit.label}>
          {i > 0 && <span className="text-primary/50 font-bold text-lg mx-0.5">:</span>}
          <div className="flex flex-col items-center">
            <span className="font-stat text-2xl sm:text-3xl font-black text-primary leading-none tracking-tight tabular-nums">
              {unit.value}
            </span>
            <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-primary/60 mt-0.5">
              {unit.label}
            </span>
          </div>
        </React.Fragment>
      ))}
    </div>
  );
}

// ── Single Offer Card ─────────────────────────────────────────────────────────

function DailyOfferCard({ offer }: { offer: DailyOfferDTO }) {
  const router = useRouter();
  const cart = useCartStore();
  const [playerCount, setPlayerCount] = React.useState(1);
  const [justAdded, setJustAdded] = React.useState(false);

  const orig = Number(offer.originalPrice);
  const disc = Number(offer.discountedPrice);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const handleAddToCart = () => {
    cart.addComboItem({
      comboId: offer.id,
      comboName: offer.name,
      playerCount,
      date: today,
      unitPrice: disc,
      lines: offer.lines.map((l) => ({
        activityName: l.activity.name,
        packageLabel: l.packageLabel,
        activityType: l.activity.type,
      })),
    });
    toast.success(`${offer.name} added to cart!`);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 2000);
  };

  const handleBuyNow = () => {
    cart.addComboItem({
      comboId: offer.id,
      comboName: offer.name,
      playerCount,
      date: today,
      unitPrice: disc,
      lines: offer.lines.map((l) => ({
        activityName: l.activity.name,
        packageLabel: l.packageLabel,
        activityType: l.activity.type,
      })),
    });
    toast.success("Offer added — complete checkout.");
    router.push("/checkout");
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className="group relative overflow-hidden border border-primary/20 bg-gradient-to-br from-card via-card to-primary/[0.03] shadow-lg shadow-primary/5 transition-all duration-500 hover:border-primary/40 hover:shadow-xl hover:shadow-primary/10"
    >
      {/* Top accent bar */}
      <div className="h-1 w-full bg-gradient-to-r from-primary via-primary/80 to-secondary" />

      {/* Offer image */}
      {offer.image && (
        <div className="relative w-full h-44 sm:h-52 overflow-hidden">
          <img
            src={offer.image}
            alt={offer.name}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-card via-card/20 to-transparent" />
        </div>
      )}

      <div className="p-5 sm:p-7">
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-3 mb-5">
          <div className="space-y-1.5">
            <h3 className="font-display text-xl sm:text-2xl font-black uppercase tracking-tight text-foreground leading-none">
              {offer.name}
            </h3>
            {offer.tagline && (
              <p className="font-display text-[11px] font-bold uppercase tracking-[0.15em] text-primary">
                {offer.tagline}
              </p>
            )}
            {offer.description && (
              <p className="font-body text-xs leading-relaxed text-muted-foreground max-w-sm mt-1">
                {offer.description}
              </p>
            )}
          </div>

          {offer.discountPercent > 0 && (
            <div className="relative">
              <div className="absolute inset-0 bg-primary/20 blur-lg" />
              <span className="relative inline-flex items-center gap-1.5 border border-primary/30 bg-primary/10 px-3 py-1.5 font-display text-xs font-black uppercase tracking-wider text-primary shadow-sm">
                <Tag className="h-3.5 w-3.5" />
                {offer.discountPercent}% OFF
              </span>
            </div>
          )}
        </div>

        {/* Activity lines */}
        <div className="mb-5 rounded-none border border-border/50 bg-background/60 backdrop-blur-sm divide-y divide-border/40">
          {offer.lines.map((line) => (
            <div key={`${line.activity.id}-${line.packageLabel}`} className="flex items-center justify-between px-4 py-2.5">
              <div className="flex items-center gap-2.5">
                <div className="h-2 w-2 rounded-full bg-primary/60 shrink-0" />
                <div>
                  <span className="font-display text-sm font-bold uppercase tracking-wide text-foreground">{line.activity.name}</span>
                  <span className="ml-2 font-body text-xs text-muted-foreground">{line.packageLabel}</span>
                </div>
              </div>
              <span className="font-mono text-xs text-muted-foreground line-through">₹{line.catalogUnitPrice}</span>
            </div>
          ))}
        </div>

        {/* Price section */}
        <div className="flex flex-wrap items-end justify-between gap-4 mb-5 pb-5 border-b border-border/40">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">Your price</p>
            <div className="flex items-baseline gap-2">
              {orig > disc && (
                <span className="font-stat text-base text-muted-foreground line-through">₹{orig}</span>
              )}
              <span className="font-stat text-4xl font-black tracking-tight text-primary">
                ₹{disc}
              </span>
              <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">/ person</span>
            </div>
          </div>

          {/* Player count */}
          <div className="flex items-center gap-0.5 rounded-none border border-border bg-background px-1.5 py-1.5">
            <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground px-2">Guests</span>
            <Button type="button" variant="ghost" size="icon" className="h-8 w-8 rounded-none" onClick={() => setPlayerCount(Math.max(1, playerCount - 1))}>
              <Minus className="h-3.5 w-3.5" />
            </Button>
            <span className="min-w-[2rem] text-center font-stat text-lg font-bold text-primary">{playerCount}</span>
            <Button type="button" variant="ghost" size="icon" className="h-8 w-8 rounded-none" onClick={() => setPlayerCount(Math.min(20, playerCount + 1))}>
              <Plus className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>

        {/* CTA buttons */}
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <Button
            type="button"
            size="lg"
            className="h-12 w-full rounded-none font-display text-sm font-bold tracking-wider shadow-lg shadow-primary/20"
            onClick={handleBuyNow}
          >
            <Zap className="mr-2 h-4 w-4" />
            Buy Now — ₹{disc * playerCount}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="lg"
            className="h-12 w-full rounded-none font-display text-sm font-bold tracking-wider"
            onClick={handleAddToCart}
          >
            {justAdded ? (
              <><CheckCircle2 className="mr-2 h-4 w-4" />Added!</>
            ) : (
              <><ShoppingCart className="mr-2 h-4 w-4" />Add to Cart</>
            )}
          </Button>
        </div>
      </div>
    </motion.article>
  );
}

// ── Main Section ──────────────────────────────────────────────────────────────

export function OfferOfTheDaySection() {
  const { data: offersData, isLoading } = useDailyOffers();
  const offers = (offersData as DailyOfferDTO[] | undefined) ?? [];

  // Hide completely if no offers and not loading
  if (!isLoading && offers.length === 0) return null;
  // Don't show a loader either — seamless hide/show
  if (isLoading) return null;

  return (
    <section className="relative py-16 md:py-24 overflow-hidden bg-background">
      {/* Background effects */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-[10%] left-[5%] w-[400px] h-[400px] bg-primary/8 blur-[150px] rounded-full" />
        <div className="absolute bottom-[10%] right-[10%] w-[500px] h-[500px] bg-secondary/5 blur-[120px] rounded-full" />
        <div className="absolute inset-0 sport-texture opacity-[0.02]" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mb-12 md:mb-16"
        >
          <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-primary" />
                </span>
                <span className="font-display text-[11px] font-black uppercase tracking-[0.2em] text-primary">
                  Live Now
                </span>
              </div>
              <h2 className="font-display text-4xl sm:text-5xl md:text-6xl font-black uppercase tracking-tightest text-foreground leading-[1]">
                Offer of the{" "}
                <span className="relative inline-block">
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-primary/80 to-secondary">
                    Day
                  </span>
                  <span className="absolute inset-0 bg-primary/10 blur-[30px] -z-10" />
                </span>
              </h2>
              <p className="font-body text-sm sm:text-base text-muted-foreground max-w-lg leading-relaxed">
                Exclusive deals on handpicked activity combos — available today only. Grab them before they're gone.
              </p>
            </div>

            {/* Countdown */}
            <div className="flex flex-col items-start md:items-end gap-2">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Clock className="h-3.5 w-3.5" />
                <span className="text-[10px] font-bold uppercase tracking-widest">Expires in</span>
              </div>
              <CountdownDisplay />
            </div>
          </div>
        </motion.div>

        {/* Offer cards */}
        <div className={cn(
          "grid gap-6",
          offers.length === 1 ? "grid-cols-1 max-w-xl" : "grid-cols-1 lg:grid-cols-2",
        )}>
          {offers.map((offer) => (
            <DailyOfferCard key={offer.id} offer={offer} />
          ))}
        </div>
      </div>
    </section>
  );
}
