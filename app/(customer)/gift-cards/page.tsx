"use client";

import * as React from "react";
import { Gift, Loader2, CheckCircle2, Copy, Sparkles, CreditCard, ChevronRight } from "lucide-react";
import { motion, AnimatePresence, useMotionValue, useTransform } from "framer-motion";
import { toast } from "sonner";
import Script from "next/script";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { usePurchaseGiftCard, useVerifyGiftCardPayment, useGiftCardBonusConfigs } from "@/lib/hooks/use-gift-cards";
import { env } from "@/lib/env";
import { useSession } from "@/lib/auth-client";
import { Checkbox } from "@/components/ui/checkbox";

const DEFAULT_PRESETS = [
  { payAmount: 1000, bonusAmount: 0, label: "Starter", gradient: "from-coral-500 to-amber-500" },
  { payAmount: 1600, bonusAmount: 300, label: "Pro", gradient: "from-blue-500 to-cyan-500" },
  { payAmount: 2100, bonusAmount: 400, label: "Elite", gradient: "from-purple-500 to-pink-500" },
  { payAmount: 5000, bonusAmount: 3000, label: "Legend", gradient: "from-amber-400 to-yellow-600" },
];

export default function GiftCardsPage() {
  const [payAmount, setPayAmount] = React.useState<number>(5000);
  const [bonusAmount, setBonusAmount] = React.useState<number>(0);
  const [form, setForm] = React.useState({
    purchasedByName: "",
    purchasedByEmail: "",
    purchasedByPhone: "",
    recipientName: "",
    recipientEmail: "",
    recipientPhone: "",
    personalMessage: "",
  });
  const [isGifting, setIsGifting] = React.useState(false);
  const [purchasedCode, setPurchasedCode] = React.useState<string | null>(null);
  const [isProcessing, setIsProcessing] = React.useState(false);

  const { data: session } = useSession();

  // Pre-fill form from session
  React.useEffect(() => {
    if (session?.user) {
      setForm(prev => ({
        ...prev,
        purchasedByName: prev.purchasedByName || session.user.name || "",
        purchasedByEmail: prev.purchasedByEmail || session.user.email || "",
      }));
    }
  }, [session]);

  const purchaseMutation = usePurchaseGiftCard();
  const verifyMutation = useVerifyGiftCardPayment();
  const { data: configsData } = useGiftCardBonusConfigs();

  const configs = (configsData && (configsData as any).length > 0) ? (configsData as any) : DEFAULT_PRESETS;

  // Handle preset selection
  const handlePresetSelect = (p: any) => {
    setPayAmount(Number(p.payAmount));
    setBonusAmount(Number(p.bonusAmount));
  };

  const totalBalance = payAmount + bonusAmount;

  // 3D Tilt Effect for the main card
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
    if (!form.purchasedByName || !form.purchasedByEmail || !form.purchasedByPhone) {
      toast.error("Please fill in your details.");
      return;
    }
    if (isGifting && (!form.recipientName || !form.recipientEmail || !form.recipientPhone)) {
      toast.error("Please fill in recipient details.");
      return;
    }
    if (payAmount < 100) {
      toast.error("Minimum gift card amount is ₹100.");
      return;
    }

    setIsProcessing(true);
    try {
      const { order, giftCard } = await purchaseMutation.mutateAsync({
        amount: payAmount, // Amount to pay
        ...form,
      });

      const options = {
        key: env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: order.amount,
        currency: order.currency,
        name: env.NEXT_PUBLIC_APP_NAME,
        description: `Gift Card for ${form.recipientName} (Balance: ₹${totalBalance})`,
        order_id: order.id,
        handler: async (response: any) => {
          setIsProcessing(true); // Keep processing during verification
          try {
            const verifyRes = await verifyMutation.mutateAsync({
              giftCardId: giftCard.id,
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            });

            if (verifyRes.verified) {
                setPurchasedCode(giftCard.code);
                toast.success("Gift card purchased successfully!");
            } else {
                toast.error("Payment verification failed. Please contact support.");
            }
          } catch (e: any) {
            console.error(e);
            toast.error(e.message || "Verification failed. Please check your dashboard later.");
          } finally {
            setIsProcessing(false);
          }
        },
        prefill: {
          name: form.purchasedByName,
          email: form.purchasedByEmail,
          contact: form.purchasedByPhone,
        },
        theme: { color: "#1287D1" },
        modal: {
          ondismiss: () => setIsProcessing(false)
        }
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.open();
    } catch (err) {
      console.error(err);
      setIsProcessing(false);
    }
  };

  const handleCopyCode = () => {
    if (purchasedCode) {
      navigator.clipboard.writeText(purchasedCode);
      toast.success("Gift card code copied!");
    }
  };

  const currentPreset = configs.find((p: any) => Number(p.payAmount) === payAmount) || { gradient: "from-background-elevated to-background-secondary", label: "Custom" };

  // Success State
  if (purchasedCode) {
    return (
      <div className="min-h-screen bg-background relative flex items-center justify-center py-20 px-6 overflow-hidden">
        <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-secondary/50 to-transparent shadow-[0_0_20px_rgba(18,135,209,0.3)]" />
        <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="max-w-lg w-full bg-background-secondary border border-border/10 rounded-2xl p-10 text-center space-y-6 shadow-2xl relative z-10"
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

          <div className="bg-white border border-secondary/10 rounded-lg p-6 space-y-3 relative overflow-hidden group">
            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-secondary/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <p className="font-display text-xs uppercase tracking-widest text-foreground-muted relative z-10">Gift Card Code</p>
            <div className="flex items-center justify-center gap-3 relative z-10">
              <span className="font-mono text-2xl font-bold text-secondary tracking-wider">{purchasedCode}</span>
              <Button variant="ghost" size="icon" onClick={handleCopyCode} className="text-foreground-muted hover:text-secondary">
                <Copy className="w-4 h-4" />
              </Button>
            </div>
            <p className="font-stat text-4xl text-secondary font-bold relative z-10">₹{totalBalance.toLocaleString("en-IN")}</p>
          </div>

          <Button
            variant="outline"
            onClick={() => {
              setPurchasedCode(null);
              setForm({ purchasedByName: "", purchasedByEmail: "", purchasedByPhone: "", recipientName: "", recipientEmail: "", recipientPhone: "", personalMessage: "" });
              setPayAmount(5000);
              setBonusAmount(0);
              setIsProcessing(false);
            }}
            className="mt-4 w-full"
          >
            Purchase Another Gift Card
          </Button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background relative py-20 px-6 overflow-hidden">
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />
      
      {/* Background aesthetics */}
      <div className="absolute top-1/3 right-0 w-[500px] h-[500px] bg-secondary/5 rounded-full blur-[120px] mix-blend-screen pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[600px] h-[400px] bg-secondary/5 rounded-full blur-[150px] mix-blend-screen pointer-events-none" />

      <div className="max-w-6xl mx-auto w-full relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
        
        {/* Left Col - 3D Card Preview */}
        <div className="flex flex-col items-center gap-12">
            <div 
            className="perspective-1000 flex justify-center items-center h-[350px] w-full"
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            >
            <motion.div
                style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
                className={cn(
                    "w-full max-w-sm aspect-[1.58/1] rounded-2xl shadow-2xl relative p-8 flex flex-col justify-between overflow-hidden border border-white/10 transition-colors duration-500 bg-gradient-to-br",
                    currentPreset.gradient
                )}
            >
                <div className="absolute inset-0 bg-white/10 mix-blend-overlay rounded-2xl" />
                <div className="absolute top-0 right-0 w-32 h-full bg-white/20 skew-x-12 translate-x-16 blur-xl" />
                <div className="absolute bottom-0 left-0 w-32 h-full bg-black/20 -skew-x-12 -translate-x-16 blur-xl" />

                <div className="flex justify-between items-start relative z-10" style={{ transform: "translateZ(30px)" }}>
                  <div className="flex flex-col">
                    <span className="font-display text-2xl font-black text-white uppercase tracking-tight leading-none">
                      High Octane
                    </span>
                    <p className="font-display text-[10px] uppercase tracking-[0.2em] text-white/70 font-bold mt-1">
                        {currentPreset.label} Gift Pass
                    </p>
                  </div>
                  <Gift className="w-8 h-8 text-white/90 drop-shadow-md" />
                </div>

                <div className="relative z-10 mt-6" style={{ transform: "translateZ(50px)" }}>
                    <div className="flex items-center gap-3">
                        <h2 className="font-stat text-5xl font-black text-white drop-shadow-xl tracking-tighter">
                            ₹{totalBalance.toLocaleString("en-IN")}
                        </h2>
                        {bonusAmount > 0 && (
                            <span className="bg-white/20 backdrop-blur-md px-2 py-1 rounded text-white text-xs font-bold shadow-sm">
                                Includes ₹{bonusAmount} Bonus
                            </span>
                        )}
                    </div>
                </div>

                <div className="flex justify-between items-end relative z-10 mt-auto pt-6" style={{ transform: "translateZ(30px)" }}>
                    <div className="flex flex-col gap-0.5 text-white/90 drop-shadow-md">
                        <span className="font-display text-sm font-black uppercase tracking-wider">
                            {isGifting ? (form.recipientName || "Recipient Name") : (form.purchasedByName || "Your Name")}
                        </span>
                        <span className="font-mono text-[10px] opacity-80">
                            {isGifting ? (form.recipientEmail || "recipient@email.com") : (form.purchasedByEmail || "your@email.com")}
                        </span>
                        <span className="font-mono text-[10px] opacity-80">
                            {isGifting ? (form.recipientPhone || "Phone Number") : (form.purchasedByPhone || "Phone Number")}
                        </span>
                    </div>
                    <div className="flex flex-col items-end text-right">
                        <span className="font-mono text-[8px] text-white/70 tracking-[0.2em]">VALID FOR 1 YEAR</span>
                        <div className="w-12 h-8 mt-2 bg-gradient-to-br from-white/40 to-white/10 rounded-md backdrop-blur-md border border-white/20 shadow-inner flex items-center justify-center">
                             <div className="w-8 h-4 bg-white/20 rounded-sm" />
                        </div>
                    </div>
                </div>
            </motion.div>
            </div>

            <div className="flex flex-col gap-4 w-full max-w-sm">
                <Label className="font-display text-[10px] uppercase tracking-[0.2em] text-muted-foreground font-bold text-center mb-2">Select Your Pass Tier</Label>
                <div className="grid grid-cols-2 gap-4">
                    {configs.map((p: any) => (
                        <button
                            key={p.id || p.payAmount}
                            onClick={() => handlePresetSelect(p)}
                            className={cn(
                                "h-24 rounded-2xl flex flex-col items-start justify-center px-5 border transition-all relative overflow-hidden group shadow-sm",
                                payAmount === Number(p.payAmount)
                                    ? "border-secondary/50 ring-2 ring-secondary/10 bg-white"
                                    : "border-secondary/10 bg-white hover:border-secondary/30"
                            )}
                        >
                            {Number(p.bonusAmount) >= 3000 && (
                                <div className="absolute top-0 right-0 bg-secondary text-[8px] font-black px-2 py-0.5 rounded-bl-lg uppercase tracking-wider text-white z-20">Best Value</div>
                            )}
                            <div className={cn("absolute inset-0 opacity-10 group-hover:opacity-20 transition-opacity bg-gradient-to-br", p.gradient)} />
                            <span className="text-[10px] uppercase font-black text-foreground-muted mb-1 relative z-10">{p.label} Pass</span>
                            <div className="flex flex-col items-start leading-none relative z-10">
                                <span className="text-xl font-mono font-black text-foreground">₹{p.payAmount}</span>
                                {Number(p.bonusAmount) > 0 && (
                                    <span className="text-[10px] text-success font-bold mt-1 inline-flex items-center gap-1">
                                        <Sparkles className="w-2.5 h-2.5" /> +₹{p.bonusAmount} BONUS
                                    </span>
                                )}
                            </div>
                        </button>
                    ))}
                </div>
            </div>
        </div>

        {/* Right Col - Form */}
        <div className="space-y-10">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-[10px] uppercase font-bold tracking-widest mb-4">
                <Sparkles className="w-3 h-3" />
                Premium Experience
            </div>
            <h1 className="font-display font-black text-5xl md:text-7xl uppercase tracking-tighter text-foreground leading-[0.9]">
              Give The Gift<br />Of <span className="text-secondary">Speed</span>
            </h1>
            <p className="font-body text-muted-foreground mt-6 max-w-md text-lg leading-relaxed">
              Treat someone to the ultimate adrenaline rush. High Octane gift cards are valid for all activities, including Go-Karting and Paintball.
            </p>
          </div>

          <div className="space-y-6 max-w-md">
            <div className="bg-white border border-secondary/10 rounded-2xl p-6 relative overflow-hidden group shadow-md shadow-secondary/5">
                <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-secondary/30 to-transparent" />
                <h3 className="font-display text-[10px] uppercase tracking-[0.2em] text-foreground-muted font-black mb-4">Order Summary</h3>
                
                <div className="space-y-3">
                    <div className="flex justify-between items-center text-sm">
                        <span className="text-muted-foreground font-body">Amount to Pay</span>
                        <span className="text-foreground font-mono font-bold">₹{payAmount.toLocaleString("en-IN")}</span>
                    </div>
                    {bonusAmount > 0 && (
                        <div className="flex justify-between items-center text-sm">
                            <span className="text-success font-body flex items-center gap-2">
                                <Sparkles className="w-3.5 h-3.5" /> Bonus Value
                            </span>
                            <span className="text-success font-mono font-bold">+₹{bonusAmount.toLocaleString("en-IN")}</span>
                        </div>
                    )}
                    <div className="pt-3 border-t border-secondary/10 flex justify-between items-end">
                        <div className="flex flex-col">
                            <span className="text-[10px] uppercase font-black text-foreground-muted tracking-widest">Total Value</span>
                            <span className="text-xs text-foreground-muted">(Usable Credits)</span>
                        </div>
                        <span className="text-3xl font-stat font-black text-secondary">₹{totalBalance.toLocaleString("en-IN")}</span>
                    </div>
                </div>
            </div>

            <div className="space-y-5 pt-6 border-t border-border/10">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="font-display text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Your Name</Label>
                  <Input placeholder="Sender Name" className="h-12 bg-background-elevated/50 border-secondary/10 focus-visible:ring-secondary" value={form.purchasedByName} onChange={(e) => handleChange("purchasedByName", e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label className="font-display text-[10px] uppercase tracking-widest text-foreground-muted font-bold">Your Email</Label>
                  <input type="email" placeholder="sender@email.com" className="h-12 bg-background-elevated/50 border border-secondary/10 rounded-lg w-full px-4 text-sm focus:outline-none focus:ring-2 focus:ring-secondary/50" value={form.purchasedByEmail} onChange={(e) => handleChange("purchasedByEmail", e.target.value)} />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label className="font-display text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Your Phone</Label>
                  <Input placeholder="9876543210" className="h-12 bg-background-elevated/50 border-secondary/10 focus-visible:ring-secondary" value={form.purchasedByPhone} onChange={(e) => handleChange("purchasedByPhone", e.target.value)} />
                </div>
              </div>

              <div className="flex items-center space-x-2 py-2">
                <Checkbox 
                    id="gifting" 
                    checked={isGifting} 
                    onCheckedChange={(checked) => setIsGifting(!!checked)}
                />
                <Label htmlFor="gifting" className="font-display text-xs uppercase tracking-widest cursor-pointer font-bold">
                    This is a gift for someone else
                </Label>
              </div>

              {isGifting && (
                <motion.div 
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    className="grid grid-cols-1 md:grid-cols-2 gap-4"
                >
                    <div className="space-y-2">
                    <Label className="font-display text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Recipient Name</Label>
                    <Input placeholder="Recipient Name" className="h-12 bg-primary/5 border-primary/20 focus-visible:ring-primary shadow-sm" value={form.recipientName} onChange={(e) => handleChange("recipientName", e.target.value)} />
                    </div>
                    <div className="space-y-2">
                    <Label className="font-display text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Recipient Email</Label>
                    <Input type="email" placeholder="recipient@email.com" className="h-12 bg-primary/5 border-primary/20 focus-visible:ring-primary shadow-sm" value={form.recipientEmail} onChange={(e) => handleChange("recipientEmail", e.target.value)} />
                    </div>
                    <div className="space-y-2 md:col-span-2">
                    <Label className="font-display text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Recipient Phone</Label>
                    <Input placeholder="9876543210" className="h-12 bg-primary/5 border-primary/20 focus-visible:ring-primary shadow-sm" value={form.recipientPhone} onChange={(e) => handleChange("recipientPhone", e.target.value)} />
                    </div>
                </motion.div>
              )}

              <div className="space-y-2">
                <Label className="font-display text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Personal Message (Optional)</Label>
                <Textarea
                  placeholder="Enjoy the ride!"
                  value={form.personalMessage}
                  onChange={(e) => handleChange("personalMessage", e.target.value)}
                  className="bg-background-elevated/50 resize-none h-24"
                />
              </div>

              <div className="pt-4 flex flex-col gap-4">
                <Button
                    variant="glow"
                    size="xl"
                    className="w-full h-16 group relative overflow-hidden"
                    onClick={handlePurchase}
                    disabled={isProcessing}
                >
                    <div className="absolute inset-0 bg-white/10 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
                    {isProcessing ? (
                    <><Loader2 className="w-5 h-5 animate-spin mr-3" /> INITIALIZING...</>
                    ) : (
                    <span className="flex items-center gap-3">
                        PURCHASE PASS <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                    </span>
                    )}
                </Button>
                <div className="flex items-center justify-center gap-4 py-2 grayscale opacity-50">
                    <CreditCard className="w-4 h-4" />
                    <span className="text-[10px] font-display uppercase tracking-widest font-bold">Secure Payment via Razorpay</span>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
