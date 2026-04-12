"use client";

import * as React from "react";
import { Plus, Trash2, Save, ArrowLeft, Gift, Sparkles, Loader2, Info } from "lucide-react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useGiftCardBonusConfigs, useSaveGiftCardConfig, useDeleteGiftCardConfig } from "@/lib/hooks/use-gift-cards";
import { cn } from "@/lib/utils";

const DEFAULT_GRADIENTS = [
  "from-coral-500 to-amber-500",
  "from-blue-500 to-cyan-500",
  "from-purple-500 to-pink-500",
  "from-amber-400 to-yellow-600",
  "from-emerald-500 to-teal-500",
  "from-indigo-500 to-purple-500",
];

export default function GiftCardSettingsPage() {
  const { data: configsData, isLoading } = useGiftCardBonusConfigs();
  const saveMutation = useSaveGiftCardConfig();
  const deleteMutation = useDeleteGiftCardConfig();

  const configs = (configsData as any)?.data || [];

  const [localConfigs, setLocalConfigs] = React.useState<any[]>([]);

  React.useEffect(() => {
    if (configs.length > 0) {
      setLocalConfigs(configs);
    }
  }, [configs]);

  const handleAddField = () => {
    setLocalConfigs([
      ...localConfigs,
      {
        payAmount: 1000,
        bonusAmount: 0,
        label: "New Tier",
        gradient: DEFAULT_GRADIENTS[0],
        isActive: true,
        id: undefined,
      },
    ]);
  };

  const handleUpdateField = (index: number, field: string, value: any) => {
    const updated = [...localConfigs];
    updated[index] = { ...updated[index], [field]: value };
    setLocalConfigs(updated);
  };

  const handleSave = async (config: any) => {
    await saveMutation.mutateAsync(config);
  };

  const handleDelete = async (id: string, index: number) => {
    if (id) {
      if (confirm("Are you sure you want to delete this tier?")) {
        await deleteMutation.mutateAsync(id);
      }
    } else {
      const updated = localConfigs.filter((_, i) => i !== index);
      setLocalConfigs(updated);
    }
  };

  return (
    <div className="space-y-8 max-w-[1200px] w-full mx-auto pb-20">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild className="rounded-full">
            <Link href="/admin/gift-cards">
              <ArrowLeft className="w-5 h-5" />
            </Link>
          </Button>
          <div>
            <h1 className="font-display text-3xl font-black uppercase tracking-tight text-foreground">Bonus Tiers Configuration</h1>
            <p className="font-body text-muted-foreground">Manage "Pay X, Get Y" bonus tiers for customer gift cards.</p>
          </div>
        </div>
        <Button onClick={handleAddField} className="bg-primary hover:bg-primary/90 text-white gap-2 font-display uppercase tracking-widest text-xs h-11 px-6 rounded-xl shadow-lg shadow-primary/20">
          <Plus className="w-4 h-4" /> Add New Tier
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_350px] gap-8">
        <div className="space-y-6">
          <AnimatePresence mode="popLayout">
            {localConfigs.map((config, index) => (
              <motion.div
                key={config.id || `new-${index}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.2 }}
              >
                <Card className="bg-background-secondary border-border/10 overflow-hidden group">
                  <div className={cn("h-1.5 w-full bg-gradient-to-r", config.gradient)} />
                  <CardContent className="p-6">
                    <div className="grid grid-cols-1 md:grid-cols-[2fr_2fr_1.5fr_1fr] gap-6 items-end">
                      <div className="space-y-2">
                        <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Tier Label</Label>
                        <Input 
                            value={config.label} 
                            onChange={(e) => handleUpdateField(index, "label", e.target.value)}
                            className="bg-background-elevated border-border/10 h-11"
                            placeholder="e.g. Starter, Pro, Elite"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Pay Amount (₹)</Label>
                        <Input 
                            type="number"
                            value={config.payAmount} 
                            onChange={(e) => handleUpdateField(index, "payAmount", parseFloat(e.target.value))}
                            className="bg-background-elevated border-border/10 h-11 font-mono"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Bonus Amount (₹)</Label>
                        <Input 
                            type="number"
                            value={config.bonusAmount} 
                            onChange={(e) => handleUpdateField(index, "bonusAmount", parseFloat(e.target.value))}
                            className="bg-background-elevated border-border/10 h-11 font-mono text-success font-bold"
                        />
                      </div>
                      <div className="flex gap-2">
                        <Button 
                            variant="glow" 
                            size="icon" 
                            className="h-11 w-11 rounded-xl"
                            onClick={() => handleSave(config)}
                            disabled={saveMutation.isPending}
                        >
                            {saveMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                        </Button>
                        <Button 
                            variant="outline" 
                            size="icon" 
                            className="h-11 w-11 rounded-xl border-destructive/20 text-destructive hover:bg-destructive/10"
                            onClick={() => handleDelete(config.id, index)}
                        >
                            <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>

                    <div className="mt-6 pt-6 border-t border-border/5 flex items-center justify-between">
                        <div className="flex gap-2">
                            {DEFAULT_GRADIENTS.map((g) => (
                                <button
                                    key={g}
                                    onClick={() => handleUpdateField(index, "gradient", g)}
                                    className={cn(
                                        "w-8 h-8 rounded-full bg-gradient-to-br transition-all ring-offset-2 ring-offset-background-secondary",
                                        g,
                                        config.gradient === g ? "ring-2 ring-primary scale-110" : "hover:scale-105"
                                    )}
                                />
                            ))}
                        </div>
                        <div className="text-right">
                            <p className="text-[10px] uppercase font-bold text-muted-foreground mb-1">Total Balance</p>
                            <p className="font-stat text-2xl font-black text-foreground">₹{(Number(config.payAmount) + Number(config.bonusAmount)).toLocaleString("en-IN")}</p>
                        </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>

          {localConfigs.length === 0 && !isLoading && (
            <div className="text-center py-20 bg-background-secondary border border-dashed border-border/20 rounded-3xl">
                <Gift className="w-12 h-12 text-muted-foreground/20 mx-auto mb-4" />
                <p className="text-muted-foreground font-body">No bonus tiers configured yet.</p>
                <Button variant="link" onClick={handleAddField} className="text-primary mt-2">Create your first tier</Button>
            </div>
          )}
        </div>

        <div className="space-y-6">
            <Card className="bg-background-secondary border-border/10">
                <CardHeader>
                    <CardTitle className="font-display text-lg uppercase flex items-center gap-2">
                        <Info className="w-4 h-4 text-primary" /> How it works
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 text-sm text-muted-foreground leading-relaxed font-body">
                    <p>
                        Bonus tiers are displayed as preset options on the Gift Card purchase page.
                    </p>
                    <p>
                        When a user selects a tier, they pay the <span className="text-foreground font-bold">Pay Amount</span>, but receive a card with a balance of <span className="text-foreground font-bold">Pay + Bonus</span>.
                    </p>
                    <p className="bg-primary/5 border border-primary/10 p-3 rounded-lg text-xs italic">
                        Tip: Use distinct gradients to make high-value tiers (Elite/Legend) stand out to customers.
                    </p>
                </CardContent>
            </Card>

            <Card className="bg-background-secondary border-border/10 opacity-50 grayscale pointer-events-none">
                <CardHeader>
                    <CardTitle className="font-display text-lg uppercase flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-secondary" /> Preview
                    </CardTitle>
                    <CardDescription>Live preview coming soon</CardDescription>
                </CardHeader>
            </Card>
        </div>
      </div>
    </div>
  );
}
