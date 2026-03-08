"use client";

import * as React from "react";
import { Edit2, Save, RotateCcw } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";

const INITIAL_PRICING = [
  { id: "p1", activity: "Pro Go-Karting", morning: 499, evening: 699, weekend: 899 },
  { id: "p2", activity: "Neon Bowling", morning: 399, evening: 499, weekend: 599 },
  { id: "p3", activity: "Tactical Paintball", morning: 599, evening: 799, weekend: 999 },
  { id: "p4", activity: "Kids Karting", morning: 299, evening: 399, weekend: 499 },
];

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

  const handleSave = () => {
    setIsEditing(false);
    const num = parseInt(currentValue);
    if (!isNaN(num) && num !== value) {
      onSave(num);
    } else {
      setCurrentValue(value.toString()); // reset if invalid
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
  const [pricing, setPricing] = React.useState(INITIAL_PRICING);
  const [originalPricing, setOriginalPricing] = React.useState(INITIAL_PRICING);
  const [isSaving, setIsSaving] = React.useState(false);

  const hasUnsavedChanges = JSON.stringify(pricing) !== JSON.stringify(originalPricing);

  const handleUpdate = (id: string, field: keyof typeof INITIAL_PRICING[0], value: number) => {
    setPricing(prev => prev.map(p => p.id === id ? { ...p, [field]: value } : p));
  };

  const handleSaveAll = async () => {
    setIsSaving(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 800));
    setOriginalPricing(pricing);
    setIsSaving(false);
    toast.success("Pricing updated successfully");
  };

  const handleDiscard = () => {
    setPricing(originalPricing);
    toast.info("Changes discarded");
  };

  return (
    <div className="space-y-6 max-w-[1200px] w-full mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="font-display text-3xl font-black uppercase tracking-tight text-foreground">Pricing Engine</h1>
          <p className="font-body text-muted-foreground">Manage dynamic pricing across all activities. Click any price to edit.</p>
        </div>
        <div className="flex gap-3">
          {hasUnsavedChanges && (
            <Button variant="outline" onClick={handleDiscard} className="border-border/20">
              <RotateCcw className="w-4 h-4 mr-2" />
              Discard
            </Button>
          )}
          <Button 
            variant="cta" 
            onClick={handleSaveAll} 
            disabled={!hasUnsavedChanges || isSaving}
            className={cn(hasUnsavedChanges && "animate-pulse-glow")}
          >
            <Save className="w-4 h-4 mr-2" />
            {isSaving ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </div>

      <div className="border border-border/10 rounded-xl overflow-hidden bg-background-secondary">
        <Table>
          <TableHeader className="bg-background-elevated">
            <TableRow className="border-border/10 hover:bg-transparent">
              <TableHead className="font-body uppercase text-xs tracking-widest text-muted-foreground py-4">Activity</TableHead>
              <TableHead className="text-right font-body uppercase text-xs tracking-widest text-muted-foreground py-4">Morning (Weekday)</TableHead>
              <TableHead className="text-right font-body uppercase text-xs tracking-widest text-muted-foreground py-4">Evening (Weekday)</TableHead>
              <TableHead className="text-right font-body uppercase text-xs tracking-widest text-muted-foreground py-4">Weekend & Holiday</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {pricing.map((item) => {
              const original = originalPricing.find(p => p.id === item.id);
              return (
                <TableRow key={item.id} className="border-border/10 hover:bg-background-elevated transition-colors">
                  <TableCell className="font-display uppercase font-bold text-foreground py-4">
                    {item.activity}
                  </TableCell>
                  <TableCell className="text-right py-4">
                    <EditableCell 
                      value={item.morning} 
                      onSave={(val) => handleUpdate(item.id, 'morning', val)}
                      isUnsaved={item.morning !== original?.morning}
                    />
                  </TableCell>
                  <TableCell className="text-right py-4">
                    <EditableCell 
                      value={item.evening} 
                      onSave={(val) => handleUpdate(item.id, 'evening', val)}
                      isUnsaved={item.evening !== original?.evening}
                    />
                  </TableCell>
                  <TableCell className="text-right py-4">
                    <EditableCell 
                      value={item.weekend} 
                      onSave={(val) => handleUpdate(item.id, 'weekend', val)}
                      isUnsaved={item.weekend !== original?.weekend}
                    />
                  </TableCell>
                </TableRow>
              );
            })}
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
