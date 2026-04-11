"use client";

import * as React from "react";
import { format } from "date-fns";
import { Calendar as CalendarIcon, Minus, Plus } from "lucide-react";
import { useRouter } from "next/navigation";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ActivityProps } from "@/components/activity/activity-card";

import { useActivityPricing } from "@/lib/hooks/use-pricing";
import { useBookingStore } from "@/lib/store/useBookingStore";

export function BookingWidget({ activity }: { activity: ActivityProps }) {
  const router = useRouter();
  const [date, setDate] = React.useState<Date | undefined>(new Date());
  const [selectedOptionId, setSelectedOptionId] = React.useState<string | null>(null);
  const [players, setPlayers] = React.useState(1);
  const setActivityDetails = useBookingStore((state) => state.setActivityDetails);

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

  const handleBook = () => {
    if (!date || !selectedOptionId || !selectedOption) return;
    
    // Construct search params
    const params = new URLSearchParams({
      activityId: activity.id,
      date: format(date, "yyyy-MM-dd"),
      packageId: selectedOptionId,
      players: players.toString()
    });

    router.push(`/book?${params.toString()}`);
  };

  return (
    <div className="sticky top-24">
      <div className="bg-background-secondary border-t-[3px] border-t-primary border-x border-border/10 border-b rounded-t-none rounded-b-lg p-6 shadow-2xl flex flex-col gap-6">

        {/* Date Selection */}
        <div className="space-y-3">
          <label className="font-display text-sm uppercase tracking-widest text-foreground font-bold">1. Select Date</label>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant={"outline"}
                className={cn(
                  "w-full justify-start text-left font-body h-12 bg-background-elevated border-border/20 content-center",
                  !date && "text-muted-foreground"
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4 text-primary" />
                {date ? format(date, "PPP") : <span>Pick a date</span>}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0 bg-background-secondary border-border/20" align="center">
              <Calendar
                mode="single"
                selected={date}
                onSelect={(newDate) => setDate(newDate)}
                disabled={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
                initialFocus
                classNames={{
                  day_selected: "bg-primary text-primary-foreground hover:bg-primary focus:bg-primary",
                  day_today: "border border-primary text-primary",
                  day_outside: "text-muted-foreground opacity-30",
                  nav_button: "text-foreground hover:text-primary",
                  caption: "font-display uppercase",
                }}
              />
            </PopoverContent>
          </Popover>
        </div>

        {/* Pricing Options */}
        <div className="space-y-3">
          <label className="font-display text-sm uppercase tracking-widest text-foreground font-bold">2. Select Package</label>
          <div className="grid grid-cols-1 gap-2 border border-border/10 p-1 rounded-md bg-background-elevated">
            {isLoadingPricing ? (
              <div className="py-4 flex justify-center">
                <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
              </div>
            ) : pricingOptions.length > 0 ? (
              pricingOptions.map((option: any) => (
                <button
                  key={option.id}
                  onClick={() => setSelectedOptionId(option.id)}
                  className={cn(
                    "py-3 px-4 text-sm font-display uppercase tracking-widest rounded transition-all text-left flex justify-between items-center group",
                    option.id === selectedOptionId 
                      ? "bg-primary/20 text-primary border border-primary/50" 
                      : "bg-transparent text-muted-foreground hover:bg-background border border-transparent hover:text-foreground"
                  )}
                >
                  <span>{option.label}</span>
                  <span className={cn(
                    "font-mono font-bold", 
                    option.id === selectedOptionId ? "text-primary" : "text-foreground group-hover:text-primary"
                  )}>
                    ₹{option.price}
                  </span>
                </button>
              ))
            ) : (
              <p className="text-xs text-muted-foreground text-center py-2">No packages available.</p>
            )}
          </div>
        </div>

        {/* Players Stepper (Only show if per_person pricing) */}
        {isPerPerson && (
          <div className="space-y-3">
            <label className="font-display text-sm uppercase tracking-widest text-foreground font-bold">3. Number of Players</label>
            <div className="flex items-center justify-between bg-background-elevated border border-border/20 rounded-md p-1 h-12">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setPlayers(Math.max(1, players - 1))}
                disabled={players <= 1}
                className="text-foreground hover:text-primary rounded"
              >
                <Minus className="w-4 h-4" />
              </Button>
              <span className="font-stat text-2xl font-bold w-12 text-center">{players}</span>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setPlayers(Math.min(20, players + 1))}
                className="text-foreground hover:text-primary rounded"
              >
                <Plus className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}

        {/* Summary & CTA */}
        <div className="pt-4 border-t border-border/10">
          <div className="flex justify-between items-end mb-4">
            <span className="font-body text-sm text-muted-foreground uppercase tracking-wider">Total</span>
            <div className="text-right">
              {isPerPerson ? (
                <span className="block font-mono text-sm text-muted-foreground mb-1">
                  {players} × ₹{unitPrice}
                </span>
              ) : (
                <span className="block font-mono text-sm text-muted-foreground mb-1">
                  Fixed Package
                </span>
              )}
              
              <span className="font-stat text-4xl font-bold text-foreground">
                ₹{total}
              </span>
            </div>
          </div>
          <Button
            variant="glow"
            size="xl"
            className="w-full"
            disabled={!date || !selectedOptionId || isLoadingPricing}
            onClick={handleBook}
          >
            CONTINUE TO BOOK &rarr;
          </Button>
        </div>
      </div>
    </div>
  );
}
