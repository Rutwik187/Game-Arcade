"use client";

import * as React from "react";
import { format } from "date-fns";
import {
  ShoppingCart,
  User,
  ShieldCheck,
  Trash2,
  ArrowLeft,
  Loader2,
  Ticket,
  Gift,
  Plus,
  Minus,
  Info,
  AlertTriangle,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import Script from "next/script";
import Link from "next/link";

import { env } from "@/lib/env";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useSession } from "@/lib/auth-client";

import { useCartStore } from "@/lib/store/useCartStore";
import { useCreateOrder } from "@/lib/hooks/use-orders";
import { useValidateGiftCard } from "@/lib/hooks/use-gift-cards";
import { useValidateCoupon } from "@/lib/hooks/use-coupons";
import { useCombos } from "@/lib/hooks/use-activities";
import { GIFT_CARD_RESTRICTIONS, comboHasGiftCardRestrictedActivity } from "@/lib/constants/gift-cards";
import type { ComboDTO } from "@/lib/combo-server";
import { createOrderSchema, type CreateOrderInput } from "@/lib/validations/order";

export default function CheckoutPage() {
  const cart = useCartStore();
  const router = useRouter();
  const { data: session } = useSession();
  const createOrder = useCreateOrder();

  const [isProcessing, setIsProcessing] = React.useState(false);
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [giftCardCode, setGiftCardCode] = React.useState("");
  const [couponInput, setCouponInput] = React.useState("");
  const [couponError, setCouponError] = React.useState("");

  const validateGiftCard = useValidateGiftCard();
  const validateCoupon = useValidateCoupon();
  const { data: combosList, isLoading: combosLoading } = useCombos();

  const isCartEmpty = cart.items.length === 0 && cart.comboItems.length === 0;

  const activitiesSubtotal = cart.items.reduce((sum, item) => sum + item.subtotal, 0);
  const combosSubtotal = cart.comboItems.reduce((sum, item) => sum + item.subtotal, 0);
  const cartSubtotal = activitiesSubtotal + combosSubtotal;

  const hasRestrictedActivities = 
    cart.items.some(item => (GIFT_CARD_RESTRICTIONS.nonApplicableTypes as readonly string[]).includes(item.activityType)) ||
    cart.comboItems.some(combo => combo.lines.some(l => (GIFT_CARD_RESTRICTIONS.nonApplicableTypes as readonly string[]).includes(l.activityType)));

  const subtotalAfterCoupon = Math.max(0, cartSubtotal - cart.couponDiscount);
  const giftApplicableSubtotal = cart.getGiftCardApplicableSubtotal();
  const giftApplicableAfterCoupon = Math.max(0, giftApplicableSubtotal - cart.couponDiscount);
  const effectiveGiftDiscount = Math.min(cart.giftCardDiscount, giftApplicableAfterCoupon);
  const totalPayable = Math.max(0, subtotalAfterCoupon - effectiveGiftDiscount);

  // Sync session guest info to cart store once on mount
  const hasSyncedSession = React.useRef(false);
  React.useEffect(() => {
    if (hasSyncedSession.current) return;
    if (session?.user) {
      hasSyncedSession.current = true;
      if (!cart.guest.email) {
        const [firstName = "", ...lastNameParts] = (session.user.name || "").split(" ");
        cart.setGuest({
          firstName,
          lastName: lastNameParts.join(" "),
          email: session.user.email || "",
          phone: "",
        });
      }
    }
  }, [session, cart]);

  const restrictedTypes = GIFT_CARD_RESTRICTIONS.nonApplicableTypes as readonly string[];
  const hasRestrictedItems = cart.items.some((item) => restrictedTypes.includes(item.activityType));

  const handleApplyCoupon = async () => {
    const code = couponInput.trim().toUpperCase();
    if (!code) return;
    setCouponError("");
    try {
      const res = (await validateCoupon.mutateAsync({
        code,
        orderAmount: cartSubtotal,
      })) as unknown as { discountAmount: number };
      cart.setCoupon(code, res.discountAmount);
      toast.success(`Coupon "${code}" applied! You save ₹${res.discountAmount}.`);
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Invalid coupon code";
      setCouponError(msg);
      toast.error(msg);
    }
  };

  const handleRemoveCoupon = () => {
    cart.setCoupon(null, 0);
    setCouponInput("");
    setCouponError("");
    toast.info("Coupon removed.");
  };

  const handleApplyGiftCard = async () => {
    if (!giftCardCode) return;

    const applicableSubtotal = cart.getGiftCardApplicableSubtotal();
    const applicableAfterCoupon = Math.max(0, applicableSubtotal - cart.couponDiscount);

    if (applicableAfterCoupon <= 0) {
      toast.error(
        hasRestrictedActivities
          ? GIFT_CARD_RESTRICTIONS.disclaimer
          : "Cart value after coupons is too low for gift card application."
      );
      return;
    }

    try {
      const res = (await validateGiftCard.mutateAsync({
        code: giftCardCode,
        amount: applicableAfterCoupon,
      })) as { remainingAmount: string | number };

      const discountToApply = Math.min(Number(res.remainingAmount), applicableAfterCoupon);
      cart.setGiftCard(giftCardCode, discountToApply);

      if (hasRestrictedActivities) {
        toast.info("Gift card applied to eligible activities only.");
      } else {
        toast.success("Gift card applied!");
      }
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Invalid gift card");
    }
  };

  const handleCheckout = async () => {
    if (!session) {
      toast.info("Please sign in to proceed with payment.");
      router.push("/login?redirect=/checkout");
      return;
    }

    if (isCartEmpty) {
      toast.error("Your cart is empty.");
      return;
    }
    if (!cart.guest.firstName || !cart.guest.email || !cart.guest.phone) {
      toast.error("Please provide guest details.");
      return;
    }

    setIsProcessing(true);
    try {
      const orderPayload = {
        items: cart.items.map((item) => ({
          activityId: item.activityId,
          pricingOptionId: item.pricingOptionId,
          bookingDate: format(item.date, "yyyy-MM-dd"),
          playerCount: item.players,
        })),
        combos: cart.comboItems.map((combo) => ({
          comboId: combo.comboId,
          bookingDate: format(combo.date, "yyyy-MM-dd"),
          playerCount: combo.playerCount,
        })),
        customerName: `${cart.guest.firstName} ${cart.guest.lastName}`.trim(),
        customerEmail: cart.guest.email,
        customerPhone: cart.guest.phone,
        couponCode: cart.couponCode || undefined,
        giftCardCode: cart.giftCardCode || undefined,
      };

      // Validate data using zod schema
      const validation = createOrderSchema.safeParse(orderPayload);
      if (!validation.success) {
        const newErrors: Record<string, string> = {};
        validation.error.issues.forEach((err) => {
          const path = err.path[0] as string;
          if (path === "customerEmail") newErrors.email = err.message;
          else if (path === "customerPhone") newErrors.phone = err.message;
          else if (path === "customerName") newErrors.firstName = err.message;
          else newErrors[path] = err.message;
        });
        setErrors(newErrors);
        toast.error("Please check the form for errors");
        return;
      }

      setErrors({});

      const orderRes = await createOrder.mutateAsync(orderPayload as CreateOrderInput);

      const { orderId, paymentAmount } = orderRes;

      // 2. Handle Zero Payment (Full Gift Card/Coupon)
      if (paymentAmount < 1) {
        const verifyRes = await fetch("/api/payments/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            orderId,
            isFullGiftCard: true,
          }),
        }).then(r => r.json());

        if (verifyRes.success) {
          toast.success("Order confirmed!");
          cart.clearCart();
          router.push(`/booking/confirmation?orderId=${orderId}`);
        } else {
          toast.error("Verification failed.");
        }
        return;
      }

      // 3. Initiate Razorpay Checkout
      const rzpOrderRes = await fetch("/api/payments/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId }),
      }).then(r => r.json());

      if (!rzpOrderRes.success) throw new Error(rzpOrderRes.error);
      const rzpOrder = rzpOrderRes.data;

      const options = {
        key: env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: rzpOrder.amount,
        currency: rzpOrder.currency,
        name: env.NEXT_PUBLIC_APP_NAME,
        description: "Booking Payment",
        order_id: rzpOrder.id,
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          try {
            const verifyRes = await fetch("/api/payments/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                orderId,
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
              }),
            }).then(r => r.json());

            if (verifyRes.success) {
              toast.success("Payment successful!");
              cart.clearCart();
              router.push(`/booking/confirmation?orderId=${orderId}`);
            } else {
              toast.error("Verification failed. Contact support.");
            }
          } catch {
            toast.error("Verification error");
          }
        },
        prefill: {
          name: `${cart.guest.firstName} ${cart.guest.lastName}`.trim(),
          email: cart.guest.email,
          contact: cart.guest.phone,
        },
        theme: { color: "#00BCD4" },
      };

      const RazorpayCtor = (window as unknown as { Razorpay: new (opts: object) => { open: () => void } }).Razorpay;
      const rzp = new RazorpayCtor(options);
      rzp.open();
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Checkout failed");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleGuestChange = (field: string, value: string) => {
    cart.setGuest({ ...cart.guest, [field]: value });
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };
  if (isCartEmpty) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 pt-24">
        <div className="w-20 h-20 rounded-full bg-secondary/10 flex items-center justify-center mb-6">
          <ShoppingCart className="w-10 h-10 text-secondary" />
        </div>
        <h1 className="font-display text-4xl uppercase font-black text-foreground mb-4">Your cart is empty</h1>
        <p className="text-muted-foreground text-center max-w-sm mb-10">
          Looks like you have not added any activities yet. Head over to our catalog to start your adventure.
        </p>
        <Button asChild variant="cta" className="h-14 px-10 font-display tracking-widest text-xs uppercase">
          <Link href="/activities">Browse Activities</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background relative pt-8 md:pt-16 pb-16 md:pb-20">
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <header className="mb-8 md:mb-12">
          <Link href="/activities" className="inline-flex items-center text-xs font-bold font-body text-muted-foreground hover:text-secondary uppercase tracking-widest transition-colors mb-4 group">
            <ArrowLeft className="w-3.5 h-3.5 mr-2 group-hover:-translate-x-1 transition-transform" />
            Continue Browsing
          </Link>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <h1 className="font-display font-black text-3xl sm:text-5xl md:text-7xl uppercase tracking-tighter text-foreground leading-none">
                CHECK<span className="text-secondary">OUT</span>
              </h1>
              <p className="font-body text-muted-foreground mt-3 max-w-md text-base">
                Review your selections and provide details to finalize your experience.
              </p>
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Column: Cart & Guest Details */}
          <div className="lg:col-span-8 space-y-12">
            {/* Cart / combo review */}
            <section>
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-secondary/10 flex items-center justify-center">
                    <ShoppingCart className="w-4 h-4 text-secondary" />
                  </div>
                  <h2 className="font-display text-xl uppercase font-black tracking-tight text-foreground">
                    Review Selections
                  </h2>
                </div>
                <Badge variant="outline" className="font-mono text-[10px] rounded-md py-1 border-secondary/20">
                    {cart.items.length + cart.comboItems.length} Items Selected
                </Badge>
              </div>

              <div className="space-y-8">
                {/* Individual Activities Section */}
                {cart.items.length > 0 && (
                  <div className="space-y-4">
                    <h3 className="text-xs font-black uppercase tracking-widest text-muted-foreground/60 mb-4 px-1">Individual Activities</h3>
                    <AnimatePresence>
                      {cart.items.map((item) => {
                        const isRestricted = restrictedTypes.includes(item.activityType);
                        return (
                          <motion.div
                            key={item.id}
                            layout
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.2 } }}
                            className={cn(
                              "group relative overflow-hidden rounded-xl border bg-card transition-all hover:border-secondary/30 hover:bg-secondary/[0.02]",
                              isRestricted && "border-amber-500/20"
                            )}
                          >
                            {isRestricted && (
                              <div className="absolute right-0 top-0 flex items-center gap-1.5 rounded-bl-xl border-b border-l border-amber-500/10 bg-amber-500/10 px-3 py-1 text-[9px] font-black uppercase tracking-widest text-amber-600">
                                <AlertTriangle className="h-2.5 w-2.5" /> Gift Card Locked
                              </div>
                            )}
                            <div className="flex flex-col justify-between gap-6 p-6 sm:flex-row sm:items-center">
                              <div className="flex gap-5">
                                <div>
                                  <h3 className="font-display text-xl font-black uppercase tracking-tight text-foreground">{item.activityName}</h3>
                                  <p className="mt-1 text-xs font-bold uppercase tracking-wider text-muted-foreground">{item.pricingLabel}</p>
                                  <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
                                    <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60">
                                      {format(new Date(item.date), "PPP")}
                                    </span>
                                    <span className="h-1 w-1 rounded-full bg-border" />
                                    <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60">{item.players} Guests</span>
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center justify-between gap-6 sm:justify-end sm:gap-10">
                                <div className="text-right">
                                  <p className="mb-1 text-xs font-bold uppercase tracking-widest text-muted-foreground">Subtotal</p>
                                  <p className="font-stat text-2xl font-black text-foreground">₹{item.subtotal}</p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => cart.removeItem(item.id)}
                                  className="group/btn flex h-12 w-12 items-center justify-center rounded-xl bg-destructive/5 text-destructive/40 transition-all hover:bg-destructive/10 hover:text-destructive"
                                  title="Remove item"
                                >
                                  <Trash2 className="h-5 w-5 transition-transform group-hover/btn:scale-110" />
                                </button>
                              </div>
                            </div>
                          </motion.div>
                        );
                      })}
                    </AnimatePresence>
                  </div>
                )}

                {/* Combo Bundles Section */}
                {cart.comboItems.length > 0 && (
                  <div className="space-y-4">
                    <h3 className="text-xs font-black uppercase tracking-widest text-muted-foreground/60 mb-4 px-1">Combo Bundles</h3>
                    <AnimatePresence>
                      {cart.comboItems.map((combo) => {
                        const isRestricted = combo.lines.some(l => 
                          (GIFT_CARD_RESTRICTIONS.nonApplicableTypes as readonly string[]).includes(l.activityType)
                        );
                        return (
                          <motion.div
                            key={combo.id}
                            layout
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.2 } }}
                            className={cn(
                              "group relative overflow-hidden rounded-xl border bg-card transition-all hover:border-secondary/30 hover:bg-secondary/[0.02]",
                              isRestricted && "border-amber-500/20"
                            )}
                          >
                            {isRestricted && (
                              <div className="absolute right-0 top-0 flex items-center gap-1.5 rounded-bl-xl border-b border-l border-amber-500/10 bg-amber-500/10 px-3 py-1 text-[9px] font-black uppercase tracking-widest text-amber-600">
                                <AlertTriangle className="h-2.5 w-2.5" /> Gift Card Locked
                              </div>
                            )}
                            <div className="p-6">
                              <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-start">
                                <div className="space-y-4 flex-1">
                                  <div>
                                    <h3 className="font-display text-xl font-black uppercase tracking-tight text-foreground">{combo.comboName}</h3>
                                    <ul className="mt-2 list-disc list-inside space-y-0.5">
                                      {combo.lines.map((l, i) => (
                                        <li key={i} className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground/80">
                                          {l.activityName} — {l.packageLabel}
                                        </li>
                                      ))}
                                    </ul>
                                  </div>

                                  <div className="flex flex-wrap items-center gap-6 pt-2">
                                    <div className="flex items-center gap-2">
                                      <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Guests</span>
                                      <div className="flex items-center rounded-md border border-border bg-background px-1">
                                        <Button
                                          type="button"
                                          variant="ghost"
                                          size="icon"
                                          className="h-8 w-8"
                                          onClick={() => cart.updateComboItemPlayers(combo.id, Math.max(1, combo.playerCount - 1))}
                                        >
                                          <Minus className="h-4 w-4" />
                                        </Button>
                                        <span className="font-stat w-8 text-center text-lg">{combo.playerCount}</span>
                                        <Button
                                          type="button"
                                          variant="ghost"
                                          size="icon"
                                          className="h-8 w-8"
                                          onClick={() => cart.updateComboItemPlayers(combo.id, Math.min(20, combo.playerCount + 1))}
                                        >
                                          <Plus className="h-4 w-4" />
                                        </Button>
                                      </div>
                                    </div>
                                    <div>
                                      <span className="mb-1 block text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Visit date</span>
                                      <input
                                        type="date"
                                        className="h-8 rounded-md border border-border px-2 font-mono text-xs bg-background"
                                        value={format(combo.date, "yyyy-MM-dd")}
                                        min={format(new Date(), "yyyy-MM-dd")}
                                        onChange={(e) => {
                                          const v = e.target.value;
                                          if (!v) return;
                                          cart.updateComboItemDate(combo.id, new Date(`${v}T12:00:00`));
                                        }}
                                      />
                                    </div>
                                  </div>
                                </div>

                                <div className="flex items-center justify-between gap-6 sm:justify-end sm:gap-10 sm:pt-1">
                                  <div className="text-right">
                                    <p className="mb-1 text-xs font-bold uppercase tracking-widest text-muted-foreground">Subtotal</p>
                                    <p className="font-stat text-2xl font-black text-foreground">₹{combo.subtotal}</p>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => cart.removeComboItem(combo.id)}
                                    className="group/btn flex h-12 w-12 items-center justify-center rounded-xl bg-destructive/5 text-destructive/40 transition-all hover:bg-destructive/10 hover:text-destructive"
                                    title="Remove combo"
                                  >
                                    <Trash2 className="h-5 w-5 transition-transform group-hover/btn:scale-110" />
                                  </button>
                                </div>
                              </div>
                            </div>
                          </motion.div>
                        );
                      })}
                    </AnimatePresence>
                  </div>
                )}
              </div>

              <div className="mt-12 flex justify-center">
                  <Button
                    asChild
                    variant="outline"
                    className="h-14 border-secondary/30 text-secondary hover:bg-secondary/5 hover:border-secondary transition-all duration-300 px-8 group font-display tracking-[0.2em] text-[10px] font-black uppercase"
                  >
                    <Link href="/activities" className="flex items-center gap-3">
                      <div className="w-6 h-6 rounded-full bg-secondary/10 flex items-center justify-center group-hover:bg-secondary group-hover:text-secondary-foreground transition-all duration-300">
                        <Plus className="w-3 h-3" />
                      </div>
                      Add More Activities
                    </Link>
                  </Button>
                </div>

            </section>

            {/* Guest Details Form */}
            <section className="bg-card text-card-foreground border rounded-xl p-5 sm:p-8 md:p-12">
              <div className="flex items-center gap-4 mb-10">
                <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center">
                  <User className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h2 className="font-display text-2xl uppercase font-black tracking-tight text-foreground">Guest Information</h2>
                  <p className="text-sm text-muted-foreground mt-1">Provide your details for booking confirmation.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                <div className="space-y-2.5">
                  <Label className="text-[10px] uppercase font-black tracking-widest text-muted-foreground ml-1 text-opacity-70">First Name</Label>
                  <Input
                    value={cart.guest.firstName}
                    onChange={(e) => handleGuestChange("firstName", e.target.value)}
                    placeholder="John"
                    className="h-14 transition-all"
                  />
                </div>
                <div className="space-y-2.5">
                  <Label className="text-[10px] uppercase font-black tracking-widest text-muted-foreground ml-1 text-opacity-70">Last Name</Label>
                  <Input
                    value={cart.guest.lastName}
                    onChange={(e) => handleGuestChange("lastName", e.target.value)}
                    placeholder="Doe"
                    className="h-14 transition-all"
                  />
                </div>
                <div className="space-y-2.5">
                  <Label className="text-[10px] uppercase font-black tracking-widest text-muted-foreground ml-1 text-opacity-70">Email Address</Label>
                  <Input
                    value={cart.guest.email}
                    onChange={(e) => handleGuestChange("email", e.target.value)}
                    placeholder="john@example.com"
                    type="email"
                    className={cn("h-14 transition-all", errors.email && "border-destructive focus-visible:ring-destructive")}
                  />
                  {errors.email && (
                    <p className="text-[10px] font-bold text-destructive uppercase tracking-widest ml-1 animate-in fade-in slide-in-from-top-1">
                      {errors.email}
                    </p>
                  )}
                </div>
                <div className="space-y-2.5">
                  <Label className="text-[10px] uppercase font-black tracking-widest text-muted-foreground ml-1 text-opacity-70">Phone Number</Label>
                  <Input
                    value={cart.guest.phone}
                    onChange={(e) => handleGuestChange("phone", e.target.value)}
                    placeholder="+91 86000 63778"
                    className={cn("h-14 transition-all", errors.phone && "border-destructive focus-visible:ring-destructive")}
                  />
                  {errors.phone && (
                    <p className="text-[10px] font-bold text-destructive uppercase tracking-widest ml-1 animate-in fade-in slide-in-from-top-1">
                      {errors.phone}
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-12 p-6  bg-secondary/[0.03] border border-secondary/10 flex items-start gap-4">
                <div className="w-8 h-8 rounded-full bg-secondary/10 flex items-center justify-center shrink-0 mt-1">
                  <ShieldCheck className="w-4 h-4 text-secondary" />
                </div>
                <div>
                  <h3 className="text-xs uppercase font-black text-foreground mb-1 mt-0.5 tracking-tight">Policies & Agreement</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    By proceeding with payment, you agree to our Terms of Service and Activity Safety Guidelines. An e-ticket will be sent to your email upon confirmation.
                  </p>
                </div>
              </div>
            </section>
          </div>

          {/* Right Column: Order Summary (Sidebar) */}
          <div className="lg:col-span-4 lg:sticky lg:top-24 space-y-6">
            <Card className="overflow-hidden">
              <div className="p-8 pb-4">
                <h3 className="font-display text-lg uppercase font-black tracking-[0.1em] text-foreground mb-8 flex items-center gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-secondary" />
                  Order Summary
                </h3>

                <div className="space-y-4">
                  <div className="flex justify-between items-center text-sm font-body">
                    <span className="text-muted-foreground uppercase tracking-widest font-bold text-[10px]">
                      Cart Subtotal
                    </span>
                    <span className="font-mono font-bold text-foreground">
                      ₹{cartSubtotal}
                    </span>
                  </div>

                  {cart.couponDiscount > 0 && (
                    <div className="flex justify-between items-center text-sm font-body">
                      <div className="flex items-center gap-2">
                        <span className="text-muted-foreground uppercase tracking-widest font-bold text-[10px]">Coupon Discount</span>
                        <Badge variant="outline" className="text-[8px] h-4 border-primary/40 text-primary uppercase font-black flex items-center gap-1">
                          <Ticket className="w-2 h-2" /> {cart.couponCode}
                        </Badge>
                      </div>
                      <span className="font-mono font-bold text-primary">-₹{cart.couponDiscount}</span>
                    </div>
                  )}

                  {cart.giftCardDiscount > 0 && (
                    <div className="flex justify-between items-center text-sm font-body">
                      <div className="flex items-center gap-2">
                        <span className="text-muted-foreground uppercase tracking-widest font-bold text-[10px]">Gift Card Applied</span>
                        <Badge variant="outline" className="text-[8px] h-4 border-success/40 text-success uppercase font-black flex items-center gap-1">
                          <Gift className="w-2 h-2" /> Applied
                        </Badge>
                      </div>
                      <span className="font-mono font-bold text-success">-₹{cart.giftCardDiscount}</span>
                    </div>
                  )}

                  <div className="h-px bg-border my-6" />

                  <div className="flex justify-between items-end">
                    <div>
                      <p className="text-[10px] text-muted-foreground uppercase font-black tracking-[0.2em] mb-1">Total Payable</p>
                      <p className="font-stat text-5xl font-black text-foreground leading-none">
                        ₹{totalPayable}
                    </p>
                    </div>
                    {totalPayable > 0 && (
                      <span className="text-[9px] text-muted-foreground font-bold uppercase tracking-widest mb-1.5">Inc. Taxes</span>
                    )}
                  </div>
                </div>
              </div>

              <div className="p-8 pt-0 mt-4">
                <Button
                  onClick={handleCheckout}
                  disabled={isProcessing}
                  size="lg"
                  className="w-full h-14 font-display tracking-widest text-sm font-black"
                >
                  {isProcessing ? (
                    <Loader2 className="w-5 h-5 animate-spin mr-3" />
                  ) : (
                    !session ? "LOGIN TO PAY" : "PROCEED TO PAY"
                  )}
                </Button>
                <p className="text-[9px] text-muted-foreground text-center mt-5 font-bold uppercase tracking-[0.2em]">
                  Powered by Razorpay Secure
                </p>
              </div>
            </Card>

            {/* Coupon Code */}
            <Card className="p-6">
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Ticket className="w-5 h-5 text-primary" />
                  <Label className="text-sm uppercase font-black tracking-widest text-primary">Have a Coupon?</Label>
                </div>

                {cart.couponCode ? (
                  <div className="flex items-center justify-between rounded-lg border border-primary/30 bg-primary/5 px-4 py-3 animate-in fade-in zoom-in-95 duration-300">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                        <Ticket className="w-4 h-4 text-primary" />
                      </div>
                      <div>
                        <p className="font-mono font-black text-sm text-foreground tracking-widest">{cart.couponCode}</p>
                        <p className="text-[10px] text-primary font-bold uppercase tracking-widest">-₹{cart.couponDiscount} saved</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleRemoveCoupon}
                      className="text-[10px] font-black uppercase tracking-widest text-destructive/70 hover:text-destructive transition-colors"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="flex flex-col sm:flex-row gap-3">
                      <Input
                        placeholder="ENTER PROMO CODE"
                        value={couponInput}
                        onChange={(e) => {
                          setCouponInput(e.target.value.toUpperCase());
                          setCouponError("");
                        }}
                        className={cn(
                          "h-14 font-display text-sm font-black uppercase tracking-widest",
                          couponError && "border-destructive focus-visible:ring-destructive"
                        )}
                      />
                      <Button
                        variant="outline"
                        onClick={handleApplyCoupon}
                        disabled={!couponInput.trim() || validateCoupon.isPending}
                        className="h-14 px-8 text-sm uppercase font-black border-primary/30 text-primary hover:bg-primary/5"
                      >
                        {validateCoupon.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Apply"}
                      </Button>
                    </div>
                    {couponError && (
                      <p className="text-[10px] font-bold text-destructive uppercase tracking-widest animate-in fade-in slide-in-from-top-1">
                        {couponError}
                      </p>
                    )}
                  </>
                )}
              </div>
            </Card>

            {/* Gift Cards */}
            <Card className="p-6">
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Gift className="w-5 h-5 text-secondary" />
                  <Label className="text-sm uppercase font-black tracking-widest text-secondary">Have a Gift Card?</Label>
                </div>

                {hasRestrictedActivities && (
                  <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-lg flex gap-3 items-start animate-in fade-in zoom-in-95 duration-300">
                    <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <p className="text-[10px] text-amber-700 font-bold uppercase tracking-wider leading-relaxed">
                      {GIFT_CARD_RESTRICTIONS.disclaimer}
                    </p>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row gap-3">
                  <Input
                    placeholder="ENTER CODE: GC-XXXX-XXXX"
                    value={giftCardCode}
                    onChange={(e) => setGiftCardCode(e.target.value.toUpperCase())}
                    className="h-14 font-display text-sm font-black uppercase tracking-widest"
                  />
                  <Button
                    variant="default"
                    onClick={handleApplyGiftCard}
                    disabled={!giftCardCode || validateGiftCard.isPending}
                    className="h-14 px-8 text-sm uppercase font-black"
                  >
                    Apply
                  </Button>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

