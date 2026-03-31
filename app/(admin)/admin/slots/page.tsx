"use client";

import * as React from "react";
import { format, addDays, startOfWeek } from "date-fns";
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Loader2, Lock, Unlock } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useActivities } from "@/lib/hooks/use-activities";
import { useAdminSlots, useBlockSlot, useUnblockSlot } from "@/lib/hooks/use-admin-slots";
import { toast } from "sonner";

const HOURS = Array.from({ length: 11 }, (_, i) => i + 10); // 10 AM to 8 PM

export default function SlotCalendarPage() {
  const [currentWeek, setCurrentWeek] = React.useState(new Date());
  const [selectedActivityId, setSelectedActivityId] = React.useState<string>("");

  const startDate = startOfWeek(currentWeek, { weekStartsOn: 1 }); // Monday
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(startDate, i));
  const startDateStr = format(startDate, "yyyy-MM-dd");
  const endDateStr = format(weekDays[6], "yyyy-MM-dd");

  const { data: activitiesData } = useActivities();
  const activities = (activitiesData as any) || [];

  // Set initial activity if not set
  React.useEffect(() => {
    if (activities.length > 0 && !selectedActivityId) {
      setSelectedActivityId(activities[0].id);
    }
  }, [activities, selectedActivityId]);

  const { data, isLoading } = useAdminSlots(selectedActivityId, startDateStr, endDateStr);
  const blockMutation = useBlockSlot();
  const unblockMutation = useUnblockSlot();

  const nextWeek = () => setCurrentWeek(addDays(currentWeek, 7));
  const prevWeek = () => setCurrentWeek(addDays(currentWeek, -7));

  const handleToggleBlock = async (slotId: string, date: string, existingBlockId?: string) => {
    if (existingBlockId) {
      unblockMutation.mutate(existingBlockId);
    } else {
      blockMutation.mutate({ timeSlotId: slotId, blockedDate: date, reason: "Admin Manual Block" });
    }
  };

  // Helper to find data for a cell
  const getCellData = (slotId: string, dateStr: string) => {
    const bookings = data?.bookings?.filter((b: any) => b.timeSlotId === slotId && b.bookingDate === dateStr) || [];
    const bookedPlayers = bookings.reduce((acc: number, b: any) => acc + b.bookedPlayers, 0);
    const block = data?.blocks?.find((b: any) => b.timeSlotId === slotId && b.blockedDate === dateStr);
    return { bookedPlayers, isBlocked: !!block, blockId: block?.id };
  };

  return (
    <div className="space-y-6 max-w-[1600px] w-full mx-auto flex flex-col h-[calc(100vh-120px)]">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shrink-0">
        <div>
          <h1 className="font-display text-3xl font-black uppercase tracking-tight text-foreground">Slot Grid</h1>
          <p className="font-body text-muted-foreground">Weekly visual overview of track occupancy and blocking.</p>
        </div>
        
        <div className="flex items-center gap-4">
          <Select value={selectedActivityId} onValueChange={setSelectedActivityId}>
            <SelectTrigger className="w-[180px] h-10 bg-background-elevated border-border/20">
              <SelectValue placeholder="Select Activity" />
            </SelectTrigger>
            <SelectContent className="bg-background-secondary border-border/20 text-foreground">
              {activities.map((a: any) => (
                <SelectItem key={a.id} value={a.id}>{a.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <div className="flex items-center bg-background-secondary rounded-lg border border-border/10 p-1">
            <Button variant="ghost" size="icon" onClick={prevWeek} className="h-8 w-8 text-muted-foreground hover:text-foreground">
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <span className="font-display uppercase tracking-widest text-xs px-4 text-foreground flex items-center">
              <CalendarIcon className="w-4 h-4 mr-2 text-primary" />
              {format(startDate, "MMM d")} - {format(addDays(startDate, 6), "MMM d, yyyy")}
            </span>
            <Button variant="ghost" size="icon" onClick={nextWeek} className="h-8 w-8 text-muted-foreground hover:text-foreground">
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      <div className="flex gap-4 shrink-0">
        <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-sm bg-border/20" /> <span className="text-xs font-body text-muted-foreground uppercase tracking-wider">Available</span></div>
        <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-sm bg-destructive/40" /> <span className="text-xs font-body text-muted-foreground uppercase tracking-wider">Occupied</span></div>
        <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-sm bg-black border border-primary/50" /> <span className="text-xs font-body text-muted-foreground uppercase tracking-wider">Blocked</span></div>
      </div>

      <div className="flex-1 border border-border/10 rounded-xl overflow-hidden bg-background-secondary flex flex-col relative">
        {isLoading && (
          <div className="absolute inset-0 bg-background/50 backdrop-blur-sm z-10 flex items-center justify-center">
            <Loader2 className="w-10 h-10 animate-spin text-primary" />
          </div>
        )}
        
        <div className="grid grid-cols-[80px_1fr_1fr_1fr_1fr_1fr_1fr_1fr] border-b border-border/10 bg-background-elevated shrink-0">
          <div className="p-3 border-r border-border/10 flex items-center justify-center font-display text-xs text-muted-foreground uppercase tracking-widest">Time</div>
          {weekDays.map((date, i) => (
            <div key={i} className="p-3 border-r border-border/10 last:border-0 flex flex-col items-center justify-center">
              <span className="font-display uppercase tracking-widest text-xs text-muted-foreground">{format(date, "EEE")}</span>
              <span className="font-stat font-bold text-lg text-foreground">{format(date, "d")}</span>
            </div>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto">
          {data?.slots?.map((slot: any) => (
            <div key={slot.id} className="grid grid-cols-[80px_1fr_1fr_1fr_1fr_1fr_1fr_1fr] border-b border-border/10 last:border-0 group">
              <div className="p-3 border-r border-border/10 bg-background-elevated/50 flex items-center justify-center font-mono text-xs text-muted-foreground">
                {slot.startTime}
              </div>
              
              {weekDays.map((date, dayIdx) => {
                const dateStr = format(date, "yyyy-MM-dd");
                const { bookedPlayers, isBlocked, blockId } = getCellData(slot.id, dateStr);
                const fillPercent = Math.min(100, (bookedPlayers / slot.maxCapacity) * 100);

                return (
                  <div key={dayIdx} className="p-1 border-r border-border/10 last:border-0 relative group/cell">
                    <div 
                      onClick={() => handleToggleBlock(slot.id, dateStr, blockId)}
                      className={cn(
                        "w-full h-full min-h-[48px] rounded-md transition-all cursor-pointer flex items-center justify-center relative overflow-hidden",
                        isBlocked ? "bg-black border border-primary/30" : "bg-border/5 hover:bg-border/20"
                      )}
                    >
                      {!isBlocked && bookedPlayers > 0 && (
                        <div 
                           className="absolute bottom-0 left-0 right-0 bg-primary/20" 
                           style={{ height: `${fillPercent}%` }}
                        />
                      )}
                      
                      <div className="z-10 flex flex-col items-center">
                        {isBlocked ? (
                           <Lock className="w-3 h-3 text-primary" />
                        ) : bookedPlayers > 0 ? (
                           <span className="font-mono text-[10px] font-bold text-foreground">{bookedPlayers}</span>
                        ) : null}
                      </div>

                      <div className="opacity-0 group-hover/cell:opacity-100 absolute inset-0 flex flex-col items-center justify-center bg-background/90 backdrop-blur-sm rounded-md transition-opacity z-20">
                        {isBlocked ? (
                           <Unlock className="w-4 h-4 text-primary mb-1" />
                        ) : (
                           <Lock className="w-4 h-4 text-muted-foreground mb-1" />
                        )}
                        <span className="font-mono text-[10px] uppercase font-bold text-foreground">
                          {isBlocked ? "Unblock" : "Block Slot"}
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
