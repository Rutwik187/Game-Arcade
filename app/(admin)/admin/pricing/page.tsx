"use client";

import * as React from "react";
import { Trash2, Plus, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { useActivities, useUpdateActivity } from "@/lib/hooks/use-activities";
import {
  usePricing,
  useCreatePricingOption,
  useUpdatePricingOption,
  useDeletePricingOption
} from "@/lib/hooks/use-pricing";

export default function PricingPage() {
  const { data: activitiesData, isLoading: loadingActivities } = useActivities({ all: true });
  const activities = (activitiesData as any) || [];
  const updateActivity = useUpdateActivity();

  const [selectedActivityId, setSelectedActivityId] = React.useState<string>("");

  React.useEffect(() => {
    if (activities.length > 0 && !selectedActivityId) {
      setSelectedActivityId(activities[0].id);
    }
  }, [activities, selectedActivityId]);

  const selectedActivity = activities.find((a: any) => a.id === selectedActivityId);

  const { data: pricingData, isLoading: loadingPricing } = usePricing(selectedActivityId);
  const createPricing = useCreatePricingOption();
  const updatePricing = useUpdatePricingOption();
  const deletePricing = useDeletePricingOption();

  const pricingOptions = (pricingData as any) || [];

  // State for new row
  const [isAdding, setIsAdding] = React.useState(false);
  const [newRow, setNewRow] = React.useState({
    label: "",
    pricingType: "per_person",
    price: "",
    quantity: "",
    durationMinutes: "",
  });

  const getAvailablePricingTypes = (type: string) => {
    switch (type) {
      case "bowling": return ["per_person"];
      case "paintball": return ["per_package"];
      case "go_karting": return ["per_laps", "per_minutes"];
      case "vr_multiplayer": return ["per_minutes"];
      default: return ["per_person"];
    }
  };

  React.useEffect(() => {
    setIsAdding(false);
    if (selectedActivity) {
      const types = getAvailablePricingTypes(selectedActivity.type);
      setNewRow({
        label: "", pricingType: types[0], price: "", quantity: "", durationMinutes: ""
      });
    }
  }, [selectedActivityId, selectedActivity]);

  const handleAddSubmit = async () => {
    if (!newRow.label || newRow.price === "") {
      toast.error("Label and price are required");
      return;
    }

    const parsedPrice = parseFloat(newRow.price);
    if (isNaN(parsedPrice) || parsedPrice < 0) {
      toast.error("Please enter a valid actual price (0 or more)");
      return;
    }
    
    await createPricing.mutateAsync({
      activityId: selectedActivityId,
      label: newRow.label,
      pricingType: newRow.pricingType as any,
      price: parsedPrice,
      quantity: newRow.quantity ? parseInt(newRow.quantity) : null,
      durationMinutes: newRow.durationMinutes ? parseInt(newRow.durationMinutes) : null,
      isActive: true,
      isMostPopular: false,
    });
    setIsAdding(false);
    setNewRow({ ...newRow, label: "", price: "", quantity: "", durationMinutes: "" });
  };

  if (loadingActivities) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
      </div>
    );
  }

  const renderAddRow = () => {
    const types = getAvailablePricingTypes(selectedActivity?.type);
    return (
      <TableRow className="bg-background-elevated">
        <TableCell>
          <Input 
            placeholder="Package Name (e.g. 10 Laps)" 
            value={newRow.label} 
            onChange={e => setNewRow({...newRow, label: e.target.value})} 
            className="h-8 text-sm"
          />
        </TableCell>
        <TableCell>
          {types.length > 1 ? (
             <Select value={newRow.pricingType} onValueChange={v => setNewRow({...newRow, pricingType: v})}>
               <SelectTrigger className="h-8 text-xs border-border/20">
                 <SelectValue />
               </SelectTrigger>
               <SelectContent>
                 {types.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
               </SelectContent>
             </Select>
          ) : (
             <span className="text-xs uppercase tracking-widest text-muted-foreground">{types[0]}</span>
          )}
        </TableCell>
        <TableCell>
          {["per_package", "per_laps"].includes(newRow.pricingType) ? (
            <Input 
              type="number" placeholder="Qty" value={newRow.quantity} 
              onChange={e => setNewRow({...newRow, quantity: e.target.value})} 
              className="h-8 text-sm w-20 mx-auto"
            />
          ) : <span className="text-muted-foreground text-xs text-center block">-</span>}
        </TableCell>
        <TableCell>
          {["per_package", "per_minutes"].includes(newRow.pricingType) ? (
            <Input 
              type="number" placeholder="Min" value={newRow.durationMinutes} 
              onChange={e => setNewRow({...newRow, durationMinutes: e.target.value})} 
              className="h-8 text-sm w-20 mx-auto"
            />
          ) : <span className="text-muted-foreground text-xs text-center block">-</span>}
        </TableCell>
        <TableCell>
          <Input 
            type="number" placeholder="Price" value={newRow.price} 
            onChange={e => setNewRow({...newRow, price: e.target.value})} 
            className="h-8 text-sm w-24 ml-auto text-right"
          />
        </TableCell>
        <TableCell className="text-center">
          <span className="text-muted-foreground text-xs">—</span>
        </TableCell>
        <TableCell className="text-right space-x-2">
          <Button size="sm" variant="ghost" onClick={() => setIsAdding(false)}>Cancel</Button>
          <Button size="sm" variant="cta" onClick={handleAddSubmit} disabled={createPricing.isPending}>
            {createPricing.isPending ? <Loader2 className="w-3 h-3 animate-spin" /> : "Save"}
          </Button>
        </TableCell>
      </TableRow>
    );
  };

  return (
    <div className="space-y-6 max-w-[1200px] w-full mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="font-display text-3xl font-black uppercase tracking-tight text-foreground">Pricing Setup</h1>
          <p className="font-body text-muted-foreground">Configure dynamic pricing packages and game types.</p>
        </div>
        <div className="flex flex-wrap gap-3 items-center">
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

          {selectedActivity && (
            <div className="flex items-center gap-2 border border-border/10 bg-background-elevated px-3 py-2 h-10 rounded-md">
              <span className="font-body text-[10px] uppercase tracking-widest text-muted-foreground">Status:</span>
              <Badge
                variant={selectedActivity.isActive ? "default" : "secondary"}
                className={
                  selectedActivity.isActive
                    ? "bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20"
                    : "bg-destructive/10 text-destructive hover:bg-destructive/20"
                }
              >
                {selectedActivity.isActive ? "Active" : "Disabled"}
              </Badge>
              <Button
                size="sm"
                variant="ghost"
                disabled={updateActivity.isPending}
                onClick={() =>
                  updateActivity.mutate({
                    id: selectedActivity.id,
                    isActive: !selectedActivity.isActive,
                  })
                }
                className={`h-7 px-2.5 text-[10px] tracking-widest uppercase ml-1 transition-all ${
                  selectedActivity.isActive
                    ? "text-destructive hover:text-destructive hover:bg-destructive/10"
                    : "text-emerald-500 hover:text-emerald-500 hover:bg-emerald-500/10"
                }`}
              >
                {updateActivity.isPending ? (
                  <Loader2 className="w-3 h-3 animate-spin" />
                ) : selectedActivity.isActive ? (
                  "Disable"
                ) : (
                  "Enable"
                )}
              </Button>
            </div>
          )}

          <Button 
            variant="cta" 
            onClick={() => setIsAdding(true)}
            disabled={isAdding}
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Package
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
              <TableHead className="font-body uppercase text-xs tracking-widest text-muted-foreground py-4">Package Name</TableHead>
              <TableHead className="font-body uppercase text-xs tracking-widest text-muted-foreground py-4">Type</TableHead>
              <TableHead className="font-body uppercase text-xs tracking-widest text-muted-foreground py-4 text-center">Qty / Laps</TableHead>
              <TableHead className="font-body uppercase text-xs tracking-widest text-muted-foreground py-4 text-center">Duration</TableHead>
              <TableHead className="text-right font-body uppercase text-xs tracking-widest text-muted-foreground py-4">Price</TableHead>
              <TableHead className="text-center font-body uppercase text-xs tracking-widest text-muted-foreground py-4 w-[120px]">Most popular</TableHead>
              <TableHead className="w-[100px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isAdding && renderAddRow()}
            
            {pricingOptions.length > 0 ? (
              pricingOptions.map((item: any) => (
                <TableRow key={item.id} className="border-border/10 hover:bg-background-elevated transition-colors">
                  <TableCell className="font-display uppercase font-bold text-foreground py-4">
                    {item.label}
                  </TableCell>
                  <TableCell className="py-4">
                    <Badge variant="outline" className="text-[10px] uppercase tracking-widest border-border/20 bg-background">
                      {item.pricingType}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-center py-4 font-mono text-muted-foreground text-sm">
                    {item.quantity || "—"}
                  </TableCell>
                  <TableCell className="text-center py-4 font-mono text-muted-foreground text-sm">
                    {item.durationMinutes ? `${item.durationMinutes}m` : "—"}
                  </TableCell>
                  <TableCell className="text-right py-4 font-mono text-secondary">
                    ₹{item.price}
                  </TableCell>
                  <TableCell className="text-center py-4">
                    <div className="flex justify-center">
                      <Checkbox
                        checked={Boolean(item.isMostPopular)}
                        disabled={updatePricing.isPending}
                        onCheckedChange={(v) =>
                          updatePricing.mutate({
                            id: item.id,
                            isMostPopular: v === true,
                          })
                        }
                        aria-label={`Mark ${item.label} as most popular`}
                      />
                    </div>
                  </TableCell>
                  <TableCell className="text-right py-4">
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                      onClick={() => deletePricing.mutate(item.id)}
                      disabled={deletePricing.isPending}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            ) : !isAdding ? (
              <TableRow>
                <TableCell colSpan={7} className="h-24 text-center font-body text-muted-foreground">
                  {loadingPricing ? "Loading packages..." : "No packages configured for this activity."}
                </TableCell>
              </TableRow>
            ) : null}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
