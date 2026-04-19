"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, useMotionValue, useTransform, AnimatePresence } from "framer-motion";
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
import { InteractiveImageBentoGallery } from "@/components/ui/bento-gallery";
import { EventsPromo } from "@/components/sections/events-promo";

const DEFAULT_PRESETS = [
  { payAmount: 1000, bonusAmount: 0, label: "Starter", gradient: "from-coral-500 to-amber-500" },
  { payAmount: 1600, bonusAmount: 300, label: "Pro", gradient: "from-blue-500 to-cyan-500" },
  { payAmount: 2100, bonusAmount: 400, label: "Elite", gradient: "from-purple-500 to-pink-500" },
  { payAmount: 5000, bonusAmount: 3000, label: "Legend", gradient: "from-amber-400 to-yellow-600" },
];

const galleryImages = [
  {
    id: "gk-1",
    title: "High-Speed Go-Karting",
    desc: "Unleash your inner racer on our professionally designed high-speed circuit.",
    url: "/photos/go-karting/go-karting-1.jpg",
  },
  {
    id: "gk-2",
    title: "Pro-Racing Line",
    desc: "Master the corners and find the perfect line in our championship-grade karts.",
    url: "/photos/go-karting/go-karting-3.jpg",
  },
  {
    id: "gk-3",
    title: "Podium Finish",
    desc: "Celebrate your victory and push your limits in every heat.",
    url: "/photos/go-karting/go-karting-2.jpg",
  },
  {
    id: "arc-1",
    title: "Neon Gaming Zone",
    desc: "Immerse yourself in the latest arcade classics and cutting-edge simulators.",
    url: "/photos/arcade/arcade-3.png",
  },
  {
    id: "arc-2",
    title: "Legendary Arcades",
    desc: "From retro hits to prize redemption, there's a game for every skill level.",
    url: "/photos/arcade/arcade-2.png",
  },
  {
    id: "arc-3",
    title: "Simulated Thrills",
    desc: "Experience ultra-realistic racing and flight sims in our gaming arena.",
    url: "/photos/arcade/arcade-1.png",
  },
  {
    id: "bw-1",
    title: "Cosmic Bowling",
    desc: "Light up the night with our glow-in-the-dark paths and professional lanes.",
    url: "/photos/bowling/bowling-3.png",
  },
  {
    id: "bw-2",
    title: "The Strike Zone",
    desc: "Precision and power come together for the ultimate bowling showdown.",
    url: "/photos/bowling/bowling-2.png",
  },
  {
    id: "bw-3",
    title: "Perfect Frame",
    desc: "Celebrate every strike and spare in a vibrant, high-energy atmosphere.",
    url: "/photos/bowling/bowling-1.png",
  },
  {
    id: "bw-4",
    title: "Bowling Legends",
    desc: "Gather your squad and dominate the lanes in our premium bowling center.",
    url: "/photos/bowling/bowling-5.jpg",
  },
  {
    id: "bw-5",
    title: "Champion's Lane",
    desc: "Precision meets performance in our state-of-the-art bowling facility.",
    url: "/photos/bowling/bowling-4.jpg",
  },
  {
    id: "pb-1",
    title: "Tactical Paintball",
    desc: "Strategic team combat in our urban warfare inspired combat zones.",
    url: "/photos/paintball/paintball-1.png",
  },
  {
    id: "cn-1",
    title: "Carnival Magic",
    desc: "Classic charm meets modern thrills in our enchanting carnival park.",
    url: "/photos/carnival/carnival-2.png",
  },
  {
    id: "cn-2",
    title: "Whimsical Rides",
    desc: "From the Ferris wheel to high-speed swings, excitement awaits.",
    url: "/photos/carnival/carnival-3.jpg",
  },
  {
    id: "cn-3",
    title: "Festival Fun",
    desc: "Unforgettable memories and pure joy at our family-friendly carnival.",
    url: "/photos/carnival/carnival-1.png",
  },
];

export default function HomePage() {
  const [timeLeft, setTimeLeft] = React.useState(3600);
  const timelineRef = React.useRef<HTMLDivElement>(null);

  // --- GIFT CARD STATE ---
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

      <InteractiveImageBentoGallery 
        imageItems={galleryImages}
        title="High Octane Gallery"
        description="Explore the moments of pure adrenaline captured across our different activity zones."
      />

      {/* --- GIFT CARD CTA SECTION --- */}
      <section className="py-16 md:py-20 max-w-7xl mx-auto px-6 w-full relative z-10">
        <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />
        <TimelineContent
          as="div"
          animationNum={1}
          timelineRef={timelineRef}
          customVariants={revealVariants}
          className="rounded-none overflow-hidden relative shadow-2xl border border-secondary/10"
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
                <span className="bg-secondary/20 text-secondary border border-secondary/30 text-[11px] px-4 py-1.5 rounded-none font-bold inline-flex items-center gap-2">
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
                  className="bg-white/5 border border-white/10 rounded-none p-8 space-y-4 text-center"
                >
                  <div className="w-16 h-16 bg-success/20 rounded-none flex items-center justify-center mx-auto mb-4">
                    <CheckCircle2 className="w-8 h-8 text-success" />
                  </div>
                  <h3 className="font-display text-2xl text-white uppercase">Pass Purchased!</h3>
                  <p className="text-white/60 text-sm">Code: <span className="text-primary font-mono font-bold tracking-wider">{purchasedCode}</span></p>
                  <Button 
                    onClick={() => setPurchasedCode(null)}
                    variant="outline" 
                    className="border-white/10 text-white hover:bg-white/5"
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
                    className="w-full font-display tracking-widest text-xl h-16 shadow-xl transition-all group overflow-hidden relative"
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
                    "w-full aspect-[1.58/1] rounded-none shadow-2xl relative p-8 flex flex-col justify-between overflow-hidden border border-white/20 transition-all duration-700 bg-gradient-to-br",
                    currentPreset.gradient
                  )}
                >
                  <div className="absolute inset-0 bg-white/10 mix-blend-overlay rounded-none" />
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
                      Rupee{totalBalance.toLocaleString("en-IN")}
                    </h2>
                  </div>

                  <div className="flex justify-between items-end relative z-10" style={{ transform: "translateZ(20px)" }}>
                    <div className="flex flex-col">
                      <span className="text-[10px] text-white/50 font-black uppercase tracking-widest">Valid for 1 Year</span>
                      <span className="text-[12px] text-white font-bold">PAID: Rupee{payAmount}</span>
                    </div>
                    {bonusAmount > 0 && (
                      <div className="bg-white/20 backdrop-blur-md px-3 py-1 rounded-none border border-white/20">
                         <span className="text-[10px] text-white font-black">+Rupee{bonusAmount} BONUS</span>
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
                      "h-20 rounded-none flex flex-col items-start justify-center px-5 border transition-all relative overflow-hidden group",
                      payAmount === Number(p.payAmount)
                        ? "border-primary bg-primary/5 ring-1 ring-primary"
                        : "border-white/10 bg-white/5 hover:border-white/30"
                    )}
                  >
                    <div className={cn("absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity bg-gradient-to-br", p.gradient)} />
                    <span className="text-[10px] uppercase font-black text-white/40 mb-1 relative z-10">{p.label} Pass</span>
                    <div className="flex items-center gap-2 relative z-10">
                      <span className="text-lg font-mono font-black text-white">Rupee{p.payAmount}</span>
                      {Number(p.bonusAmount) > 0 && (
                        <span className="text-[10px] text-success font-black">+Rupee{p.bonusAmount}</span>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </TimelineContent>
      </section>

      <EventsPromo />

      {/* --- CTA BANNER --- */}
      <section className="py-16 md:py-20 bg-background text-center">
        <div className="max-w-7xl mx-auto px-6">
          <TimelineContent
            as="div"
            animationNum={9}
            timelineRef={timelineRef}
            customVariants={revealVariants}
            className="bg-foreground rounded-none py-20 px-8 relative overflow-hidden shadow-2xl"
          >
            <div className="absolute inset-0 sport-texture opacity-10" />
            <div className="absolute top-[-50%] right-[-10%] w-[800px] h-[800px] bg-secondary/15 blur-[100px] rounded-full pointer-events-none" />

            <div className="relative z-10 space-y-10">
              <span className="bg-white/10 text-white border border-white/20 text-xs px-5 py-2 rounded-none font-bold uppercase tracking-[0.2em] inline-flex">
                Ready to Race?
              </span>
              <h2 className="font-display text-6xl md:text-[7.5rem] text-white tracking-tightest uppercase leading-[0.85] font-black drop-shadow-2xl">
                BOOK YOUR <br className="md:hidden" /><span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-primary/80 to-primary/40">ADVENTURE</span>
              </h2>
              <p className="font-body text-white/70 max-w-2xl mx-auto text-xl leading-relaxed">
                Join 10,000+ thrill-seekers who have experienced the ultimate rush at High Octane. Secure your slot today.
              </p>
              <div className="flex flex-col sm:flex-row gap-6 justify-center pt-4">
                <Button
                  asChild
                  className="font-display text-xl h-20 shadow-2xl shadow-primary/30"
                >
                  <Link href="/activities" className="flex items-center gap-3">BOOK NOW <ArrowRight className="w-6 h-6" /></Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  className="border-white/20 text-white bg-white/5 hover:bg-white/10 font-display text-xl h-20 shadow-xl hover:-translate-y-1.5 transition-all duration-300"
                >
                  <Link href="/contact">CONTACT US</Link>
                </Button>
              </div>
            </div>
          </TimelineContent>
        </div>
      </section>
    </motion.div>
  );
}
