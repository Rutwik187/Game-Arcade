"use client";

import * as React from "react";
import { Gift, Loader2, CheckCircle2, Copy } from "lucide-react";
import { motion, useMotionValue, useTransform } from "framer-motion";
import { toast } from "sonner";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { usePurchaseGiftCard } from "@/lib/hooks/use-gift-cards";

const PRESET_AMOUNTS = [1000, 2000, 5000, 10000];

export default function GiftCardsPage() {
  const [amount, setAmount] = React.useState<number>(5000);
  const [form, setForm] = React.useState({
    purchasedByName: "",
    purchasedByEmail: "",
    recipientName: "",
    recipientEmail: "",
    personalMessage: "",
  });
  const [purchasedCode, setPurchasedCode] = React.useState<string | null>(null);

  const purchaseGiftCard = usePurchaseGiftCard();

  // 3D Tilt Effect
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useTransform(y, [-0.5, 0.5], [15, -15]);
  const rotateY = useTransform(x, [-0.5, 0.5], [-15, 15]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    x.set(nx);
    y.set(ny);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  const handleChange = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handlePurchase = async () => {
    if (!form.purchasedByName || !form.purchasedByEmail || !form.recipientName || !form.recipientEmail) {
      toast.error("Please fill in all required fields.");
      return;
    }
    if (amount < 100) {
      toast.error("Minimum gift card amount is ₹100.");
      return;
    }

    try {
      const result: any = await purchaseGiftCard.mutateAsync({
        amount,
        ...form,
      });
      setPurchasedCode(result?.code || result?.giftCard?.code || "");
    } catch {
      // Error handled by hook
    }
  };

  const handleCopyCode = () => {
    if (purchasedCode) {
      navigator.clipboard.writeText(purchasedCode);
      toast.success("Gift card code copied!");
    }
  };

  // Success State
  if (purchasedCode) {
    return (
      <div className="min-h-screen bg-background relative flex items-center justify-center py-20 px-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-lg w-full bg-background-secondary border border-border/10 rounded-2xl p-10 text-center space-y-6 shadow-2xl"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 200, damping: 15, delay: 0.2 }}
            className="mx-auto relative w-fit"
          >
            <div className="absolute inset-0 bg-success/20 animate-ping rounded-full" />
            <CheckCircle2 className="text-success w-20 h-20 relative z-10 bg-background-secondary rounded-full" />
          </motion.div>

          <h2 className="font-display font-black text-3xl uppercase text-foreground">Gift Card Sent!</h2>
          <p className="font-body text-muted-foreground">
            An email with the gift card details has been sent to <span className="text-foreground font-bold">{form.recipientEmail}</span>.
          </p>

          <div className="bg-background-elevated border border-border/10 rounded-lg p-6 space-y-3">
            <p className="font-display text-xs uppercase tracking-widest text-muted-foreground">Gift Card Code</p>
            <div className="flex items-center justify-center gap-3">
              <span className="font-mono text-2xl font-bold text-primary tracking-wider">{purchasedCode}</span>
              <Button variant="ghost" size="icon" onClick={handleCopyCode} className="text-muted-foreground hover:text-primary">
                <Copy className="w-4 h-4" />
              </Button>
            </div>
            <p className="font-stat text-4xl text-secondary font-bold">₹{amount.toLocaleString("en-IN")}</p>
          </div>

          <Button
            variant="outline"
            onClick={() => {
              setPurchasedCode(null);
              setForm({ purchasedByName: "", purchasedByEmail: "", recipientName: "", recipientEmail: "", personalMessage: "" });
              setAmount(5000);
            }}
            className="mt-4"
          >
            Purchase Another
          </Button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background relative py-20 px-6 overflow-hidden">
      {/* Background aesthetics */}
      <div className="absolute top-1/3 right-0 w-[500px] h-[500px] bg-secondary/10 rounded-full blur-[120px] mix-blend-screen pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[600px] h-[400px] bg-primary/10 rounded-full blur-[150px] mix-blend-screen pointer-events-none" />

      <div className="max-w-6xl mx-auto w-full relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
        
        {/* Left Col - 3D Card Preview */}
        <div 
          className="perspective-1000 flex justify-center items-center h-[400px]"
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
        >
          <motion.div
            style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
            className="w-full max-w-md aspect-[1.6/1] rounded-2xl bg-gradient-to-br from-background-elevated to-background-secondary border border-border/20 shadow-2xl relative p-8 flex flex-col justify-between"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-secondary/5 mix-blend-overlay rounded-2xl" />
            <div className="absolute top-0 right-0 w-32 h-full bg-gradient-accent opacity-20 skew-x-12 translate-x-4 rounded-r-2xl" />

            <div className="flex justify-between items-start relative z-10" style={{ transform: "translateZ(30px)" }}>
              <span className="font-display text-2xl font-black text-foreground uppercase tracking-tight">
                High Octane
              </span>
              <Gift className="w-8 h-8 text-secondary" />
            </div>

            <div className="relative z-10" style={{ transform: "translateZ(40px)" }}>
              <p className="font-display text-sm uppercase tracking-widest text-muted-foreground mb-1">Gift Card Value</p>
              <h2 className="font-stat text-6xl font-bold text-foreground">₹{amount.toLocaleString("en-IN")}</h2>
            </div>
          </motion.div>
        </div>

        {/* Right Col - Form */}
        <div className="space-y-8">
          <div>
            <h1 className="font-display font-black text-5xl md:text-6xl uppercase tracking-tighter text-foreground">
              Give The Gift<br />Of <span className="text-secondary">Adrenaline</span>
            </h1>
            <p className="font-body text-muted-foreground mt-4 max-w-md text-lg">
              Perfect for birthdays, celebrations, or just because. Treat someone to the ultimate high-speed experience.
            </p>
          </div>

          <div className="space-y-6 max-w-md">
            <div className="space-y-3">
              <Label className="font-display text-sm uppercase tracking-widest text-muted-foreground">Select Amount</Label>
              <div className="grid grid-cols-4 gap-3">
                {PRESET_AMOUNTS.map((amt) => (
                  <button
                    key={amt}
                    onClick={() => setAmount(amt)}
                    className={cn(
                      "h-12 rounded-lg font-mono text-sm border transition-all",
                      amount === amt
                        ? "bg-primary/10 border-primary text-primary ring-2 ring-primary ring-offset-2 ring-offset-background"
                        : "bg-background-elevated border-border/20 text-muted-foreground hover:border-primary/50"
                    )}
                  >
                    ₹{amt.toLocaleString("en-IN")}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <Label className="font-display text-sm uppercase tracking-widest text-muted-foreground">Custom Amount</Label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground font-mono">₹</span>
                <Input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(Math.max(0, parseInt(e.target.value) || 0))}
                  className="pl-8 h-12 font-mono text-lg bg-background-elevated"
                />
              </div>
            </div>

            <div className="space-y-4 pt-4 border-t border-border/10">
              <p className="font-display text-xs uppercase tracking-widest text-muted-foreground">Your Details</p>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="font-display text-xs uppercase tracking-widest text-muted-foreground">Your Name *</Label>
                  <Input placeholder="Your Name" value={form.purchasedByName} onChange={(e) => handleChange("purchasedByName", e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label className="font-display text-xs uppercase tracking-widest text-muted-foreground">Your Email *</Label>
                  <Input type="email" placeholder="your@email.com" value={form.purchasedByEmail} onChange={(e) => handleChange("purchasedByEmail", e.target.value)} />
                </div>
              </div>

              <p className="font-display text-xs uppercase tracking-widest text-muted-foreground pt-2">Recipient Details</p>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="font-display text-xs uppercase tracking-widest text-muted-foreground">Recipient Name *</Label>
                  <Input placeholder="John Doe" value={form.recipientName} onChange={(e) => handleChange("recipientName", e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label className="font-display text-xs uppercase tracking-widest text-muted-foreground">Recipient Email *</Label>
                  <Input type="email" placeholder="john@example.com" value={form.recipientEmail} onChange={(e) => handleChange("recipientEmail", e.target.value)} />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="font-display text-xs uppercase tracking-widest text-muted-foreground">Personal Message (Optional)</Label>
                <Textarea
                  placeholder="Add a personal touch..."
                  value={form.personalMessage}
                  onChange={(e) => handleChange("personalMessage", e.target.value)}
                  className="bg-background-elevated resize-none"
                  rows={3}
                />
              </div>

              <Button
                variant="glow"
                size="xl"
                className="w-full mt-4"
                onClick={handlePurchase}
                disabled={purchaseGiftCard.isPending}
              >
                {purchaseGiftCard.isPending ? (
                  <><Loader2 className="w-4 h-4 animate-spin mr-2" /> Processing...</>
                ) : (
                  <>PURCHASE GIFT CARD &rarr;</>
                )}
              </Button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
