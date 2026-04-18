"use client";

import * as React from "react";
import { format } from "date-fns";
import { Calendar as CalendarIcon, Minus, Plus, ShoppingCart, CheckCircle2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ActivityProps } from "@/components/activity/activity-card";

import { useActivityPricing } from "@/lib/hooks/use-pricing";
import { useCartStore } from "@/lib/store/useCartStore";

export function BookingWidget({ activity }: { activity: ActivityProps }) {
  const router = useRouter();
  const [date, setDate] = React.useState<Date | undefined>(new Date());
  const [selectedOptionId, setSelectedOptionId] = React.useState<string | null>(null);
  const [players, setPlayers] = React.useState(1);
  const [justAdded, setJustAdded] = React.useState(false);
  const cart = useCartStore();

  const { data: pricingData, isLoading: isLoadingPricing } = useActivityPricing(activity.slug);
  const pricingOptions = (pricingData as any) || [];

  const selectedOption = pricingOptions.find((p: any) => p.id === selectedOptionId);

  // Default to first option
  React.useEffect(() => {
    if (pricingOptions.length > 0 && !selectedOptionId) {
      setSelectedOptionId(pricingOptions[0].id);
    }
  }, [pricingOptions, selectedOptionId]);

  const isPerPerson = selectedOption?.pricingType === "per_person";
  const unitPrice = selectedOption ? Number(selectedOption.price) : 0;
  const total = isPerPerson ? unitPrice * players : unitPrice;

  const handleAddToCart = () => {
    if (!date || !selectedOptionId || !selectedOption) return;
    
    cart.addItem({
      activityId: activity.id,
      activityName: activity.title,
      pricingOptionId: selectedOptionId,
      pricingLabel: selectedOption.label,
      pricingType: selectedOption.pricingType as any,
      unitPrice,
      players: isPerPerson ? players : 1,
      date,
    });

    setJustAdded(true);
    toast.success(`${activity.title} added to cart!`, {
      action: {
        label: "View Cart",
        onClick: () => router.push("/book"),
      },
    });
    setTimeout(() => setJustAdded(false), 2000);
  };

  const handleCheckout = () => {
    handleAddToCart();
    router.push("/checkout");
  };

  return (
    <div className="sticky top-28">
      <div className="bg-white border-t-[5px] border-t-secondary border-x border-secondary/10 border-b rounded-b-2xl p-7 shadow-xl flex flex-col gap-6">

        {/* Date Selection */}
        <div className="space-y-3">
          <label className="font-display text-base tracking-wider text-foreground font-bold">1. SELECT DATE</label>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant={"outline"}
                className={cn(
                  "w-full justify-start text-left font-body h-12 bg-background border-secondary/20 hover:bg-secondary/5 hover:border-secondary/40 content-center",
                  !date && "text-foreground-muted"
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4 text-secondary" />
                {date ? format(date, "PPP") : <span className="font-semibold text-secondary">Pick a date</span>}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0 bg-white border-border/60 shadow-lg" align="center">
              <Calendar
                mode="single"
                selected={date}
                onSelect={(newDate) => setDate(newDate)}
                disabled={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
                initialFocus
              />
            </PopoverContent>
          </Popover>
        </div>

        {/* Pricing Options */}
        <div className="space-y-3">
          <label className="font-display text-base tracking-wider text-foreground font-bold">2. SELECT PACKAGE</label>
          <div className="grid grid-cols-1 gap-2 p-1 rounded-md">
            {isLoadingPricing ? (
              <div className="py-4 flex justify-center">
                <div className="w-5 h-5 border-2 border-secondary border-t-transparent rounded-full animate-spin" />
              </div>
            ) : pricingOptions.length > 0 ? (
              pricingOptions.map((option: any) => (
                <button
                  key={option.id}
                  onClick={() => setSelectedOptionId(option.id)}
                  className={cn(
                    "py-3 px-4 text-sm font-display tracking-wider rounded-xl transition-all text-left flex justify-between items-center group shadow-sm",
                    option.id === selectedOptionId 
                      ? "bg-secondary text-white border border-secondary scale-[1.02] shadow-lg shadow-secondary/20" 
                      : "bg-white text-foreground border border-secondary/10 hover:border-secondary/40 hover:bg-secondary/5"
                  )}
                >
                  <span className="font-semibold text-[15px]">{option.label}</span>
                  <span className={cn(
                    "font-stat font-bold text-lg", 
                    option.id === selectedOptionId ? "text-white" : "text-secondary"
                  )}>
                    ₹{option.price}
                  </span>
                </button>
              ))
            ) : (
              <p className="text-sm font-body text-muted-foreground text-center py-2">No packages available.</p>
            )}
          </div>
        </div>

        {/* Players Stepper */}
        {isPerPerson && (
          <div className="space-y-3">
            <label className="font-display text-base tracking-wider text-foreground font-bold">3. NO. OF PLAYERS</label>
            <div className="flex items-center justify-between bg-background border border-border/60 rounded-xl p-1 h-13 shadow-sm">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setPlayers(Math.max(1, players - 1))}
                disabled={players <= 1}
                className="text-foreground hover:bg-white hover:text-secondary rounded-lg h-9 w-9"
              >
                <Minus className="w-4 h-4" />
              </Button>
              <span className="font-stat text-2xl font-bold w-12 text-center text-secondary">{players}</span>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setPlayers(Math.min(20, players + 1))}
                className="text-foreground hover:bg-white hover:text-secondary rounded-lg h-9 w-9"
              >
                <Plus className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}

        {/* Summary & CTA */}
        <div className="pt-5 border-t border-border/60 mt-2">
          <div className="flex justify-between items-end mb-5">
            <span className="font-display text-xl text-foreground font-bold tracking-wider">TOTAL</span>
            <div className="text-right">
              {isPerPerson ? (
                <span className="block font-body text-xs font-semibold text-muted-foreground mb-0.5 uppercase tracking-wider">
                  {players} × ₹{unitPrice}
                </span>
              ) : (
                <span className="block font-body text-xs font-semibold text-muted-foreground mb-0.5 uppercase tracking-wider">
                  Fixed Package
                </span>
              )}
              
              <span className="font-stat text-5xl font-bold text-secondary leading-none">
                ₹{total}
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <Button
              size="xl"
              className="w-full bg-secondary hover:bg-secondary/90 text-white font-display tracking-wider text-lg h-14 rounded-xl shadow-md hover:shadow-[0_4px_14px_hsl(218_90%_50%_/_0.4)] transition-all"
              disabled={!date || !selectedOptionId || isLoadingPricing}
              onClick={handleCheckout}
            >
              BOOK NOW →
            </Button>

            <Button
              variant="outline"
              className="w-full h-11 rounded-xl font-display tracking-wider text-sm border-secondary/20 text-secondary hover:bg-secondary/5"
              disabled={!date || !selectedOptionId || isLoadingPricing}
              onClick={handleAddToCart}
            >
              {justAdded ? (
                <>
                  <CheckCircle2 className="w-5 h-5 mr-2" />
                  ADDED TO CART!
                </>
              ) : (
                <>
                  <ShoppingCart className="w-5 h-5 mr-2" />
                  ADD TO CART
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
