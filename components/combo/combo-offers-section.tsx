"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { format } from "date-fns";
import { Loader2, Minus, Plus, Sparkles, ArrowLeft, Tag, CheckCircle2, ShoppingCart } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useCombos } from "@/lib/hooks/use-activities";
import { useCartStore } from "@/lib/store/useCartStore";
import type { ComboDTO } from "@/lib/combo-server";

function ComboLineRow({ name, packageLabel }: { name: string; packageLabel: string }) {
  return (
    <li className="flex flex-col gap-0.5 border-b border-border/40 py-2.5 last:border-0 last:pb-0 first:pt-0">
      <span className="font-display text-[15px] font-bold uppercase tracking-wide text-secondary">{name}</span>
      <span className="pl-0.5 font-body text-xs font-medium leading-snug text-muted-foreground">{packageLabel}</span>
    </li>
  );
}

function ComboOfferCard({
  combo,
  orderDate,
  onBuy,
  onAddToCart,
}: {
  combo: ComboDTO;
  orderDate: Date;
  onBuy: (playerCount: number) => void;
  onAddToCart: (playerCount: number) => void;
}) {
  const [playerCount, setPlayerCount] = React.useState(1);
  const [justAdded, setJustAdded] = React.useState(false);
  const orig = Number(combo.originalPrice);
  const disc = Number(combo.discountedPrice);
  const savePct = combo.discountPercent;

  return (
    <article
      className={cn(
        "group relative flex min-h-[280px] flex-col overflow-hidden rounded-none border border-border/70 bg-card shadow-sm transition-all duration-300",
        "hover:-translate-y-0.5 hover:border-secondary/35 hover:shadow-lg"
      )}
    >
      <div className="h-1.5 w-full bg-gradient-to-r from-secondary via-secondary/80 to-primary/60" aria-hidden />

      <div className="flex flex-1 flex-col p-6 md:p-7">
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="font-display text-lg font-black uppercase tracking-tight text-foreground md:text-xl">{combo.name}</h3>
            {combo.description ? (
              <p className="mt-1.5 max-w-md font-body text-xs leading-relaxed text-muted-foreground">{combo.description}</p>
            ) : null}
          </div>
          {savePct > 0 && orig > disc && (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-none border border-secondary/25 bg-secondary/10 px-2.5 py-1 font-display text-[10px] font-bold uppercase tracking-wider text-secondary">
              <Tag className="h-3 w-3" />
              Save {savePct}%
            </span>
          )}
        </div>

        <ul className="mb-6 flex-1 rounded-none border border-border/60 bg-muted/20 px-3 py-1">
          {combo.lines.map((line) => (
            <ComboLineRow key={`${line.activity.id}-${line.packageLabel}`} name={line.activity.name} packageLabel={line.packageLabel} />
          ))}
        </ul>

        <div className="mt-auto space-y-5 border-t border-border/50 pt-5">
          <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
            <div>
              <p className="mb-0.5 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Your price</p>
              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0">
                {orig > disc && <span className="font-stat text-base text-muted-foreground line-through">₹{orig}</span>}
                <span className="font-stat text-3xl font-black tracking-tight text-secondary md:text-4xl">₹{disc}</span>
                <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">/ person</span>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 rounded-none border border-border bg-background px-2 py-2">
            <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Guests</span>
            <div className="flex items-center gap-0.5">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-9 w-9 rounded-none text-foreground hover:bg-muted"
                onClick={() => setPlayerCount(Math.max(1, playerCount - 1))}
              >
                <Minus className="h-4 w-4" />
              </Button>
              <span className="min-w-[2.25rem] text-center font-stat text-xl font-bold text-secondary">{playerCount}</span>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-9 w-9 rounded-none text-foreground hover:bg-muted"
                onClick={() => setPlayerCount(Math.min(20, playerCount + 1))}
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2">
            <Button type="button" size="lg" className="h-12 w-full rounded-none font-display text-sm font-bold tracking-wider" onClick={() => onBuy(playerCount)}>
              Buy now — ₹{disc}/-
            </Button>
            <Button
              type="button"
              variant="outline"
              size="lg"
              className="h-12 w-full rounded-none font-display text-sm font-bold tracking-wider"
              onClick={() => {
                onAddToCart(playerCount);
                setJustAdded(true);
                setTimeout(() => setJustAdded(false), 2000);
              }}
            >
              {justAdded ? (
                <>
                  <CheckCircle2 className="mr-2 h-4 w-4" />
                  Added!
                </>
              ) : (
                <>
                  <ShoppingCart className="mr-2 h-4 w-4" />
                  Add to Cart
                </>
              )}
            </Button>
          </div>

          <p className="text-center text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
            Visit date · {format(orderDate, "EEE, MMM d")}
          </p>
        </div>
      </div>
    </article>
  );
}

export function ComboOffersSection({
  filterActivitySlug,
  className,
  /** Panel = bordered inset (e.g. activity detail). Plain = no outer shell (dedicated page supplies layout). */
  surface = "panel",
  /** When false, hides the marketing header (title + date row). */
  showIntro = true,
}: {
  filterActivitySlug?: string | null;
  className?: string;
  surface?: "panel" | "plain";
  showIntro?: boolean;
}) {
  const router = useRouter();
  const cart = useCartStore();
  const { data: combosRaw, isLoading } = useCombos();

  const [orderDate, setOrderDate] = React.useState(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  });
  const filtered = React.useMemo(() => {
    const list = (combosRaw as ComboDTO[] | undefined) ?? [];
    if (!filterActivitySlug) return list;
    return list.filter((c) => c.lines.some((l) => l.activity.slug === filterActivitySlug));
  }, [combosRaw, filterActivitySlug]);

  const handleBuy = (combo: ComboDTO, playerCount: number) => {
    if (orderDate < new Date(new Date().setHours(0, 0, 0, 0))) {
      toast.error("Pick today or a future date.");
      return;
    }
    cart.addComboItem({
      comboId: combo.id,
      comboName: combo.name,
      playerCount,
      date: orderDate,
      unitPrice: Number(combo.discountedPrice),
      lines: combo.lines.map((l) => ({
        activityName: l.activity.name,
        packageLabel: l.packageLabel,
        activityType: l.activity.type,
      })),
    });
    toast.success("Combo added — complete checkout.");
    router.push("/checkout");
  };

  const handleAddToCart = (combo: ComboDTO, playerCount: number) => {
    if (orderDate < new Date(new Date().setHours(0, 0, 0, 0))) {
      toast.error("Pick today or a future date.");
      return;
    }
    cart.addComboItem({
      comboId: combo.id,
      comboName: combo.name,
      playerCount,
      date: orderDate,
      unitPrice: Number(combo.discountedPrice),
      lines: combo.lines.map((l) => ({
        activityName: l.activity.name,
        packageLabel: l.packageLabel,
        activityType: l.activity.type,
      })),
    });
    toast.success(`${combo.name} added to cart!`);
  };

  if (isLoading) {
    return (
      <div className={cn("flex justify-center py-20", className)}>
        <Loader2 className="h-10 w-10 animate-spin text-secondary" />
      </div>
    );
  }

  if (filtered.length === 0) {
    return (
      <div className={cn("rounded-none border border-dashed border-border bg-muted/20 px-6 py-16 text-center", className)}>
        <p className="font-body text-sm text-muted-foreground">
          {filterActivitySlug ? "No bundles include this activity right now." : "No combo offers are available at the moment."}
        </p>
        {filterActivitySlug ? (
          <Button asChild variant="link" className="mt-2 font-display text-sm font-bold text-secondary">
            <Link href="/activities/combos">View all combo offers</Link>
          </Button>
        ) : null}
      </div>
    );
  }

  const shell =
    surface === "panel"
      ? "rounded-none border border-border/60 bg-background-secondary/40 p-6 md:p-10"
      : "rounded-none border-0 bg-transparent p-0";

  return (
    <section className={cn(shell, className)}>
      {showIntro && (
        <div className="mb-10 flex flex-col gap-6 border-b border-border/60 pb-8 md:flex-row md:items-end md:justify-between">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 text-secondary">
              <Sparkles className="h-4 w-4 shrink-0" />
              <span className="font-display text-[11px] font-bold uppercase tracking-[0.2em]">Bundle deals</span>
            </div>
            <div>
              <h2 className="font-display text-3xl font-black uppercase tracking-tight text-foreground md:text-4xl">
                Adventure <span className="text-secondary">combos</span>
              </h2>
              <p className="mt-2 max-w-xl font-body text-sm leading-relaxed text-muted-foreground">
                All-Out Action Starts Here. Experience High Octane Combos.
              </p>
            </div>
          </div>
          <div className="flex w-full flex-col gap-1.5 sm:max-w-[240px] sm:items-end">
            <label htmlFor="combo-visit-date" className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
              Visit date
            </label>
            <input
              id="combo-visit-date"
              type="date"
              className="h-11 w-full rounded-none border border-input bg-card px-3 font-mono text-sm text-foreground shadow-sm transition-colors focus-visible:border-ring focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring sm:w-auto"
              value={format(orderDate, "yyyy-MM-dd")}
              min={format(new Date(), "yyyy-MM-dd")}
              onChange={(e) => {
                const v = e.target.value;
                if (!v) return;
                setOrderDate(new Date(`${v}T12:00:00`));
              }}
            />
          </div>
        </div>
      )}

      {!showIntro && (
        <div className="mb-8 flex flex-col gap-4 border-b border-border/60 pb-8 sm:flex-row sm:items-end sm:justify-between">
          <p className="max-w-lg font-body text-sm leading-relaxed text-muted-foreground">
            Bundles that include this activity.{" "}
            <Link href="/activities/combos" className="font-semibold text-secondary underline-offset-4 hover:underline">
              View all combo offers
            </Link>
            .
          </p>
          <div className="flex w-full flex-col gap-1.5 sm:w-auto sm:items-end">
            <label htmlFor="combo-visit-date-embed" className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
              Visit date
            </label>
            <input
              id="combo-visit-date-embed"
              type="date"
              className="h-10 w-full rounded-none border border-input bg-card px-3 font-mono text-sm sm:w-44"
              value={format(orderDate, "yyyy-MM-dd")}
              min={format(new Date(), "yyyy-MM-dd")}
              onChange={(e) => {
                const v = e.target.value;
                if (!v) return;
                setOrderDate(new Date(`${v}T12:00:00`));
              }}
            />
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        {filtered.map((combo) => (
          <ComboOfferCard
            key={combo.id}
            combo={combo}
            orderDate={orderDate}
            onBuy={(players) => handleBuy(combo, players)}
            onAddToCart={(players) => handleAddToCart(combo, players)}
          />
        ))}
      </div>
    </section>
  );
}
