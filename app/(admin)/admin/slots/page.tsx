"use client";

import * as React from "react";
import { format, addDays, startOfWeek } from "date-fns";
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";

const HOURS = Array.from({ length: 11 }, (_, i) => i + 10); // 10 AM to 8 PM

// Generate some dummy data for slots
const generateSlots = () => {
  const slots: Record<string, number> = {};
  for (let d = 0; d < 7; d++) {
    for (let h of HOURS) {
      // 0 = empty, 1 = filling, 2 = full
      const rand = Math.random();
      const status = rand > 0.8 ? 2 : rand > 0.4 ? 1 : 0;
      slots[`${d}-${h}`] = status;
    }
  }
  return slots;
};

export default function SlotCalendarPage() {
  const [currentWeek, setCurrentWeek] = React.useState(new Date());
  const [activity, setActivity] = React.useState("go-karting");
  const [slots] = React.useState(generateSlots());

  const startDate = startOfWeek(currentWeek, { weekStartsOn: 1 }); // Monday
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(startDate, i));

  const nextWeek = () => setCurrentWeek(addDays(currentWeek, 7));
  const prevWeek = () => setCurrentWeek(addDays(currentWeek, -7));

  return (
    <div className="space-y-6 max-w-[1600px] w-full mx-auto flex flex-col h-[calc(100vh-120px)]">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shrink-0">
        <div>
          <h1 className="font-display text-3xl font-black uppercase tracking-tight text-foreground">Slot Grid</h1>
          <p className="font-body text-muted-foreground">Weekly visual overview of track occupancy.</p>
        </div>
        
        <div className="flex items-center gap-4">
          <Select value={activity} onValueChange={setActivity}>
            <SelectTrigger className="w-[180px] h-10 bg-background-elevated border-border/20">
              <SelectValue placeholder="Select Activity" />
            </SelectTrigger>
            <SelectContent className="bg-background-secondary border-border/20">
              <SelectItem value="go-karting">Pro Go-Karting</SelectItem>
              <SelectItem value="bowling">Neon Bowling</SelectItem>
              <SelectItem value="paintball">Tactical Paintball</SelectItem>
            </SelectContent>
          </Select>

          <div className="flex items-center bg-background-secondary rounded-lg border border-border/10 p-1">
            <Button variant="ghost" size="icon" onClick={prevWeek} className="h-8 w-8 text-muted-foreground hover:text-foreground">
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <span className="font-display uppercase tracking-widest text-sm px-4 text-foreground flex items-center">
              <CalendarIcon className="w-4 h-4 mr-2 text-primary" />
              {format(startDate, "MMM d")} - {format(addDays(startDate, 6), "MMM d, yyyy")}
            </span>
            <Button variant="ghost" size="icon" onClick={nextWeek} className="h-8 w-8 text-muted-foreground hover:text-foreground">
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="flex gap-4 shrink-0">
        <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-sm bg-border/20" /> <span className="text-xs font-body text-muted-foreground uppercase tracking-wider">Available</span></div>
        <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-sm bg-warning/40" /> <span className="text-xs font-body text-muted-foreground uppercase tracking-wider">Filling Fast</span></div>
        <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-sm bg-destructive/40" /> <span className="text-xs font-body text-muted-foreground uppercase tracking-wider">Fully Booked</span></div>
      </div>

      {/* Grid Container */}
      <div className="flex-1 border border-border/10 rounded-xl overflow-hidden bg-background-secondary flex flex-col">
        
        {/* Header Row (Days) */}
        <div className="grid grid-cols-[80px_1fr_1fr_1fr_1fr_1fr_1fr_1fr] border-b border-border/10 bg-background-elevated shrink-0">
          <div className="p-3 border-r border-border/10 flex items-center justify-center font-display text-xs text-muted-foreground uppercase tracking-widest">
            Time
          </div>
          {weekDays.map((date, i) => (
            <div key={i} className="p-3 border-r border-border/10 last:border-0 flex flex-col items-center justify-center">
              <span className="font-display uppercase tracking-widest text-xs text-muted-foreground">{format(date, "EEE")}</span>
              <span className="font-stat font-bold text-lg text-foreground">{format(date, "d")}</span>
            </div>
          ))}
        </div>

        {/* Body (Hours x Days) */}
        <div className="flex-1 overflow-y-auto">
          {HOURS.map((hour) => (
            <div key={hour} className="grid grid-cols-[80px_1fr_1fr_1fr_1fr_1fr_1fr_1fr] border-b border-border/10 last:border-0 group">
              {/* Time Label */}
              <div className="p-3 border-r border-border/10 bg-background-elevated/50 flex items-center justify-center font-mono text-xs text-muted-foreground">
                {hour > 12 ? `${hour - 12} PM` : hour === 12 ? '12 PM' : `${hour} AM`}
              </div>
              
              {/* Day Cells */}
              {Array.from({ length: 7 }).map((_, dayIdx) => {
                const status = slots[`${dayIdx}-${hour}`];
                return (
                  <div key={dayIdx} className="p-1 border-r border-border/10 last:border-0 relative group/cell">
                    <div 
                      className={cn(
                        "w-full h-full min-h-[48px] rounded-md transition-all cursor-pointer flex items-center justify-center",
                        status === 0 ? "bg-border/5 hover:bg-border/20" :
                        status === 1 ? "bg-warning/20 border border-warning/30 hover:bg-warning/30" :
                        "bg-destructive/20 border border-destructive/30 hover:bg-destructive/30"
                      )}
                    >
                      {/* Hover stats */}
                      <div className="opacity-0 group-hover/cell:opacity-100 absolute inset-0 flex items-center justify-center bg-background/80 backdrop-blur-sm rounded-md transition-opacity">
                        <span className="font-mono text-xs font-bold text-foreground">
                          {status === 0 ? "0 / 12" : status === 1 ? "8 / 12" : "12 / 12"}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
