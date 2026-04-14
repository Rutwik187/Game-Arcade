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
import { useValidateCoupon } from "@/lib/hooks/use-coupons";
import { useValidateGiftCard } from "@/lib/hooks/use-gift-cards";

export default function CheckoutPage() {
  const cart = useCartStore();
  const router = useRouter();
  const { data: session } = useSession();
  const createOrder = useCreateOrder();
  
  const [isProcessing, setIsProcessing] = React.useState(false);
  const [couponCode, setCouponCode] = React.useState("");
  const [giftCardCode, setGiftCardCode] = React.useState("");
  
  const validateCoupon = useValidateCoupon();
  const validateGiftCard = useValidateGiftCard();

  // Sync session guest info to cart store once
  React.useEffect(() => {
    if (session?.user && !cart.guest.email) {
      const [firstName = "", ...lastNameParts] = (session.user.name || "").split(" ");
      cart.setGuest({
        firstName,
        lastName: lastNameParts.join(" "),
        email: session.user.email || "",
        phone: "",
      });
    }
  }, [session, cart]);

  const handleApplyCoupon = async () => {
    if (!couponCode) return;
    try {
      const res: any = await validateCoupon.mutateAsync({ 
        code: couponCode, 
        orderAmount: cart.getSubtotal() 
      });
      cart.setCoupon(couponCode, Number(res.discountAmount));
      toast.success("Coupon applied!");
    } catch (e: any) {
      toast.error(e.message || "Invalid coupon");
    }
  };

  const handleApplyGiftCard = async () => {
    if (!giftCardCode) return;
    try {
      const remainingTaxableAmount = cart.getSubtotal() - cart.couponDiscount;
      const res: any = await validateGiftCard.mutateAsync({ 
        code: giftCardCode, 
        amount: remainingTaxableAmount 
      });
      cart.setGiftCard(giftCardCode, Math.min(Number(res.remainingAmount), remainingTaxableAmount));
      toast.success("Gift card applied!");
    } catch (e: any) {
      toast.error(e.message || "Invalid gift card");
    }
  };

  const handleCheckout = async () => {
    if (cart.items.length === 0) {
      toast.error("Your cart is empty.");
      return;
    }
    if (!cart.guest.firstName || !cart.guest.email || !cart.guest.phone) {
      toast.error("Please provide guest details.");
      return;
    }

    setIsProcessing(true);
    try {
      // 1. Create Order and Payment in DB
      const orderRes = await createOrder.mutateAsync({
        items: cart.items.map(item => ({
          activityId: item.activityId,
          pricingOptionId: item.pricingOptionId,
          bookingDate: format(item.date, "yyyy-MM-dd"),
          playerCount: item.players,
        })),
        customerName: `${cart.guest.firstName} ${cart.guest.lastName}`.trim(),
        customerEmail: cart.guest.email,
        customerPhone: cart.guest.phone,
        couponCode: cart.couponCode || undefined,
        giftCardCode: cart.giftCardCode || undefined,
      });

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
        handler: async (response: any) => {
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
          } catch (e) {
            toast.error("Verification error");
          }
        },
        prefill: {
          name: `${cart.guest.firstName} ${cart.guest.lastName}`.trim(),
          email: cart.guest.email,
          contact: cart.guest.phone,
        },
        theme: { color: "#FF3D00" },
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.open();
    } catch (e: any) {
      toast.error(e.message || "Checkout failed");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleGuestChange = (field: string, value: string) =>
    cart.setGuest({ ...cart.guest, [field]: value });

  if (cart.items.length === 0) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 pt-24">
        <div className="w-20 h-20 rounded-full bg-secondary/10 flex items-center justify-center mb-6">
          <ShoppingCart className="w-10 h-10 text-secondary" />
        </div>
        <h1 className="font-display text-4xl uppercase font-black text-foreground mb-4">Your cart is empty</h1>
        <p className="text-muted-foreground text-center max-w-sm mb-10">
          Looks like you haven't added any activities yet. Head over to our catalog to start your adventure.
        </p>
        <Button asChild variant="cta" className="h-14 px-10 font-display tracking-widest text-xs uppercase">
          <Link href="/activities">Browse Activities</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background relative pt-24 pb-20">
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />

      <div className="max-w-7xl mx-auto px-6">
        <header className="mb-12">
          <Link href="/activities" className="inline-flex items-center text-xs font-bold font-body text-muted-foreground hover:text-secondary uppercase tracking-widest transition-colors mb-4 group">
            <ArrowLeft className="w-3.5 h-3.5 mr-2 group-hover:-translate-x-1 transition-transform" />
            Continue Browsing
          </Link>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <h1 className="font-display font-black text-5xl md:text-7xl uppercase tracking-tighter text-foreground leading-none">
                CHECK<span className="text-secondary">OUT</span>
              </h1>
              <p className="font-body text-muted-foreground mt-3 max-w-md text-base">
                Review your selections and provide details to finalize your experience.
              </p>
            </div>
            <div className="flex items-center gap-3 px-5 py-3 rounded-2xl bg-secondary/5 border border-secondary/10">
              <ShieldCheck className="w-5 h-5 text-secondary" />
              <div>
                <p className="font-display text-[10px] uppercase tracking-[0.2em] font-black text-foreground">Secure Checkout</p>
                <p className="font-body text-[10px] text-muted-foreground">SSL Encrypted Transaction</p>
              </div>
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Column: Cart & Guest Details */}
          <div className="lg:col-span-8 space-y-12">
            {/* Cart Items Review */}
            <section>
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-secondary/10 flex items-center justify-center">
                    <ShoppingCart className="w-4 h-4 text-secondary" />
                  </div>
                  <h2 className="font-display text-xl uppercase font-black tracking-tight text-foreground">Review Cart</h2>
                </div>
                <Badge variant="outline" className="font-mono text-[10px] rounded-md py-1 border-secondary/20">{cart.items.length} Items Selected</Badge>
              </div>

              <div className="space-y-4">
                <AnimatePresence>
                  {cart.items.map((item) => (
                    <motion.div
                      key={item.id}
                      layout
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.2 } }}
                      className="group bg-background-elevated/20 hover:bg-background-elevated/30 border border-border/10 rounded-[2rem] p-6 transition-all"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                        <div className="flex gap-5">
                          <div className="w-16 h-16 rounded-2xl bg-secondary/5 border border-secondary/10 flex items-center justify-center shrink-0">
                            <Rocket className="w-8 h-8 text-secondary/30" />
                          </div>
                          <div>
                            <h3 className="font-display text-xl uppercase font-black text-foreground tracking-tight">{item.activityName}</h3>
                            <p className="text-xs text-muted-foreground font-bold uppercase tracking-wider mt-1">{item.pricingLabel}</p>
                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2">
                              <span className="text-[10px] font-bold text-muted-foreground/60 uppercase tracking-widest">{format(new Date(item.date), "PPP")}</span>
                              <span className="w-1 h-1 rounded-full bg-border" />
                              <span className="text-[10px] font-bold text-muted-foreground/60 uppercase tracking-widest">{item.players} Guests</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center justify-between sm:justify-end gap-6 sm:gap-10">
                          <div className="text-right">
                            <p className="text-xs text-muted-foreground font-bold uppercase tracking-widest mb-1">Subtotal</p>
                            <p className="font-stat text-2xl font-black text-foreground">₹{item.subtotal}</p>
                          </div>
                          <button 
                            onClick={() => cart.removeItem(item.id)}
                            className="w-12 h-12 rounded-xl bg-destructive/5 hover:bg-destructive/10 text-destructive/40 hover:text-destructive flex items-center justify-center transition-all group/btn"
                            title="Remove item"
                          >
                            <Trash2 className="w-5 h-5 group-hover/btn:scale-110 transition-transform" />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>

              <div className="mt-8 flex justify-center">
                <Button asChild variant="ghost" className="text-xs font-black uppercase tracking-widest text-muted-foreground hover:text-secondary group">
                  <Link href="/activities" className="flex items-center gap-2">
                    <Plus className="w-3.5 h-3.5" />
                    Add More Activities
                  </Link>
                </Button>
              </div>
            </section>

            {/* Guest Details Form */}
            <section className="bg-background-elevated/10 border border-border/10 rounded-[2.5rem] p-8 md:p-12">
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
                    className="h-14 border-secondary/10 bg-background-elevated/5 focus:bg-background-elevated/10 rounded-2xl transition-all" 
                  />
                </div>
                <div className="space-y-2.5">
                  <Label className="text-[10px] uppercase font-black tracking-widest text-muted-foreground ml-1 text-opacity-70">Last Name</Label>
                  <Input 
                    value={cart.guest.lastName} 
                    onChange={(e) => handleGuestChange("lastName", e.target.value)} 
                    placeholder="Doe" 
                    className="h-14 border-secondary/10 bg-background-elevated/5 focus:bg-background-elevated/10 rounded-2xl transition-all" 
                  />
                </div>
                <div className="space-y-2.5">
                  <Label className="text-[10px] uppercase font-black tracking-widest text-muted-foreground ml-1 text-opacity-70">Email Address</Label>
                  <Input 
                    value={cart.guest.email} 
                    onChange={(e) => handleGuestChange("email", e.target.value)} 
                    placeholder="john@example.com" 
                    type="email" 
                    className="h-14 border-secondary/10 bg-background-elevated/5 focus:bg-background-elevated/10 rounded-2xl transition-all" 
                  />
                </div>
                <div className="space-y-2.5">
                  <Label className="text-[10px] uppercase font-black tracking-widest text-muted-foreground ml-1 text-opacity-70">Phone Number</Label>
                  <Input 
                    value={cart.guest.phone} 
                    onChange={(e) => handleGuestChange("phone", e.target.value)} 
                    placeholder="+91 98765 43210" 
                    className="h-14 border-secondary/10 bg-background-elevated/5 focus:bg-background-elevated/10 rounded-2xl transition-all" 
                  />
                </div>
              </div>

              <div className="mt-12 p-6 rounded-3xl bg-secondary/[0.03] border border-secondary/10 flex items-start gap-4">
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
            <Card className="rounded-[2.5rem] bg-foreground text-background overflow-hidden border-none shadow-2xl">
              <div className="p-8 pb-4">
                <h3 className="font-display text-lg uppercase font-black tracking-[0.1em] text-background mb-8 flex items-center gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-secondary" />
                  Order Summary
                </h3>
                
                <div className="space-y-4">
                  <div className="flex justify-between items-center text-sm font-body">
                    <span className="text-white/50 uppercase tracking-widest font-bold text-[10px]">Subtotal ({cart.items.length} items)</span>
                    <span className="font-mono font-bold text-white">₹{cart.getSubtotal()}</span>
                  </div>
                  
                  {cart.couponDiscount > 0 && (
                    <div className="flex justify-between items-center text-sm font-body">
                      <div className="flex items-center gap-2">
                        <span className="text-white/50 uppercase tracking-widest font-bold text-[10px]">Coupon Discount</span>
                        <Badge variant="outline" className="text-[8px] h-4 border-primary/40 text-primary-light uppercase font-black flex items-center gap-1">
                          <Ticket className="w-2 h-2" /> {cart.couponCode}
                        </Badge>
                      </div>
                      <span className="font-mono font-bold text-primary-light">-₹{cart.couponDiscount}</span>
                    </div>
                  )}

                  {cart.giftCardDiscount > 0 && (
                    <div className="flex justify-between items-center text-sm font-body">
                      <div className="flex items-center gap-2">
                        <span className="text-white/50 uppercase tracking-widest font-bold text-[10px]">Gift Card Applied</span>
                        <Badge variant="outline" className="text-[8px] h-4 border-success/40 text-success uppercase font-black flex items-center gap-1">
                          <Gift className="w-2 h-2" /> Applied
                        </Badge>
                      </div>
                      <span className="font-mono font-bold text-success">-₹{cart.giftCardDiscount}</span>
                    </div>
                  )}

                  <div className="h-px bg-white/10 my-6" />

                  <div className="flex justify-between items-end">
                    <div>
                      <p className="text-[10px] text-white/40 uppercase font-black tracking-[0.2em] mb-1">Total Payable</p>
                      <p className="font-stat text-5xl font-black text-white leading-none">₹{cart.getTotal()}</p>
                    </div>
                    {cart.getTotal() > 0 && <span className="text-[9px] text-white/30 font-bold uppercase tracking-widest mb-1.5">Inc. Taxes</span>}
                  </div>
                </div>
              </div>

              <div className="p-8 pt-0 mt-4">
                <Button
                  onClick={handleCheckout}
                  disabled={isProcessing}
                  className="w-full h-18 bg-primary hover:bg-primary/90 text-white font-display tracking-[0.15em] text-sm font-black rounded-2xl shadow-xl transition-all transform hover:-translate-y-1 active:scale-95 disabled:opacity-50 disabled:translate-y-0"
                >
                  {isProcessing ? (
                    <Loader2 className="w-5 h-5 animate-spin mr-3" />
                  ) : (
                    "PROCEED TO PAY"
                  )}
                </Button>
                <p className="text-[9px] text-white/30 text-center mt-5 font-bold uppercase tracking-[0.2em]">
                  Powered by Razorpay Secure
                </p>
              </div>
            </Card>

            {/* Promo Codes & Gift Cards */}
            <Card className="rounded-[2rem] border border-border/10 bg-background-elevated/5 p-6 space-y-6">
              <div className="space-y-3">
                <Label className="text-[10px] uppercase font-black tracking-widest text-muted-foreground ml-1">Promo Code</Label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Ticket className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/40" />
                    <Input 
                      placeholder="OCTANE50" 
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                      className="h-11 pl-10 border-border/10 bg-background text-[10px] font-black uppercase tracking-widest rounded-xl transition-all focus:border-secondary/30"
                    />
                  </div>
                  <Button 
                    variant="outline" 
                    onClick={handleApplyCoupon}
                    disabled={!couponCode || validateCoupon.isPending}
                    className="h-11 px-5 text-[10px] uppercase font-black border-secondary/20 hover:bg-secondary/5 rounded-xl"
                  >
                    Apply
                  </Button>
                </div>
              </div>

              <div className="h-px bg-border/5" />

              <div className="space-y-3">
                <Label className="text-[10px] uppercase font-black tracking-widest text-muted-foreground ml-1">Gift Card</Label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Gift className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/40" />
                    <Input 
                      placeholder="GC-XXXX-XXXX" 
                      value={giftCardCode}
                      onChange={(e) => setGiftCardCode(e.target.value.toUpperCase())}
                      className="h-11 pl-10 border-border/10 bg-background text-[10px] font-black uppercase tracking-widest rounded-xl transition-all focus:border-secondary/30"
                    />
                  </div>
                  <Button 
                    variant="outline" 
                    onClick={handleApplyGiftCard}
                    disabled={!giftCardCode || validateGiftCard.isPending}
                    className="h-11 px-5 text-[10px] uppercase font-black border-secondary/20 hover:bg-secondary/5 rounded-xl"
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

function Rocket(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.95.12-3.5-.5-4.5l-2.5 1.5Z" />
      <path d="M11.5 4.5 10 7a13.3 13.3 0 0 1-5 4C4 11 1 12 1 12s.5 1 1 1 2.5.5 2.5.5c4 0 4.5-1 5-2l2-4 1-1Z" />
      <path d="M2.5 2.5s2.5 1.5 3.5 3.5L5 9.5 2.5 2.5Z" />
      <path d="M12.5 10.5c1.5 1.5 4 1 5-2.5 1-3.5 5.5-5 5.5-5s-1.5 4.5-5 5.5c-3.5 1-4 3.5-2.5 5l-4-4.5Z" />
      <path d="m15.5 15.5-4 4.5c-1.5-1.5-1-4 2.5-5 3.5-1 5-5.5 5-5.5s1.5 4.5 5 5.5c3.5 1 1 3.5-2.5 5l-6-4.5Z" />
    </svg>
  );
}
