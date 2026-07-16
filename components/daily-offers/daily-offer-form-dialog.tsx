"use client";

import * as React from "react";
import { Loader2, Plus, Trash2, ImagePlus, X } from "lucide-react";
import { toast } from "sonner";

import { useActivities } from "@/lib/hooks/use-activities";
import type { ComboBundleLine } from "@/lib/combo-spec";
import type { AdminDailyOfferRow, CreateDailyOfferInput, UpdateDailyOfferInput } from "@/lib/hooks/use-daily-offers";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface BundleLineForm {
  key: string;
  activitySlug: string;
  pricingOptionId: string;
}

interface DailyOfferFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingOffer?: AdminDailyOfferRow | null;
  onSubmit: (data: CreateDailyOfferInput | UpdateDailyOfferInput) => void;
  isPending: boolean;
}

export function DailyOfferFormDialog({
  open, onOpenChange, editingOffer, onSubmit, isPending,
}: DailyOfferFormProps) {
  const { data: activitiesRaw } = useActivities({ all: true });
  const allActivities = (activitiesRaw as any[]) ?? [];

  const [name, setName] = React.useState("");
  const [tagline, setTagline] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [discountedPrice, setDiscountedPrice] = React.useState("");
  const [offerDate, setOfferDate] = React.useState("");
  const [isActive, setIsActive] = React.useState(true);
  const [sortOrder, setSortOrder] = React.useState("0");
  const [bundleLines, setBundleLines] = React.useState<BundleLineForm[]>([]);
  const [image, setImage] = React.useState<string | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (!open) return;
    if (editingOffer) {
      setName(editingOffer.name);
      setTagline(editingOffer.tagline ?? "");
      setDescription(editingOffer.description);
      setDiscountedPrice(editingOffer.discountedPrice);
      setOfferDate(editingOffer.offerDate ?? "");
      setIsActive(editingOffer.isActive);
      setSortOrder(String(editingOffer.sortOrder ?? 0));
      setImage((editingOffer as any).image ?? null);
      try {
        const parsed: ComboBundleLine[] = JSON.parse(editingOffer.bundleSpec);
        setBundleLines(parsed.map((line, i) => ({ key: `edit-${i}`, ...line })));
      } catch { setBundleLines([]); }
    } else {
      setName(""); setTagline(""); setDescription(""); setDiscountedPrice("");
      setOfferDate(""); setIsActive(true); setSortOrder("0"); setBundleLines([]);
      setImage(null);
    }
  }, [open, editingOffer]);

  const addLine = () => setBundleLines((p) => [...p, { key: `new-${Date.now()}`, activitySlug: "", pricingOptionId: "" }]);
  const removeLine = (key: string) => setBundleLines((p) => p.filter((l) => l.key !== key));
  const updateLine = (key: string, field: "activitySlug" | "pricingOptionId", value: string) => {
    setBundleLines((p) => p.map((l) => {
      if (l.key !== key) return l;
      if (field === "activitySlug") return { ...l, activitySlug: value, pricingOptionId: "" };
      return { ...l, [field]: value };
    }));
  };

  const getPricingForSlug = (slug: string) => {
    const act = allActivities.find((a: any) => a.slug === slug);
    return (act?.gamePricing ?? []).filter((p: any) => p.isActive && !p.isDeleted);
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be under 5 MB");
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => setImage(reader.result as string);
    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    setImage(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const calculatedOriginalPrice = React.useMemo(() => {
    let total = 0;
    for (const line of bundleLines) {
      if (!line.activitySlug || !line.pricingOptionId) continue;
      const pkg = getPricingForSlug(line.activitySlug).find((p: any) => p.id === line.pricingOptionId);
      if (pkg) total += Number(pkg.price);
    }
    return total;
  }, [bundleLines, allActivities]);

  const discountPercent = React.useMemo(() => {
    const disc = Number(discountedPrice);
    if (!disc || !calculatedOriginalPrice || disc >= calculatedOriginalPrice) return 0;
    return Math.round(((calculatedOriginalPrice - disc) / calculatedOriginalPrice) * 100);
  }, [calculatedOriginalPrice, discountedPrice]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return toast.error("Name is required");
    if (!description.trim()) return toast.error("Description is required");
    if (bundleLines.length === 0) return toast.error("Add at least one activity");

    const validLines: ComboBundleLine[] = [];
    for (const line of bundleLines) {
      if (!line.activitySlug) return toast.error("Select an activity for each line");
      if (!line.pricingOptionId) return toast.error("Select a pricing option for each line");
      validLines.push({ activitySlug: line.activitySlug, pricingOptionId: line.pricingOptionId });
    }

    const price = Number(discountedPrice);
    if (isNaN(price) || price < 0) return toast.error("Enter a valid discounted price");

    const base = {
      name: name.trim(),
      tagline: tagline.trim(),
      description: description.trim(),
      image: image ?? null,
      bundleSpec: validLines,
      discountedPrice: price,
      offerDate: offerDate || null,
      isActive,
      sortOrder: Number(sortOrder) || 0,
    };

    if (editingOffer) {
      onSubmit({ id: editingOffer.id, ...base } satisfies UpdateDailyOfferInput);
    } else {
      onSubmit(base satisfies CreateDailyOfferInput);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-display text-xl font-black uppercase tracking-tight">
            {editingOffer ? "Edit Offer" : "Create Offer of the Day"}
          </DialogTitle>
          <DialogDescription>
            {editingOffer ? "Modify the offer's activities, pricing, and scheduling." : "Combine activities into a special daily deal."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="offer-name">Name</Label>
              <Input id="offer-name" placeholder="e.g. Today's Mega Deal" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="offer-tagline">Tagline</Label>
              <Input id="offer-tagline" placeholder="e.g. Limited Time Only" value={tagline} onChange={(e) => setTagline(e.target.value)} />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="offer-desc">Description</Label>
            <Input id="offer-desc" placeholder="e.g. Go-Karting + Bowling at an unbeatable price" value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>

          {/* Image Upload */}
          <div className="space-y-2">
            <Label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Offer Image</Label>
            {image ? (
              <div className="relative group w-full max-w-xs">
                <img
                  src={image}
                  alt="Offer preview"
                  className="w-full h-40 object-cover rounded-none border border-border/60"
                />
                <button
                  type="button"
                  onClick={removeImage}
                  className="absolute top-2 right-2 flex h-7 w-7 items-center justify-center bg-background/80 backdrop-blur-sm border border-border rounded-full shadow-sm opacity-0 group-hover:opacity-100 transition-opacity hover:bg-destructive/10 hover:text-destructive"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-2 w-full max-w-xs h-32 rounded-none border border-dashed border-border/60 bg-muted/20 text-muted-foreground hover:border-primary/40 hover:text-primary transition-colors justify-center"
              >
                <ImagePlus className="h-5 w-5" />
                <span className="text-sm">Upload Image</span>
              </button>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleImageChange}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="offer-date">Offer Date <span className="text-muted-foreground text-xs">(blank = everyday)</span></Label>
              <Input id="offer-date" type="date" value={offerDate} onChange={(e) => setOfferDate(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="offer-sort">Sort Order</Label>
              <Input id="offer-sort" type="number" min={0} value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} />
            </div>
          </div>

          {/* Bundle Lines */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Activities in this offer</Label>
              <Button type="button" variant="outline" size="sm" className="h-8 gap-1.5 text-xs" onClick={addLine}>
                <Plus className="h-3.5 w-3.5" /> Add Activity
              </Button>
            </div>

            {bundleLines.length === 0 && (
              <div className="rounded-none border border-dashed border-border/60 bg-muted/20 px-4 py-8 text-center">
                <p className="text-sm text-muted-foreground">No activities added. Click "Add Activity" to build the offer.</p>
              </div>
            )}

            <div className="space-y-3">
              {bundleLines.map((line, idx) => {
                const pricingOptions = getPricingForSlug(line.activitySlug);
                return (
                  <div key={line.key} className="flex items-start gap-2 rounded-none border border-border/60 bg-card p-3">
                    <span className="mt-2 flex h-6 w-6 shrink-0 items-center justify-center bg-primary/10 text-[10px] font-bold text-primary">{idx + 1}</span>
                    <div className="flex-1 grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <Select value={line.activitySlug} onValueChange={(val) => updateLine(line.key, "activitySlug", val)}>
                        <SelectTrigger className="h-9 w-full text-xs"><SelectValue placeholder="Select activity" /></SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            <SelectLabel>Activities</SelectLabel>
                            {allActivities.map((act: any) => (<SelectItem key={act.slug} value={act.slug}>{act.name}</SelectItem>))}
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                      <Select value={line.pricingOptionId} onValueChange={(val) => updateLine(line.key, "pricingOptionId", val)} disabled={!line.activitySlug}>
                        <SelectTrigger className="h-9 w-full text-xs"><SelectValue placeholder={line.activitySlug ? "Select package" : "Pick activity first"} /></SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            <SelectLabel>Pricing Packages</SelectLabel>
                            {pricingOptions.map((pkg: any) => (<SelectItem key={pkg.id} value={pkg.id}>{pkg.label} — ₹{pkg.price}</SelectItem>))}
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                    </div>
                    <Button type="button" variant="ghost" size="icon" className="mt-0.5 h-8 w-8 shrink-0 text-destructive hover:bg-destructive/10" onClick={() => removeLine(line.key)}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Pricing */}
          <div className="rounded-none border border-border/60 bg-muted/20 p-4 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Catalog Total (auto)</Label>
                <div className="flex h-9 items-center rounded-none border border-border bg-background px-3 font-stat text-base font-bold text-foreground">₹{calculatedOriginalPrice || "—"}</div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="offer-price" className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Offer Price</Label>
                <div className="flex items-center gap-1">
                  <span className="text-sm text-muted-foreground">₹</span>
                  <Input id="offer-price" type="number" min={0} step={1} placeholder="e.g. 799" value={discountedPrice} onChange={(e) => setDiscountedPrice(e.target.value)} className="h-9 font-mono text-sm font-bold text-primary" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Discount %</Label>
                <div className="flex h-9 items-center rounded-none border border-border bg-background px-3">
                  {discountPercent > 0 ? (<Badge variant="default" className="bg-emerald-500/10 text-emerald-600 border-emerald-500/25">{discountPercent}% off</Badge>) : (<span className="text-xs text-muted-foreground">—</span>)}
                </div>
              </div>
            </div>
          </div>

          {/* Active toggle */}
          <div className="flex items-center gap-3">
            <button type="button" role="switch" aria-checked={isActive} onClick={() => setIsActive((v) => !v)} className={cn("relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors", isActive ? "bg-emerald-500" : "bg-muted")}>
              <span className={cn("pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow-sm transition-transform", isActive ? "translate-x-5" : "translate-x-0")} />
            </button>
            <Label className="text-sm">{isActive ? "Active — visible to customers" : "Inactive — hidden"}</Label>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isPending}>Cancel</Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? (<><Loader2 className="mr-2 h-4 w-4 animate-spin" />Saving…</>) : editingOffer ? "Save Changes" : "Create Offer"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
