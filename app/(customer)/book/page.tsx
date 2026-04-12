"use client";

import * as React from "react";
import { format, parseISO } from "date-fns";
import { CalendarIcon, Minus, Plus, Loader2, CheckCircle2, ShoppingCart, User, CreditCard } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import Script from "next/script";

import { env } from "@/lib/env";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { StepIndicator } from "@/components/booking/step-indicator";
import { useSession } from "@/lib/auth-client";

import { useBookingStore } from "@/lib/store/useBookingStore";
import { useActivities } from "@/lib/hooks/use-activities";
import { useActivityPricing } from "@/lib/hooks/use-pricing";
import { useCreateBooking } from "@/lib/hooks/use-bookings";
import { useValidateGiftCard } from "@/lib/hooks/use-gift-cards";

const STEPS = ["Booking Summary", "Guest Details & Payment"];

function BookingForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [currentStep, setCurrentStep] = React.useState(1);
  const [direction, setDirection] = React.useState(0);

  // Global Store
  const {
    activityId: storeActivityId,
    date: storeDate,
    pricingOptionId: storePricingOptionId,
    players: storePlayers,
    guestInitials,
    setActivityDetails,
    setGuestDetails
  } = useBookingStore();

  // Local Form State
  const [activityId, setActivityId] = React.useState<string | null>(storeActivityId);
  const [date, setDate] = React.useState<Date | undefined>(storeDate || new Date());
  const [selectedOptionId, setSelectedOptionId] = React.useState<string | null>(storePricingOptionId);
  const [players, setPlayers] = React.useState(storePlayers);
  const [guest, setGuest] = React.useState(guestInitials);
  const [agreed, setAgreed] = React.useState(false);
  const [isProcessing, setIsProcessing] = React.useState(false);

  // Gift Card State
  const [giftCardCode, setGiftCardCode] = React.useState("");
  const [appliedGiftCard, setAppliedGiftCard] = React.useState<{ code: string; balance: number } | null>(null);
  const [isValidatingGC, setIsValidatingGC] = React.useState(false);

  const { data: session } = useSession();

  // Pre-fill from session
  React.useEffect(() => {
    if (session?.user && !guest.email) {
      const names = session.user.name?.split(" ") || [];
      setGuest(prev => ({
        ...prev,
        firstName: prev.firstName || names[0] || "",
        lastName: prev.lastName || names.slice(1).join(" ") || "",
        email: prev.email || session.user.email || "",
      }));
    }
  }, [session, guest.email]);

  // Parse URL Params on Initial Load
  React.useEffect(() => {
    const urlActivityId = searchParams.get("activityId");
    const urlDateString = searchParams.get("date");
    const urlPackageId = searchParams.get("packageId");
    const urlPlayers = searchParams.get("players");

    if (urlActivityId) setActivityId(urlActivityId);
    if (urlDateString) {
      try {
        const parsedDate = parseISO(urlDateString);
        setDate(parsedDate);
      } catch (e) {}
    }
    if (urlPackageId) setSelectedOptionId(urlPackageId);
    if (urlPlayers) setPlayers(parseInt(urlPlayers) || 1);
  }, [searchParams]);

  // Mutations
  const createBooking = useCreateBooking();

  // Data fetching
  const { data: activitiesRaw, isLoading: loadingActivities } = useActivities();
  const activitiesData = (activitiesRaw as unknown as any[]) || [];
  
  const selectedActivity = activitiesData.find((a: any) => a.id === activityId);
  const { data: pricingRaw, isLoading: loadingPricing } = useActivityPricing(selectedActivity?.slug || "");
  const pricingOptions = (pricingRaw as any) || [];
  const selectedPricingOption = pricingOptions.find((p: any) => p.id === selectedOptionId);

  const isReady = !!(activityId && date && selectedOptionId && selectedPricingOption);

  const total = selectedPricingOption 
    ? (selectedPricingOption.pricingType === "per_person" ? Number(selectedPricingOption.price) * players : Number(selectedPricingOption.price))
    : 0;

  const validateGCMutation = useValidateGiftCard();

  const handleApplyGiftCard = async () => {
    if (!giftCardCode) return;
    setIsValidatingGC(true);
    try {
      const res: any = await validateGCMutation.mutateAsync({ code: giftCardCode, amount: total });
      if (res.valid) {
        setAppliedGiftCard({ code: giftCardCode, balance: Number(res.remainingAmount) });
        toast.success(`Gift card applied! Balance: ₹${res.remainingAmount}`);
      } else {
        toast.error(res.message || "Invalid gift card");
      }
    } catch (e: any) {
      toast.error(e.response?.data?.error || "Failed to validate gift card");
    } finally {
      setIsValidatingGC(false);
    }
  };

  const discountAmount = appliedGiftCard ? Math.min(appliedGiftCard.balance, total) : 0;
  const finalTotal = total - discountAmount;

  const nextStep = () => {
    if (currentStep === 1) {
      if (!isReady) {
        toast.error("Please ensure an activity, date and package are selected.");
        return;
      }
      setActivityDetails(activityId as string, date as Date, selectedOptionId as string, selectedPricingOption.label, players);
    }
    setDirection(1);
    setCurrentStep((prev) => Math.min(prev + 1, STEPS.length));
  };

  const prevStep = () => {
    setDirection(-1);
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  };

  const handleComplete = async () => {
    if (!isReady) {
      toast.error("Booking information is incomplete.");
      return;
    }
    if (!guest.firstName || !guest.email || !guest.phone) {
      toast.error("Please provide name, email, and phone number.");
      return;
    }
    if (!agreed) {
      toast.error("Please agree to the terms and safety rules.");
      return;
    }

    setGuestDetails(guest);

    setIsProcessing(true);
    try {
      const bookingRes = await createBooking.mutateAsync({
        activityId: activityId as string,
        bookingDate: format(date as Date, "yyyy-MM-dd"),
        pricingOptionId: selectedOptionId as string,
        playerCount: selectedPricingOption?.pricingType === "per_person" ? players : 1,
        customerName: `${guest.firstName} ${guest.lastName}`,
        customerEmail: guest.email,
        customerPhone: guest.phone,
        giftCardCode: appliedGiftCard?.code,
        discountAmount: discountAmount,
      });

      const bookingId = bookingRes.bookingId || bookingRes.id;
      if (!bookingId) throw new Error("Failed to create booking");

      // If fully covered by gift card (or very small amount < ₹10)
      if (finalTotal < 10) {
        // Call verification directly for ₹0 payment
        const verifyRes = await fetch("/api/payments/verify", {
          method: "POST",
          body: JSON.stringify({
            bookingId,
            razorpayOrderId: "GIFT_CARD_FULL",
            razorpayPaymentId: "GIFT_CARD_FULL",
            razorpaySignature: "GIFT_CARD_FULL",
            isFullGiftCard: true
          }),
        }).then(r => r.json());

        if (verifyRes.success) {
          toast.success("Booking confirmed via Gift Card!");
          router.push(`/booking/confirmation?id=${bookingId}`);
        } else {
          toast.error("Verification failed.");
        }
        return;
      }

      const orderRes = await fetch("/api/payments/create-order", {
        method: "POST",
        body: JSON.stringify({ bookingId }),
      }).then(r => r.json());

      if (!orderRes.success) throw new Error(orderRes.error || "Failed to create order");
      const order = orderRes.data;

      const options = {
        key: env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: order.amount,
        currency: order.currency,
        name: env.NEXT_PUBLIC_APP_NAME,
        description: "Booking Payment",
        order_id: order.id,
        handler: async (response: any) => {
          try {
            const verifyRes = await fetch("/api/payments/verify", {
               method: "POST",
               body: JSON.stringify({
                 bookingId,
                 razorpayOrderId: response.razorpay_order_id,
                 razorpayPaymentId: response.razorpay_payment_id,
                 razorpaySignature: response.razorpay_signature,
               }),
            }).then(r => r.json());

            if (verifyRes.success) {
              toast.success("Payment successful!");
              router.push(`/booking/confirmation?id=${bookingId}`);
            } else {
               toast.error("Verification failed. Please contact support.");
            }
          } catch (e) {
            toast.error("Verification error");
          }
        },
        prefill: {
          name: `${guest.firstName} ${guest.lastName}`,
          email: guest.email,
          contact: guest.phone,
        },
        theme: { color: "#FF3D00" },
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.on("payment.failed", (response: any) => {
        toast.error(`Payment failed: ${response.error.description}`);
      });
      rzp.open();

    } catch (e: any) {
      console.error(e);
      toast.error(e.message || "An error occurred");
    } finally {
      setIsProcessing(false);
    }
  };

  const variants = {
    enter: (direction: number) => ({ x: direction > 0 ? 50 : -50, opacity: 0 }),
    center: { zIndex: 1, x: 0, opacity: 1 },
    exit: (direction: number) => ({ zIndex: 0, x: direction < 0 ? 50 : -50, opacity: 0 }),
  };

  return (
    <div className="min-h-screen bg-background relative py-12 px-6">
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />
      <div className="max-w-4xl mx-auto w-full">
        <div className="mb-8 text-center">
          <h1 className="font-display font-black text-4xl uppercase text-foreground">Secure Your Spot</h1>
          <p className="font-body text-muted-foreground mt-2">Finish your booking in seconds.</p>
        </div>

        <StepIndicator currentStep={currentStep} steps={STEPS} />

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-8 mt-8">
          <Card className="bg-background-secondary border-border/10 overflow-hidden min-h-[500px] flex flex-col">
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={currentStep}
                className="flex-1 p-6 md:p-8 flex flex-col"
                custom={direction}
                variants={variants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ x: { type: "spring", stiffness: 300, damping: 30 }, opacity: { duration: 0.2 } }}
              >
                {currentStep === 1 && (
                  <Step1Summary
                    activityId={activityId}
                    setActivityId={setActivityId}
                    date={date}
                    setDate={setDate}
                    selectedOptionId={selectedOptionId}
                    setSelectedOptionId={setSelectedOptionId}
                    players={players}
                    setPlayers={setPlayers}
                    activitiesData={activitiesData}
                    loadingActivities={loadingActivities}
                    pricingOptions={pricingOptions}
                    loadingPricing={loadingPricing}
                    selectedPricingOption={selectedPricingOption}
                  />
                )}
                {currentStep === 2 && (
                   <Step2Guest 
                    guest={guest} 
                    setGuest={setGuest} 
                    agreed={agreed} 
                    setAgreed={setAgreed}
                   />
                )}
              </motion.div>
            </AnimatePresence>

            {/* Footer Actions */}
            <div className="p-6 bg-background-elevated border-t border-border/10 flex justify-between items-center mt-auto">
              {currentStep > 1 ? (
                <Button variant="ghost" onClick={prevStep} disabled={createBooking.isPending}>
                  &larr; BACK
                </Button>
              ) : <div />}

              {currentStep < 2 ? (
                <Button
                  variant="cta"
                  onClick={nextStep}
                  disabled={!isReady}
                  className="w-40"
                >
                  CONFIRM DETAILS &rarr;
                </Button>
              ) : (
                <Button 
                  variant="glow" 
                  onClick={handleComplete} 
                  disabled={createBooking.isPending || !agreed}
                  className="w-40"
                >
                  {createBooking.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                  {finalTotal <= 0 ? "CONFIRM BOOKING" : `PAY ₹${finalTotal}`} &rarr;
                </Button>
              )}
            </div>
          </Card>

          {/* Right Column: Mini Summary (Always visible) */}
          <div className="space-y-6">
            <Card className="bg-background-elevated border-border/10 p-6 space-y-4 shadow-xl border-t-4 border-t-primary">
               <h3 className="font-display text-sm uppercase font-black text-foreground tracking-widest flex items-center gap-2">
                 <ShoppingCart className="w-4 h-4 text-primary" />
                 Your Selection
               </h3>

               {isReady ? (
                 <div className="space-y-4">
                    <div className="space-y-1">
                      <p className="font-display text-xs uppercase text-muted-foreground tracking-tighter transition-all">Activity</p>
                      <p className="font-display text-lg font-bold leading-none">{selectedActivity?.name}</p>
                    </div>
                    <div className="grid grid-cols-1 gap-3 border-t border-border/5 pt-3">
                      <div>
                        <p className="font-display text-xs uppercase text-muted-foreground tracking-tighter">Date</p>
                        <p className="font-body text-sm text-foreground">{format(date!, "EEE, MMM dd")}</p>
                      </div>
                      <div>
                        <p className="font-display text-xs uppercase text-muted-foreground tracking-tighter">Package</p>
                        <p className="font-display text-xs uppercase font-bold text-primary">{selectedPricingOption?.label}</p>
                      </div>
                    </div>
                    
                    <div className="border-t border-border/10 pt-4 mt-2 space-y-3">
                      <div className="flex justify-between items-end">
                        <span className="font-display text-xs uppercase text-muted-foreground font-bold">Subtotal</span>
                        <span className="font-stat text-xl font-bold text-foreground">₹{total}</span>
                      </div>

                      {appliedGiftCard && (
                        <div className="flex justify-between items-end text-success">
                          <span className="font-display text-xs uppercase font-bold">Gift Card Applied</span>
                          <span className="font-stat text-xl font-bold">-₹{discountAmount}</span>
                        </div>
                      )}
                      
                      <div className="flex justify-between items-end border-t border-border/5 pt-2">
                        <span className="font-display text-xs uppercase text-primary font-black">Final Total</span>
                        <span className="font-stat text-3xl font-black text-foreground">₹{finalTotal}</span>
                      </div>

                      {selectedPricingOption?.pricingType === "per_person" && (
                        <p className="text-right text-[10px] text-muted-foreground uppercase tracking-widest">
                          {players} Players × ₹{selectedPricingOption.price}
                        </p>
                      )}
                    </div>

                    {/* Gift Card Input */}
                    <div className="border-t border-border/10 pt-4 mt-2">
                         <Collapsible>
                            <CollapsibleTrigger asChild>
                                <Button variant="link" size="sm" className="p-0 h-auto text-[10px] uppercase tracking-widest text-primary font-bold">
                                    {appliedGiftCard ? "Change Gift Card?" : "Have a Gift Card?"}
                                </Button>
                            </CollapsibleTrigger>
                            <CollapsibleContent className="space-y-2 pt-2">
                                <div className="flex gap-2">
                                    <Input 
                                        placeholder="GIFT-XXXX" 
                                        className="h-8 text-xs font-mono uppercase bg-background/50 border-border/10" 
                                        value={giftCardCode}
                                        onChange={(e) => setGiftCardCode(e.target.value.toUpperCase())}
                                    />
                                    <Button 
                                        size="sm" 
                                        variant="secondary" 
                                        className="h-8 text-[10px] uppercase px-3"
                                        onClick={handleApplyGiftCard}
                                        disabled={isValidatingGC || !giftCardCode}
                                    >
                                        {isValidatingGC ? <Loader2 className="w-3 h-3 animate-spin" /> : "APPLY"}
                                    </Button>
                                </div>
                            </CollapsibleContent>
                         </Collapsible>
                    </div>
                 </div>
               ) : (
                 <p className="text-sm text-muted-foreground italic font-body">Please select your activity and package to see details.</p>
               )}
            </Card>

            <div className="p-4 bg-background-elevated/50 rounded-lg border border-border/10 text-center space-y-2 opacity-50 grayscale hover:grayscale-0 transition-all cursor-default hidden lg:block">
              <CreditCard className="w-6 h-6 mx-auto text-primary/60" />
              <p className="font-display uppercase tracking-widest text-[10px] text-foreground">Verified & Secure</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function BookPage() {
  return (
    <React.Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-background"><Loader2 className="w-12 h-12 text-primary animate-spin" /></div>}>
      <BookingForm />
    </React.Suspense>
  );
}

function Step1Summary({ activityId, setActivityId, date, setDate, selectedOptionId, setSelectedOptionId, players, setPlayers, activitiesData, loadingActivities, pricingOptions, loadingPricing, selectedPricingOption }: any) {
  
  const isPerPerson = selectedPricingOption?.pricingType === "per_person";

  return (
    <div className="space-y-8 h-full">
      <div className="space-y-4">
        <Label className="font-display text-sm uppercase tracking-widest text-muted-foreground">1. Select Activity</Label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {loadingActivities ? (
            <div className="col-span-2 py-8 flex justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
          ) : activitiesData.map((a: any) => (
            <button
              key={a.id}
              onClick={() => { setActivityId(a.id); setSelectedOptionId(null); }}
              className={cn(
                "p-4 rounded-lg text-left transition-all border flex flex-col items-start gap-1 cursor-pointer",
                activityId === a.id
                  ? "border-primary bg-primary/10 ring-1 ring-primary"
                  : "border-border/10 bg-background-elevated hover:border-primary/50"
              )}
            >
              <h3 className="font-display text-sm font-bold uppercase">{a.name}</h3>
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-4">
          <Label className="font-display text-sm uppercase tracking-widest text-muted-foreground">2. Select Date</Label>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant={"outline"}
                className={cn(
                  "w-full justify-start text-left font-body h-12 bg-background-elevated border-border/20",
                  !date && "text-muted-foreground"
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4 text-primary" />
                {date ? format(date, "PPP") : <span>Pick a date</span>}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0 bg-background-secondary border-border/20" align="start">
              <Calendar
                mode="single"
                selected={date}
                onSelect={(d: any) => { if (d) setDate(d); }}
                disabled={(date: any) => date < new Date(new Date().setHours(0, 0, 0, 0))}
                initialFocus
                classNames={{
                  day_selected: "bg-primary text-primary-foreground hover:bg-primary focus:bg-primary",
                  day_today: "border border-primary text-primary",
                  day_outside: "text-muted-foreground opacity-30",
                  nav_button: "text-foreground hover:text-primary transition-colors",
                  caption: "font-display uppercase tracking-widest",
                }}
              />
            </PopoverContent>
          </Popover>
        </div>

        {isPerPerson && (
          <div className="space-y-4">
            <Label className="font-display text-sm uppercase tracking-widest text-muted-foreground">Number of Players</Label>
            <div className="flex items-center justify-between bg-background-elevated border border-border/20 rounded-md p-1 h-12">
              <Button variant="ghost" size="icon" onClick={() => setPlayers(Math.max(1, players - 1))} disabled={players <= 1} className="text-foreground hover:text-primary rounded"><Minus className="w-4 h-4" /></Button>
              <span className="font-stat text-2xl font-bold w-12 text-center">{players}</span>
              <Button variant="ghost" size="icon" onClick={() => setPlayers(Math.min(20, players + 1))} className="text-foreground hover:text-primary rounded"><Plus className="w-4 h-4" /></Button>
            </div>
          </div>
        )}
      </div>

      {activityId && (
        <div className="space-y-4">
          <Label className="font-display text-sm uppercase tracking-widest text-muted-foreground">3. Choose Package</Label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {loadingPricing ? (
              <div className="col-span-2 py-4 flex justify-center"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
            ) : pricingOptions.length > 0 ? (
              pricingOptions.map((p: any) => (
                <button
                  key={p.id}
                  onClick={() => setSelectedOptionId(p.id)}
                  className={cn(
                    "p-4 rounded-lg flex flex-col gap-2 transition-all text-left group border relative cursor-pointer",
                    selectedOptionId === p.id 
                      ? "border-primary bg-primary/10" 
                      : "border-border/10 bg-background-elevated hover:bg-background hover:border-border/40"
                  )}
                >
                  <div className="flex justify-between items-start w-full">
                     <span className="font-display text-[10px] uppercase tracking-[0.2em] text-foreground/60 font-bold">{p.label}</span>
                     {selectedOptionId === p.id && <CheckCircle2 className="w-4 h-4 text-primary" />}
                  </div>
                  <div className="flex align-baseline gap-2 mt-auto">
                    <span className={cn("font-stat text-2xl font-black", selectedOptionId === p.id ? "text-primary" : "text-foreground group-hover:text-primary")}>
                       ₹{Math.round(p.price)}
                    </span>
                    {p.pricingType === "per_person" && <span className="text-[10px] text-muted-foreground uppercase self-end mb-1 tracking-widest">/player</span>}
                  </div>
                </button>
              ))
            ) : (
              <p className="col-span-2 text-sm text-muted-foreground py-2 italic font-body">No pricing packages available.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function Step2Guest({ guest, setGuest, agreed, setAgreed }: any) {
  const handleChange = (field: string, value: string) => {
    setGuest((prev: any) => ({ ...prev, [field]: value }));
  };

  return (
    <div className="space-y-8 h-full">
      <div className="space-y-6">
        <h2 className="font-display text-xl uppercase font-bold flex items-center gap-3 border-b border-border/10 pb-4">
          <User className="w-5 h-5 text-primary" />
          Customer Information
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label className="font-display text-[10px] uppercase tracking-widest text-muted-foreground">First Name</Label>
            <Input placeholder="John" className="h-12 bg-background/50" value={guest.firstName} onChange={(e: any) => handleChange("firstName", e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label className="font-display text-[10px] uppercase tracking-widest text-muted-foreground">Last Name</Label>
            <Input placeholder="Doe" className="h-12 bg-background/50" value={guest.lastName} onChange={(e: any) => handleChange("lastName", e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label className="font-display text-[10px] uppercase tracking-widest text-muted-foreground">Email Address</Label>
            <Input type="email" placeholder="john@example.com" className="h-12 bg-background/50" value={guest.email} onChange={(e: any) => handleChange("email", e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label className="font-display text-[10px] uppercase tracking-widest text-muted-foreground">Phone Number</Label>
            <Input type="tel" placeholder="+91 98765 43210" className="h-12 bg-background/50" value={guest.phone} onChange={(e: any) => handleChange("phone", e.target.value)} />
          </div>
        </div>

        <div className="space-y-4 pt-4">
          <div className="flex items-start space-x-3 p-4 bg-background-elevated rounded-lg border border-border/10">
            <Checkbox 
              id="terms" 
              checked={agreed} 
              onCheckedChange={(checked) => setAgreed(!!checked)}
              className="mt-1 border-border/50 data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground" 
            />
            <label
              htmlFor="terms"
              className="text-xs font-body leading-relaxed text-muted-foreground cursor-pointer"
            >
              I confirm that all participants meet the age requirements and agree to follow the safety guidelines and rules as specified for this activity. I accept the <span className="text-primary hover:underline">Terms & Conditions</span>.
            </label>
          </div>
        </div>
      </div>

      <div className="p-4 bg-primary/5 rounded-lg border border-primary/20 flex items-center gap-4">
        <CreditCard className="w-8 h-8 text-primary" />
        <div>
          <p className="font-display text-xs uppercase font-bold text-foreground">Next: Secure Checkout</p>
          <p className="font-body text-[10px] text-muted-foreground">You will be redirected to our secure payment gateway powered by Razorpay.</p>
        </div>
      </div>
    </div>
  );
}
