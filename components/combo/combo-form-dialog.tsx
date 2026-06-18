"use client";

import * as React from "react";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { useActivities } from "@/lib/hooks/use-activities";
import type { ComboBundleLine } from "@/lib/combo-spec";
import type { AdminComboRow, CreateComboInput, UpdateComboInput } from "@/lib/hooks/use-admin-combos";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

// ── Types ─────────────────────────────────────────────────────────────────────

interface BundleLineForm {
  key: string; // UI key for React
  activitySlug: string;
  pricingOptionId: string;
}

interface ComboFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** If provided, we're editing; otherwise creating. */
  editingCombo?: AdminComboRow | null;
  onSubmit: (data: CreateComboInput | UpdateComboInput) => void;
  isPending: boolean;
}

// ── Component ─────────────────────────────────────────────────────────────────

export function ComboFormDialog({
  open,
  onOpenChange,
  editingCombo,
  onSubmit,
  isPending,
}: ComboFormProps) {
  const { data: activitiesRaw } = useActivities({ all: true });
  const allActivities = (activitiesRaw as any[]) ?? [];

  // Form state
  const [name, setName] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [discountedPrice, setDiscountedPrice] = React.useState("");
  const [isActive, setIsActive] = React.useState(true);
  const [sortOrder, setSortOrder] = React.useState("0");
  const [bundleLines, setBundleLines] = React.useState<BundleLineForm[]>([]);

  // Reset form when dialog opens / editingCombo changes
  React.useEffect(() => {
    if (!open) return;

    if (editingCombo) {
      setName(editingCombo.name);
      setDescription(editingCombo.description);
      setDiscountedPrice(editingCombo.discountedPrice);
      setIsActive(editingCombo.isActive);
      setSortOrder(String(editingCombo.sortOrder ?? 0));

      // Parse existing bundleSpec into form lines
      try {
        const parsed: ComboBundleLine[] = JSON.parse(editingCombo.bundleSpec);
        setBundleLines(
          parsed.map((line, i) => ({
            key: `edit-${i}`,
            activitySlug: line.activitySlug,
            pricingOptionId: line.pricingOptionId,
          }))
        );
      } catch {
        setBundleLines([]);
      }
    } else {
      setName("");
      setDescription("");
      setDiscountedPrice("");
      setIsActive(true);
      setSortOrder("0");
      setBundleLines([]);
    }
  }, [open, editingCombo]);

  // ── Helpers ───────────────────────────────────────────────────────────────

  const addLine = () => {
    setBundleLines((prev) => [
      ...prev,
      { key: `new-${Date.now()}`, activitySlug: "", pricingOptionId: "" },
    ]);
  };

  const removeLine = (key: string) => {
    setBundleLines((prev) => prev.filter((l) => l.key !== key));
  };

  const updateLine = (key: string, field: "activitySlug" | "pricingOptionId", value: string) => {
    setBundleLines((prev) =>
      prev.map((l) => {
        if (l.key !== key) return l;
        if (field === "activitySlug") {
          // Reset pricing when activity changes
          return { ...l, activitySlug: value, pricingOptionId: "" };
        }
        return { ...l, [field]: value };
      })
    );
  };

  /** Get pricing options for a given activity slug. */
  const getPricingForSlug = (slug: string) => {
    const act = allActivities.find((a: any) => a.slug === slug);
    if (!act) return [];
    return (act.gamePricing ?? []).filter((p: any) => p.isActive && !p.isDeleted);
  };

  /** Calculate original price from selected lines. */
  const calculatedOriginalPrice = React.useMemo(() => {
    let total = 0;
    for (const line of bundleLines) {
      if (!line.activitySlug || !line.pricingOptionId) continue;
      const pricingOptions = getPricingForSlug(line.activitySlug);
      const pkg = pricingOptions.find((p: any) => p.id === line.pricingOptionId);
      if (pkg) total += Number(pkg.price);
    }
    return total;
  }, [bundleLines, allActivities]);

  const discountPercent = React.useMemo(() => {
    const disc = Number(discountedPrice);
    if (!disc || !calculatedOriginalPrice || disc >= calculatedOriginalPrice) return 0;
    return Math.round(((calculatedOriginalPrice - disc) / calculatedOriginalPrice) * 100);
  }, [calculatedOriginalPrice, discountedPrice]);

  // ── Submit ────────────────────────────────────────────────────────────────

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) return toast.error("Name is required");
    if (!description.trim()) return toast.error("Description is required");
    if (bundleLines.length === 0) return toast.error("Add at least one activity");

    const validLines: ComboBundleLine[] = [];
    for (const line of bundleLines) {
      if (!line.activitySlug) return toast.error("Select an activity for each line");
      if (!line.pricingOptionId) return toast.error("Select a pricing option for each line");
      validLines.push({
        activitySlug: line.activitySlug,
        pricingOptionId: line.pricingOptionId,
      });
    }

    const price = Number(discountedPrice);
    if (isNaN(price) || price < 0) return toast.error("Enter a valid discounted price");

    if (editingCombo) {
      onSubmit({
        id: editingCombo.id,
        name: name.trim(),
        description: description.trim(),
        bundleSpec: validLines,
        discountedPrice: price,
        isActive,
        sortOrder: Number(sortOrder) || 0,
      } satisfies UpdateComboInput);
    } else {
      onSubmit({
        name: name.trim(),
        description: description.trim(),
        bundleSpec: validLines,
        discountedPrice: price,
        isActive,
        sortOrder: Number(sortOrder) || 0,
      } satisfies CreateComboInput);
    }
  };

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-display text-xl font-black uppercase tracking-tight">
            {editingCombo ? "Edit Combo" : "Create Combo"}
          </DialogTitle>
          <DialogDescription>
            {editingCombo
              ? "Modify the combo's activities, pricing, and details."
              : "Combine activities with their pricing packages into a discounted bundle."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Name & Description */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="combo-name">Name</Label>
              <Input
                id="combo-name"
                placeholder="e.g. Bowling + Go-Kart Combo"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="combo-sort">Sort Order</Label>
              <Input
                id="combo-sort"
                type="number"
                min={0}
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="combo-desc">Description</Label>
            <Input
              id="combo-desc"
              placeholder="e.g. Bowling session plus 10 laps go-karting, per person."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          {/* ── Bundle Lines (Activity + Pricing Dropdowns) ────────────── */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                Activities in this combo
              </Label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-8 gap-1.5 text-xs"
                onClick={addLine}
              >
                <Plus className="h-3.5 w-3.5" />
                Add Activity
              </Button>
            </div>

            {bundleLines.length === 0 && (
              <div className="rounded-none border border-dashed border-border/60 bg-muted/20 px-4 py-8 text-center">
                <p className="text-sm text-muted-foreground">
                  No activities added yet. Click "Add Activity" to start building the combo.
                </p>
              </div>
            )}

            <div className="space-y-3">
              {bundleLines.map((line, idx) => {
                const pricingOptions = getPricingForSlug(line.activitySlug);
                return (
                  <div
                    key={line.key}
                    className="flex items-start gap-2 rounded-none border border-border/60 bg-card p-3"
                  >
                    <span className="mt-2 flex h-6 w-6 shrink-0 items-center justify-center bg-secondary/10 text-[10px] font-bold text-secondary">
                      {idx + 1}
                    </span>

                    <div className="flex-1 grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {/* Activity Dropdown */}
                      <Select
                        value={line.activitySlug}
                        onValueChange={(val) => updateLine(line.key, "activitySlug", val)}
                      >
                        <SelectTrigger className="h-9 w-full text-xs">
                          <SelectValue placeholder="Select activity" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            <SelectLabel>Activities</SelectLabel>
                            {allActivities.map((act: any) => (
                              <SelectItem key={act.slug} value={act.slug}>
                                {act.name}
                              </SelectItem>
                            ))}
                          </SelectGroup>
                        </SelectContent>
                      </Select>

                      {/* Pricing Dropdown (filtered by selected activity) */}
                      <Select
                        value={line.pricingOptionId}
                        onValueChange={(val) => updateLine(line.key, "pricingOptionId", val)}
                        disabled={!line.activitySlug}
                      >
                        <SelectTrigger className="h-9 w-full text-xs">
                          <SelectValue
                            placeholder={
                              line.activitySlug ? "Select package" : "Pick activity first"
                            }
                          />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            <SelectLabel>Pricing Packages</SelectLabel>
                            {pricingOptions.map((pkg: any) => (
                              <SelectItem key={pkg.id} value={pkg.id}>
                                {pkg.label} — ₹{pkg.price}
                              </SelectItem>
                            ))}
                            {pricingOptions.length === 0 && line.activitySlug && (
                              <div className="px-2 py-3 text-center text-xs text-muted-foreground">
                                No active pricing for this activity
                              </div>
                            )}
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                    </div>

                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="mt-0.5 h-8 w-8 shrink-0 text-destructive hover:bg-destructive/10"
                      onClick={() => removeLine(line.key)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* ── Pricing ────────────────────────────────────────────────── */}
          <div className="rounded-none border border-border/60 bg-muted/20 p-4 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                  Catalog Total (auto)
                </Label>
                <div className="flex h-9 items-center rounded-none border border-border bg-background px-3 font-stat text-base font-bold text-foreground">
                  ₹{calculatedOriginalPrice || "—"}
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="combo-discounted-price" className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                  Discounted Price
                </Label>
                <div className="flex items-center gap-1">
                  <span className="text-sm text-muted-foreground">₹</span>
                  <Input
                    id="combo-discounted-price"
                    type="number"
                    min={0}
                    step={1}
                    placeholder="e.g. 900"
                    value={discountedPrice}
                    onChange={(e) => setDiscountedPrice(e.target.value)}
                    className="h-9 font-mono text-sm font-bold text-secondary"
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                  Discount %
                </Label>
                <div className="flex h-9 items-center rounded-none border border-border bg-background px-3">
                  {discountPercent > 0 ? (
                    <Badge variant="default" className="bg-emerald-500/10 text-emerald-600 border-emerald-500/25">
                      {discountPercent}% off
                    </Badge>
                  ) : (
                    <span className="text-xs text-muted-foreground">—</span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* ── Active Toggle ──────────────────────────────────────────── */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              role="switch"
              aria-checked={isActive}
              onClick={() => setIsActive((v) => !v)}
              className={cn(
                "relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors",
                isActive ? "bg-emerald-500" : "bg-muted"
              )}
            >
              <span
                className={cn(
                  "pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow-sm transition-transform",
                  isActive ? "translate-x-5" : "translate-x-0"
                )}
              />
            </button>
            <Label className="text-sm">{isActive ? "Active — visible to customers" : "Inactive — hidden from customers"}</Label>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isPending}>
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving…
                </>
              ) : editingCombo ? (
                "Save Changes"
              ) : (
                "Create Combo"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
