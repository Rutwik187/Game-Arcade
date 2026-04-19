"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { Star, Target, ShieldCheck, Flag, ArrowRight, Gift, Sparkles, ChevronRight, Loader2, CreditCard, CheckCircle2, Copy } from "lucide-react";
import Script from "next/script";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { HeroSection } from "@/components/sections/hero";
import { TimelineContent } from "@/components/ui/timeline-animation";
import { usePurchaseGiftCard, useVerifyGiftCardPayment, useGiftCardBonusConfigs } from "@/lib/hooks/use-gift-cards";
import { env } from "@/lib/env";
import { useSession } from "@/lib/auth-client";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import { useMotionValue, useTransform, AnimatePresence } from "framer-motion";

const DEFAULT_PRESETS = [
  { payAmount: 1000, bonusAmount: 0, label: "Starter", gradient: "from-coral-500 to-amber-500" },
  { payAmount: 1600, bonusAmount: 300, label: "Pro", gradient: "from-blue-500 to-cyan-500" },
  { payAmount: 2100, bonusAmount: 400, label: "Elite", gradient: "from-purple-500 to-pink-500" },
  { payAmount: 5000, bonusAmount: 3000, label: "Legend", gradient: "from-amber-400 to-yellow-600" },
];

export default function HomePage() {
  const [timeLeft, setTimeLeft] = React.useState(3600);
  const timelineRef = React.useRef<HTMLDivElement>(null);

  // ─── GIFT CARD STATE ───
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
  const purchaseMutation = usePurchaseGiftCard();
  const verifyMutation = useVerifyGiftCardPayment();
  const { data: configsData } = useGiftCardBonusConfigs();

  const configs = (configsData as any)?.data || DEFAULT_PRESETS;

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

  const handlePresetSelect = (p: any) => {
    setPayAmount(Number(p.payAmount));
    setBonusAmount(Number(p.bonusAmount));
  };

  const totalBalance = payAmount + bonusAmount;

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
    if (!form.purchasedByName || !form.purchasedByEmail || !form.purchasedByPhone) {
      toast.error("Please fill in all your details.");
      return;
    }
    if (isGifting && (!form.recipientName || !form.recipientEmail)) {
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
        amount: payAmount,
        ...form,
      });

      const options = {
        key: env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: order.amount,
        currency: order.currency,
        name: env.NEXT_PUBLIC_APP_NAME,
        description: `Gift Card for ${form.recipientName || form.purchasedByName} (Balance: ₹${totalBalance})`,
        order_id: order.id,
        handler: async (response: any) => {
          setIsProcessing(true);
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
            toast.error(e.message || "Verification failed.");
          } finally {
            setIsProcessing(false);
          }
        },
        prefill: {
          name: form.purchasedByName,
          email: form.purchasedByEmail,
          contact: form.purchasedByPhone,
        },
        theme: { color: "#2563EB" },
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

  const currentPreset = configs.find((p: any) => Number(p.payAmount) === payAmount) || { gradient: "from-blue-600 to-indigo-600", label: "Custom" };

  React.useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, "0");
    const s = (seconds % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  const revealVariants = {
    visible: (i: number) => ({
      y: 0,
      opacity: 1,
      filter: "blur(0px)",
      transition: { delay: i * 0.15, duration: 0.6, ease: "easeOut" },
    }),
    hidden: { filter: "blur(10px)", y: 20, opacity: 0 },
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="flex flex-col w-full bg-background relative"
      ref={timelineRef}
    >
      <HeroSection />

      {/* ── GIFT CARD CTA SECTION ── */}
      <section className="py-32 max-w-7xl mx-auto px-6 w-full relative z-10">
        <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />
        <TimelineContent
          as="div"
          animationNum={1}
          timelineRef={timelineRef}
          customVariants={revealVariants}
          className="rounded-[3rem] overflow-hidden relative shadow-2xl border border-secondary/10"
          style={{
            background: "linear-gradient(135deg, #0A1220 0%, #101C2E 60%, #0E1A28 100%)"
          }}
        >
          {/* Pattern overlay */}
          <div className="absolute inset-0 sport-texture opacity-30 pointer-events-none" />

          {/* Blue glow accent */}
          <div
            className="absolute -right-20 -top-20 w-[600px] h-[600px] bg-secondary/15 blur-[120px] rounded-full pointer-events-none"
          />

          <div className="relative z-10 p-10 md:p-20 flex flex-col lg:flex-row gap-16 items-center">
            {/* Left Col: Info & Form */}
            <div className="flex-1 space-y-8">
              <div className="space-y-4">
                <span className="bg-secondary/20 text-secondary border border-secondary/30 text-[11px] px-4 py-1.5 rounded-full font-bold inline-flex items-center gap-2">
                  <Sparkles className="w-3 h-3" /> Limited Time Bonus Credits
                </span>
                <h2 className="font-display text-6xl md:text-[7rem] text-white leading-[0.9] font-black uppercase tracking-tight">
                  Gift the <br /><span className="text-secondary">Thrill</span>
                </h2>
                <p className="font-body text-white/60 max-w-lg text-lg leading-relaxed">
                  Fuel their adrenaline with an Octane Gift Pass. Valid for Go-Karting, Bowling, and Paintball. Instant delivery, infinite excitement.
                </p>
              </div>

              {purchasedCode ? (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-white/5 border border-white/10 rounded-3xl p-8 space-y-4 text-center"
                >
                  <div className="w-16 h-16 bg-success/20 rounded-full flex items-center justify-center mx-auto mb-4">
                    <CheckCircle2 className="w-8 h-8 text-success" />
                  </div>
                  <h3 className="font-display text-2xl text-white uppercase">Pass Purchased!</h3>
                  <p className="text-white/60 text-sm">Code: <span className="text-primary font-mono font-bold tracking-wider">{purchasedCode}</span></p>
                  <Button 
                    onClick={() => setPurchasedCode(null)}
                    variant="outline" 
                    className="border-white/10 text-white hover:bg-white/5 rounded-2xl"
                  >
                    BUY ANOTHER
                  </Button>
                </motion.div>
              ) : (
                <div className="space-y-6 max-w-md">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-[10px] uppercase font-bold tracking-widest text-white/40">Your Name</Label>
                      <Input 
                        placeholder="Sender Name" 
                        value={form.purchasedByName}
                        onChange={(e) => handleChange("purchasedByName", e.target.value)}
                        className="bg-white/5 border-white/10 h-12 text-white placeholder:text-white/20" 
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] uppercase font-bold tracking-widest text-white/40">Your Email</Label>
                      <Input 
                        type="email"
                        placeholder="sender@email.com" 
                        value={form.purchasedByEmail}
                        onChange={(e) => handleChange("purchasedByEmail", e.target.value)}
                        className="bg-white/5 border-white/10 h-12 text-white placeholder:text-white/20" 
                      />
                    </div>
                    <div className="col-span-2 space-y-2">
                      <Label className="text-[10px] uppercase font-bold tracking-widest text-white/40">Your Phone</Label>
                      <Input 
                        type="tel"
                        placeholder="Sender Phone" 
                        value={form.purchasedByPhone}
                        onChange={(e) => handleChange("purchasedByPhone", e.target.value)}
                        className="bg-white/5 border-white/10 h-12 text-white placeholder:text-white/20" 
                      />
                    </div>
                  </div>

                  <div className="flex items-center space-x-2 py-1">
                    <Checkbox 
                      id="home-gifting" 
                      checked={isGifting}
                      onCheckedChange={(checked) => setIsGifting(!!checked)}
                      className="border-white/20 data-[state=checked]:bg-primary"
                    />
                    <Label htmlFor="home-gifting" className="text-xs uppercase font-bold tracking-widest text-white/60 cursor-pointer">
                      Send as a gift to someone else
                    </Label>
                  </div>

                  <AnimatePresence>
                    {isGifting && (
                      <motion.div 
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="grid grid-cols-2 gap-4 overflow-hidden"
                      >
                        <div className="space-y-2 pt-2">
                          <Label className="text-[10px] uppercase font-bold tracking-widest text-white/40">Recipient Email</Label>
                          <Input 
                            type="email"
                            placeholder="recipient@email.com" 
                            value={form.recipientEmail}
                            onChange={(e) => handleChange("recipientEmail", e.target.value)}
                            className="bg-secondary/5 border-secondary/20 h-12 text-white placeholder:text-white/20" 
                          />
                        </div>
                        <div className="space-y-2 pt-2">
                          <Label className="text-[10px] uppercase font-bold tracking-widest text-white/40">Recipient Name</Label>
                          <Input 
                            placeholder="Recipient Name" 
                            value={form.recipientName}
                            onChange={(e) => handleChange("recipientName", e.target.value)}
                            className="bg-secondary/5 border-secondary/20 h-12 text-white placeholder:text-white/20" 
                          />
                        </div>
                        <div className="col-span-2 space-y-2 pt-2">
                          <Label className="text-[10px] uppercase font-bold tracking-widest text-white/40">Recipient Phone (Optional)</Label>
                          <Input 
                            type="tel"
                            placeholder="Recipient Phone" 
                            value={form.recipientPhone}
                            onChange={(e) => handleChange("recipientPhone", e.target.value)}
                            className="bg-secondary/5 border-secondary/20 h-12 text-white placeholder:text-white/20" 
                          />
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <Button
                    onClick={handlePurchase}
                    disabled={isProcessing}
                    className="w-full bg-primary hover:bg-primary/90 text-white font-display tracking-widest text-xl h-16 rounded-2xl shadow-xl transition-all group overflow-hidden relative"
                  >
                    {isProcessing ? (
                      <Loader2 className="w-6 h-6 animate-spin" />
                    ) : (
                      <>
                        <span className="relative z-10 flex items-center gap-3">GET THIS PASS <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" /></span>
                        <div className="absolute inset-0 bg-white/10 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
                      </>
                    )}
                  </Button>
                </div>
              )}
            </div>

            {/* Right Col: 3D Preview & Selector */}
            <div className="w-full lg:max-w-[420px] space-y-8">
              {/* 3D Card Preview */}
              <div 
                className="perspective-1000 flex justify-center items-center h-[280px]"
                onMouseMove={handleMouseMove}
                onMouseLeave={handleMouseLeave}
              >
                <motion.div
                  style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
                  className={cn(
                    "w-full aspect-[1.58/1] rounded-3xl shadow-2xl relative p-8 flex flex-col justify-between overflow-hidden border border-white/20 transition-all duration-700 bg-gradient-to-br",
                    currentPreset.gradient
                  )}
                >
                  <div className="absolute inset-0 bg-white/10 mix-blend-overlay rounded-3xl" />
                  <div className="absolute top-0 right-0 w-32 h-full bg-white/20 skew-x-12 translate-x-16 blur-xl pointer-events-none" />
                  
                  <div className="flex justify-between items-start relative z-10" style={{ transform: "translateZ(30px)" }}>
                    <span className="font-display text-2xl font-black text-white uppercase tracking-tighter">OCTANE</span>
                    <Gift className="w-8 h-8 text-white/80" />
                  </div>

                  <div className="relative z-10" style={{ transform: "translateZ(50px)" }}>
                    <p className="font-display text-[10px] uppercase tracking-[0.3em] text-white/60 mb-1 font-black">
                      {currentPreset.label} PASS
                    </p>
                    <h2 className="font-stat text-6xl font-black text-white drop-shadow-2xl">
                      ₹{totalBalance.toLocaleString("en-IN")}
                    </h2>
                  </div>

                  <div className="flex justify-between items-end relative z-10" style={{ transform: "translateZ(20px)" }}>
                    <div className="flex flex-col">
                      <span className="text-[10px] text-white/50 font-black uppercase tracking-widest">Valid for 1 Year</span>
                      <span className="text-[12px] text-white font-bold">PAID: ₹{payAmount}</span>
                    </div>
                    {bonusAmount > 0 && (
                      <div className="bg-white/20 backdrop-blur-md px-3 py-1 rounded-lg border border-white/20">
                         <span className="text-[10px] text-white font-black">+₹{bonusAmount} BONUS</span>
                      </div>
                    )}
                  </div>
                </motion.div>
              </div>

              {/* Tier Selector */}
              <div className="grid grid-cols-2 gap-3">
                {configs.map((p: any) => (
                  <button
                    key={p.id || p.payAmount}
                    onClick={() => handlePresetSelect(p)}
                    className={cn(
                      "h-20 rounded-2xl flex flex-col items-start justify-center px-5 border transition-all relative overflow-hidden group",
                      payAmount === Number(p.payAmount)
                        ? "border-primary bg-primary/5 ring-1 ring-primary"
                        : "border-white/10 bg-white/5 hover:border-white/30"
                    )}
                  >
                    <div className={cn("absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity bg-gradient-to-br", p.gradient)} />
                    <span className="text-[10px] uppercase font-black text-white/40 mb-1 relative z-10">{p.label}</span>
                    <div className="flex items-center gap-2 relative z-10">
                      <span className="text-lg font-mono font-black text-white">₹{p.payAmount}</span>
                      {Number(p.bonusAmount) > 0 && (
                        <span className="text-[10px] text-success font-black">+₹{p.bonusAmount}</span>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </TimelineContent>
      </section>

      {/* ── WHY CHOOSE US (Editorial Bento Layout) ── */}
      <section className="py-32 bg-background-secondary relative overflow-hidden border-y border-border/40">
        {/* Abstract light sky aesthetic */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-secondary/5 via-background-secondary to-background-secondary pointer-events-none" />
        <div className="absolute inset-0 sport-texture opacity-[0.03] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="flex flex-col md:flex-row gap-12 justify-between items-end mb-16">
            <div className="space-y-6 max-w-2xl">
              <TimelineContent as="div" animationNum={2} timelineRef={timelineRef} customVariants={revealVariants}>
                <span className="badge-sport badge-navy mb-3 inline-flex">
                  🛡️ The High Octane Standard
                </span>
              </TimelineContent>
              <TimelineContent as="h2" animationNum={3} timelineRef={timelineRef} customVariants={revealVariants} className="font-display text-5xl md:text-[7.5rem] text-foreground tracking-tightest uppercase leading-[0.85] font-black">
                ENGINEERED FOR <br className="hidden md:block" />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-secondary to-secondary/40">ADRENALINE</span>
              </TimelineContent>
            </div>
            <TimelineContent as="p" animationNum={4} timelineRef={timelineRef} customVariants={revealVariants} className="font-body text-foreground-muted text-lg md:max-w-sm leading-relaxed mb-2">
              We don't do basic. Every track, lane, and combat zone is meticulously crafted to deliver a pulse-pounding, professional-grade experience.
            </TimelineContent>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 auto-rows-[280px]">
            {/* Bento Block 1 - Large Visual */}
            <TimelineContent
              as="div"
              animationNum={5}
              timelineRef={timelineRef}
              customVariants={revealVariants}
              className="lg:col-span-8 row-span-2 relative rounded-[2rem] overflow-hidden group shadow-2xl bg-black"
            >
              <Image
                src="https://images.unsplash.com/photo-1552820728-8b83bb6b773f?q=80&w=2600&auto=format&fit=crop"
                alt="Premium Go-Karting Track"
                fill
                className="object-cover opacity-60 group-hover:opacity-80 group-hover:scale-105 transition-all duration-700 ease-in-out mix-blend-luminosity hover:mix-blend-normal"
                unoptimized
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent opacity-80" />

              <div className="absolute bottom-10 left-10 right-10">
                <div className="w-16 h-16 rounded-full bg-primary/20 backdrop-blur-md flex items-center justify-center border border-primary/30 mb-6">
                  <ShieldCheck className="w-8 h-8 text-primary" />
                </div>
                <h3 className="font-display text-4xl uppercase tracking-wide text-white mb-2">Championship Grade Gear</h3>
                <p className="font-body text-lg text-white/70 max-w-xl">
                  From Birel ART karts to pro-tier laser tag vests, our equipment is sourced strictly from industry-leading manufacturers for zero-compromise performance.
                </p>
              </div>
            </TimelineContent>

            {/* Bento Block 2 - Small Upper */}
            <TimelineContent
              as="div"
              animationNum={6}
              timelineRef={timelineRef}
              customVariants={revealVariants}
              className="lg:col-span-4 row-span-1 relative rounded-[2rem] p-8 border border-secondary/10 bg-white/60 backdrop-blur-xl flex flex-col justify-between hover:bg-white/90 transition-colors shadow-sm"
            >
              <div className="flex justify-between items-start">
                <Flag className="w-8 h-8 text-secondary" />
                <span className="text-secondary/10 font-display text-5xl leading-none font-bold">02</span>
              </div>
              <div>
                <h3 className="font-display text-2xl uppercase tracking-wide text-foreground mb-2">Pro-Level Track Masters</h3>
                <p className="font-body text-sm text-foreground-muted">
                  Trained pit-crews and safety officials managing the chaos, ensuring you push the limits safely.
                </p>
              </div>
            </TimelineContent>

            {/* Bento Block 3 - Small Lower with Blue Accent */}
            <TimelineContent
              as="div"
              animationNum={7}
              timelineRef={timelineRef}
              customVariants={revealVariants}
              className="lg:col-span-4 row-span-1 relative rounded-[2rem] p-8 overflow-hidden group border border-blue-500/30"
            >
              <div className="absolute inset-0 bg-primary/20 group-hover:bg-primary/30 transition-colors" />
              <div className="absolute -right-20 -bottom-20 w-64 h-64 bg-blue-500 blur-[80px] rounded-full opacity-40 group-hover:scale-150 transition-transform duration-700 pointer-events-none" />

              <div className="relative z-10 flex flex-col justify-between h-full">
                <div className="flex justify-between items-start">
                  <Target className="w-8 h-8 text-white" />
                  <span className="text-white/20 font-display text-5xl leading-none font-bold">03</span>
                </div>
                <div>
                  <h3 className="font-display text-2xl uppercase tracking-wide text-white mb-2">Zero Friction Booking</h3>
                  <p className="font-body text-sm text-white/70">
                    Skip the lines entirely. Real-time availability, instant slot locking, and seamless check-in on arrival.
                  </p>
                </div>
              </div>
            </TimelineContent>
          </div>
        </div>
      </section>



      {/* ── CTA BANNER ── */}
      <section className="py-32 bg-background">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <TimelineContent
            as="div"
            animationNum={9}
            timelineRef={timelineRef}
            customVariants={revealVariants}
            className="bg-foreground rounded-[3rem] py-20 px-8 relative overflow-hidden shadow-2xl"
          >
            <div className="absolute inset-0 sport-texture opacity-10" />
            <div className="absolute top-[-50%] right-[-10%] w-[800px] h-[800px] bg-secondary/15 blur-[100px] rounded-full pointer-events-none" />

            <div className="relative z-10 space-y-10">
              <span className="bg-white/10 text-white border border-white/20 text-xs px-5 py-2 rounded-full font-bold uppercase tracking-[0.2em] inline-flex">
                🏁 Ready to Race?
              </span>
              <h2 className="font-display text-6xl md:text-[7.5rem] text-white tracking-tightest uppercase leading-[0.85] font-black drop-shadow-2xl">
                BOOK YOUR <br className="md:hidden" /><span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-primary/80 to-primary/40">ADVENTURE</span>
              </h2>
              <p className="font-body text-white/70 max-w-2xl mx-auto text-xl leading-relaxed">
                Join 10,000+ thrill-seekers who&apos;ve experienced the ultimate rush at High Octane. Secure your slot today.
              </p>
              <div className="flex flex-col sm:flex-row gap-6 justify-center pt-4">
                <Button
                  asChild
                  className="bg-primary text-white hover:brightness-110 font-display text-xl px-14 h-20 rounded-2xl shadow-2xl shadow-primary/30"
                >
                  <Link href="/activities" className="flex items-center gap-3">BOOK NOW <ArrowRight className="w-6 h-6" /></Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  className="border-white/20 text-white bg-white/5 hover:bg-white/10 font-display text-xl px-14 h-20 rounded-2xl shadow-xl hover:-translate-y-1.5 transition-all duration-300"
                >
                  <Link href="/activities">EXPLORE ACTIVITIES</Link>
                </Button>
              </div>
            </div>
          </TimelineContent>
        </div>
      </section>
    </motion.div>
  );
}
