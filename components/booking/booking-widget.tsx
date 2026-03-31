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

import { useAvailability } from "@/lib/hooks/use-availability";
import { useBookingStore } from "@/lib/store/useBookingStore";

export function BookingWidget({ activity }: { activity: ActivityProps }) {
  const router = useRouter();
  const [date, setDate] = React.useState<Date | undefined>(new Date());
  const [slot, setSlot] = React.useState<string | null>(null);
  const [players, setPlayers] = React.useState(1);
  const setActivityDetails = useBookingStore((state) => state.setActivityDetails);

  const { data: availability, isLoading: isLoadingSlots } = useAvailability(
    activity.id as string,
    date ? format(date, "yyyy-MM-dd") : ""
  );

  const basePrice = parseInt(activity.price.replace(/\D/g, ""));
  const total = basePrice * players;

  const timeSlots = (availability as any)?.slots || [];

  const handleBook = () => {
    if (!date || !slot) return;
    setActivityDetails(activity.id, date, slot, players);
    router.push("/book");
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
                  "w-full justify-start text-left font-body h-12 bg-background-elevated border-border/20",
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
                onSelect={(newDate) => {
                  setDate(newDate);
                  setSlot(null); // Reset slot when date changes
                }}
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

        {/* Time Slots */}
        <div className="space-y-3">
          <label className="font-display text-sm uppercase tracking-widest text-foreground font-bold">2. Select Time</label>
          <div className="grid grid-cols-3 gap-2">
            {isLoadingSlots ? (
              <div className="col-span-3 py-4 flex justify-center">
                <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
              </div>
            ) : timeSlots.length > 0 ? (
              timeSlots.map((s: any) => (
                <button
                  key={s.time}
                  onClick={() => s.isAvailable && setSlot(s.time)}
                  disabled={!s.isAvailable}
                  className={cn(
                    "py-2 px-1 text-xs font-mono rounded-md text-center transition-all",
                    !s.isAvailable ? "slot-full opacity-50 cursor-not-allowed" : s.time === slot ? "slot-selected" : "slot-available"
                  )}
                >
                  {s.time}
                </button>
              ))
            ) : (
              <p className="col-span-3 text-xs text-muted-foreground text-center py-2">No slots available for this date.</p>
            )}
          </div>
        </div>

        {/* Players Stepper */}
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

        {/* Summary & CTA */}
        <div className="pt-4 border-t border-border/10">
          <div className="flex justify-between items-end mb-4">
            <span className="font-body text-sm text-muted-foreground uppercase tracking-wider">Total</span>
            <div className="text-right">
              <span className="block font-mono text-sm text-muted-foreground mb-1">
                {players} × ₹{basePrice}
              </span>
              <span className="font-stat text-4xl font-bold text-foreground">
                ₹{total}
              </span>
            </div>
          </div>
          <Button
            variant="glow"
            size="xl"
            className="w-full"
            disabled={!date || !slot || isLoadingSlots}
            onClick={handleBook}
          >
            BOOK YOUR SLOT &rarr;
          </Button>
        </div>
      </div>
    </div>
  );
}
