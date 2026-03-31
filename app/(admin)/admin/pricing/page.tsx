"use client";

import * as React from "react";
import { Edit2, Save, RotateCcw, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { useActivities } from "@/lib/hooks/use-activities";
import { usePricing, useUpdatePricing } from "@/lib/hooks/use-pricing";

function EditableCell({ 
  value, 
  onSave, 
  isUnsaved 
}: { 
  value: number; 
  onSave: (val: number) => void;
  isUnsaved: boolean;
}) {
  const [isEditing, setIsEditing] = React.useState(false);
  const [currentValue, setCurrentValue] = React.useState(value.toString());

  React.useEffect(() => {
    setCurrentValue(value.toString());
  }, [value]);

  const handleSave = () => {
    setIsEditing(false);
    const num = parseFloat(currentValue);
    if (!isNaN(num) && num !== value) {
      onSave(num);
    } else {
      setCurrentValue(value.toString());
    }
  };

  if (isEditing) {
    return (
      <Input
        type="number"
        value={currentValue}
        onChange={(e) => setCurrentValue(e.target.value)}
        onBlur={handleSave}
        onKeyDown={(e) => e.key === 'Enter' && handleSave()}
        className="w-24 h-8 bg-background border-primary focus-visible:ring-1 focus-visible:ring-primary font-mono text-right"
        autoFocus
      />
    );
  }

  return (
    <div 
      onClick={() => setIsEditing(true)}
      className={cn(
        "cursor-pointer group flex items-center justify-end gap-2 px-2 py-1 rounded border border-transparent hover:border-border/20 hover:bg-background-elevated transition-colors",
        isUnsaved && "border-warning/50 text-warning"
      )}
    >
      <Edit2 className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground" />
      <span className="font-mono">₹{value}</span>
    </div>
  );
}

export default function PricingPage() {
  const { data: activitiesData, isLoading: loadingActivities } = useActivities();
  const activities = (activitiesData as any) || [];

  const [selectedActivityId, setSelectedActivityId] = React.useState<string>("");

  // Set initial activity
  React.useEffect(() => {
    if (activities.length > 0 && !selectedActivityId) {
      setSelectedActivityId(activities[0].id);
    }
  }, [activities, selectedActivityId]);

  const { data: pricingData, isLoading: loadingPricing } = usePricing(selectedActivityId);
  const updatePricing = useUpdatePricing();

  const pricingItems = (pricingData as any) || [];

  // Track edits locally
  const [edits, setEdits] = React.useState<Record<string, number>>({});

  // Reset edits when activity changes or data reloads
  React.useEffect(() => {
    setEdits({});
  }, [selectedActivityId, pricingData]);

  const hasUnsavedChanges = Object.keys(edits).length > 0;

  const handleUpdate = (id: string, value: number) => {
    setEdits(prev => ({ ...prev, [id]: value }));
  };

  const handleSaveAll = () => {
    const updates = Object.entries(edits).map(([id, pricePerPerson]) => ({
      id,
      pricePerPerson,
    }));
    updatePricing.mutate(updates, {
      onSuccess: () => setEdits({}),
    });
  };

  const handleDiscard = () => {
    setEdits({});
    toast.info("Changes discarded");
  };

  const getDisplayPrice = (item: any) => {
    if (edits[item.id] !== undefined) return edits[item.id];
    return Number(item.pricePerPerson);
  };

  if (loadingActivities) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-[1200px] w-full mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="font-display text-3xl font-black uppercase tracking-tight text-foreground">Pricing Engine</h1>
          <p className="font-body text-muted-foreground">Manage dynamic pricing across all activities. Click any price to edit.</p>
        </div>
        <div className="flex gap-3 items-center">
          <Select value={selectedActivityId} onValueChange={setSelectedActivityId}>
            <SelectTrigger className="w-[200px] h-10 bg-background-elevated border-border/20">
              <SelectValue placeholder="Select Activity" />
            </SelectTrigger>
            <SelectContent className="bg-background-secondary border-border/20 text-foreground">
              {activities.map((a: any) => (
                <SelectItem key={a.id} value={a.id}>{a.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          {hasUnsavedChanges && (
            <Button variant="outline" onClick={handleDiscard} className="border-border/20">
              <RotateCcw className="w-4 h-4 mr-2" />
              Discard
            </Button>
          )}
          <Button 
            variant="cta" 
            onClick={handleSaveAll} 
            disabled={!hasUnsavedChanges || updatePricing.isPending}
            className={cn(hasUnsavedChanges && "animate-pulse-glow")}
          >
            <Save className="w-4 h-4 mr-2" />
            {updatePricing.isPending ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </div>

      <div className="border border-border/10 rounded-xl overflow-hidden bg-background-secondary relative">
        {loadingPricing && (
          <div className="absolute inset-0 bg-background/50 backdrop-blur-sm z-10 flex items-center justify-center">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        )}
        <Table>
          <TableHeader className="bg-background-elevated">
            <TableRow className="border-border/10 hover:bg-transparent">
              <TableHead className="font-body uppercase text-xs tracking-widest text-muted-foreground py-4">Timing</TableHead>
              <TableHead className="font-body uppercase text-xs tracking-widest text-muted-foreground py-4 text-center">Day Type</TableHead>
              <TableHead className="font-body uppercase text-xs tracking-widest text-muted-foreground py-4 text-center">Hours</TableHead>
              <TableHead className="text-right font-body uppercase text-xs tracking-widest text-muted-foreground py-4">Price / Person</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {pricingItems.length > 0 ? (
              pricingItems.map((item: any) => {
                const originalPrice = Number(item.pricePerPerson);
                const displayPrice = getDisplayPrice(item);
                return (
                  <TableRow key={item.id} className="border-border/10 hover:bg-background-elevated transition-colors">
                    <TableCell className="font-display uppercase font-bold text-foreground py-4">
                      {item.label}
                    </TableCell>
                    <TableCell className="text-center py-4">
                      <span className={cn(
                        "font-body text-xs uppercase tracking-widest px-3 py-1 rounded-full",
                        item.dayType === "peak" && "bg-primary/10 text-primary",
                        item.dayType === "weekend" && "bg-secondary/10 text-secondary",
                        item.dayType === "weekday" && "bg-background-elevated text-muted-foreground"
                      )}>
                        {item.dayType}
                      </span>
                    </TableCell>
                    <TableCell className="text-center py-4 font-mono text-muted-foreground text-sm">
                      {item.startTime} – {item.endTime}
                    </TableCell>
                    <TableCell className="text-right py-4">
                      <EditableCell 
                        value={displayPrice} 
                        onSave={(val) => handleUpdate(item.id, val)}
                        isUnsaved={edits[item.id] !== undefined && edits[item.id] !== originalPrice}
                      />
                    </TableCell>
                  </TableRow>
                );
              })
            ) : (
              <TableRow>
                <TableCell colSpan={4} className="h-24 text-center font-body text-muted-foreground">
                  {loadingPricing ? "Loading pricing..." : "No pricing configured for this activity."}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {hasUnsavedChanges && (
        <div className="bg-warning/10 border border-warning/20 p-4 rounded-lg flex items-center text-sm font-body text-warning">
          <div className="w-2 h-2 rounded-full bg-warning mr-3 animate-pulse" />
          You have unsaved pricing changes. Don't forget to save them before leaving this page.
        </div>
      )}
    </div>
  );
}
