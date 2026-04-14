"use client";

import * as React from "react";
import { format, parseISO } from "date-fns";
import {
  CalendarIcon,
  Minus,
  Plus,
  Loader2,
  CheckCircle2,
  ShoppingCart,
  User,
  CreditCard,
  Rocket,
  ArrowRight,
  ArrowLeft,
  ChevronRight,
  Ticket,
  ShieldCheck,
  Tag,
  X,
} from "lucide-react";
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
import { StepIndicator } from "@/components/booking/step-indicator";
import { useSession } from "@/lib/auth-client";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";

import { useBookingStore } from "@/lib/store/useBookingStore";
import { useActivities } from "@/lib/hooks/use-activities";
import { useActivityPricing } from "@/lib/hooks/use-pricing";
import { useCreateBooking } from "@/lib/hooks/use-bookings";
import { useValidateGiftCard } from "@/lib/hooks/use-gift-cards";

const STEPS = ["Booking Details", "Guest & Payment"];

/* ─────────────────────────────── helpers ─────────────────────────────── */

function SectionLabel({ number, label }: { number: string; label: string }) {
  return (
    <div className="flex items-center gap-3 mb-6">
      <span className="inline-flex items-center justify-center w-7 h-7 rounded-md bg-secondary text-white font-display font-black text-[11px] shrink-0 shadow-sm shadow-secondary/20">
        {number}
      </span>
      <h2 className="font-display text-[14px] uppercase font-black tracking-widest text-foreground">
        {label}
      </h2>
    </div>
  );
}

function Divider() {
  return <div className="border-t border-border/8 my-10" />;
}

/* ─────────────────────────────── main form ─────────────────────────────── */

function BookingForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [currentStep, setCurrentStep] = React.useState(1);
  const [direction, setDirection] = React.useState(0);

  const {
    activityId: storeActivityId,
    date: storeDate,
    pricingOptionId: storePricingOptionId,
    players: storePlayers,
    guestInitials,
    setActivityDetails,
    setGuestDetails,
  } = useBookingStore();

  const [activityId, setActivityId] = React.useState<string | null>(storeActivityId);
  const [date, setDate] = React.useState<Date | undefined>(storeDate || new Date());
  const [selectedOptionId, setSelectedOptionId] = React.useState<string | null>(storePricingOptionId);
  const [players, setPlayers] = React.useState(storePlayers);
  const [guest, setGuest] = React.useState(guestInitials);
  const [isProcessing, setIsProcessing] = React.useState(false);

  // Gift Card State
  const [giftCardCode, setGiftCardCode] = React.useState("");
  const [appliedGiftCard, setAppliedGiftCard] = React.useState<{ code: string; balance: number } | null>(null);
  const [isValidatingGC, setIsValidatingGC] = React.useState(false);

  const { data: session } = useSession();

  React.useEffect(() => {
    if (session?.user && !guest.email) {
      const names = session.user.name?.split(" ") || [];
      setGuest((prev) => ({
        ...prev,
        firstName: prev.firstName || names[0] || "",
        lastName: prev.lastName || names.slice(1).join(" ") || "",
        email: prev.email || session.user.email || "",
      }));
    }
  }, [session, guest.email]);

  React.useEffect(() => {
    const urlActivityId = searchParams.get("activityId");
    const urlDateString = searchParams.get("date");
    const urlPackageId = searchParams.get("packageId");
    const urlPlayers = searchParams.get("players");

    if (urlActivityId) setActivityId(urlActivityId);
    if (urlDateString) {
      try {
        setDate(parseISO(urlDateString));
      } catch (e) { }
    }
    if (urlPackageId) setSelectedOptionId(urlPackageId);
    if (urlPlayers) setPlayers(parseInt(urlPlayers) || 1);
  }, [searchParams]);

  const createBooking = useCreateBooking();
  const { data: activitiesRaw, isLoading: loadingActivities } = useActivities();
  const activitiesData = (activitiesRaw as unknown as any[]) || [];

  const selectedActivity = activitiesData.find((a: any) => a.id === activityId);
  const { data: pricingRaw, isLoading: loadingPricing } = useActivityPricing(selectedActivity?.slug || "");
  const pricingOptions = (pricingRaw as any) || [];
  const selectedPricingOption = pricingOptions.find((p: any) => p.id === selectedOptionId);

  const isReady = !!(activityId && date && selectedOptionId && selectedPricingOption);

  const total = selectedPricingOption
    ? selectedPricingOption.pricingType === "per_person"
      ? Number(selectedPricingOption.price) * players
      : Number(selectedPricingOption.price)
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
        toast.error("Please select an activity, date and package.");
        return;
      }
      setActivityDetails(activityId as string, date as Date, selectedOptionId as string, selectedPricingOption.label, players);
    }
    setDirection(1);
    setCurrentStep((prev) => Math.min(prev + 1, STEPS.length));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const prevStep = () => {
    setDirection(-1);
    setCurrentStep((prev) => Math.max(prev - 1, 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleComplete = async () => {
    if (!isReady) { toast.error("Booking information is incomplete."); return; }
    if (!guest.firstName || !guest.email || !guest.phone) {
      toast.error("Please provide name, email, and phone number.");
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

      if (finalTotal < 10) {
        const verifyRes = await fetch("/api/payments/verify", {
          method: "POST",
          body: JSON.stringify({
            bookingId,
            razorpayOrderId: "GIFT_CARD_FULL",
            razorpayPaymentId: "GIFT_CARD_FULL",
            razorpaySignature: "GIFT_CARD_FULL",
            isFullGiftCard: true,
          }),
        }).then((r) => r.json());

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
      }).then((r) => r.json());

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
            }).then((r) => r.json());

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

  return (
    <div className="min-h-screen bg-background relative">
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />

      <div className="relative z-10 max-w-6xl mx-auto w-full px-5 md:px-8 py-10 md:py-16">

        {/* ── Page Header ── */}
        <header className="mb-14">
          <h1 className="font-display font-black text-4xl md:text-5xl uppercase tracking-tighter text-foreground">
            Secure Your <span className="text-secondary">Session</span>
          </h1>
          <p className="font-body text-foreground-muted mt-3 max-w-md text-sm">
            Ready for your next adventure? Follow the steps to confirm.
          </p>
        </header>

        {/* ── Step Indicator ── */}
        <div className="mb-12">
          <StepIndicator currentStep={currentStep} steps={STEPS} />
        </div>

        {/* ── Layout ── */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-10 items-start">

          {/* ── Main Content ── */}
          <main>
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={currentStep}
                custom={direction}
                initial={{ opacity: 0, x: direction * 40 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: direction * -40 }}
                transition={{ type: "spring", stiffness: 340, damping: 32 }}
              >
                {currentStep === 1 && (
                  <Step1Details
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
                    // gift card props
                    giftCardCode={giftCardCode}
                    setGiftCardCode={setGiftCardCode}
                    appliedGiftCard={appliedGiftCard}
                    setAppliedGiftCard={setAppliedGiftCard}
                    isValidatingGC={isValidatingGC}
                    handleApplyGiftCard={handleApplyGiftCard}
                    total={total}
                  />
                )}
                {currentStep === 2 && (
                  <Step2Guest guest={guest} setGuest={setGuest} />
                )}
              </motion.div>
            </AnimatePresence>

            {/* ── Navigation ── */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-10 pt-8 border-t border-border/10">
              <Button
                variant="ghost"
                onClick={prevStep}
                disabled={currentStep === 1 || createBooking.isPending}
                className={cn(
                  "uppercase tracking-widest font-bold text-[10px] h-11 px-6 text-muted-foreground hover:text-foreground",
                  currentStep === 1 && "opacity-0 pointer-events-none"
                )}
              >
                <ArrowLeft className="w-3.5 h-3.5 mr-2" />
                Back
              </Button>

              {currentStep < 2 ? (
                <Button
                  variant="cta"
                  onClick={nextStep}
                  disabled={!isReady}
                  className="h-13 px-12 text-xs font-black uppercase tracking-[0.22em] w-full sm:w-auto glow-primary"
                >
                  Confirm Details
                  <ArrowRight className="w-3.5 h-3.5 ml-2" />
                </Button>
              ) : (
                <div className="flex flex-col items-center gap-3 w-full sm:w-auto">
                  <Button
                    variant="glow"
                    onClick={handleComplete}
                    disabled={createBooking.isPending}
                    className="h-13 px-14 text-xs font-black uppercase tracking-[0.22em] w-full sm:w-auto"
                  >
                    {createBooking.isPending && <Loader2 className="w-3.5 h-3.5 animate-spin mr-2" />}
                    {finalTotal <= 0 ? "Confirm Booking" : `Finish & Pay ₹${finalTotal}`}
                  </Button>
                  <p className="text-[9px] uppercase tracking-widest text-muted-foreground/50 font-medium text-center">
                    By proceeding you agree to our Terms & Safety Rules
                  </p>
                </div>
              )}
            </div>
          </main>

          {/* ── Sidebar ── */}
          <aside className="sticky top-8 space-y-4">
            <OrderSummaryCard
              isReady={isReady}
              selectedActivity={selectedActivity}
              date={date}
              selectedPricingOption={selectedPricingOption}
              players={players}
              total={total}
              appliedGiftCard={appliedGiftCard}
              discountAmount={discountAmount}
              finalTotal={finalTotal}
            />

            {/* Secure payment badge */}
            <div className="flex items-center gap-3 px-5 py-4 rounded-2xl bg-background-elevated/20 border border-border/8">
              <div className="w-9 h-9 rounded-xl bg-background flex items-center justify-center border border-border/10 shrink-0">
                <CreditCard className="w-4 h-4 text-primary/70" />
              </div>
              <div>
                <p className="font-display text-[9px] uppercase tracking-[0.18em] font-black text-foreground">
                  Secure Payments
                </p>
                <p className="font-body text-[10px] text-muted-foreground mt-0.5">
                  Powered by Razorpay encryption
                </p>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────── Step 1 ─────────────────────────────── */

function Step1Details({
  activityId,
  setActivityId,
  date,
  setDate,
  selectedOptionId,
  setSelectedOptionId,
  players,
  setPlayers,
  activitiesData,
  loadingActivities,
  pricingOptions,
  loadingPricing,
  giftCardCode,
  setGiftCardCode,
  appliedGiftCard,
  setAppliedGiftCard,
  isValidatingGC,
  handleApplyGiftCard,
  total,
}: any) {
  const selectedPricingOption = pricingOptions.find((p: any) => p.id === selectedOptionId);
  const isPerPerson = selectedPricingOption?.pricingType === "per_person" || (!selectedOptionId && activityId);

  return (
    <div className="space-y-0">

      {/* ── 01 · Activity ── */}
      <section>
        <SectionLabel number="01" label="Select Activity" />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {loadingActivities ? (
            <div className="col-span-full py-16 flex justify-center">
              <Loader2 className="w-8 h-8 animate-spin text-primary/40" />
            </div>
          ) : (
            activitiesData.map((a: any) => (
              <ActivityCard
                key={a.id}
                activity={a}
                isSelected={activityId === a.id}
                onSelect={() => { setActivityId(a.id); setSelectedOptionId(null); }}
              />
            ))
          )}
        </div>
      </section>

      <Divider />

      {/* ── 02 · Date & Players ── */}
      <section className="grid grid-cols-1 md:grid-cols-[1.4fr_1fr] gap-8">
        {/* Date */}
        <div>
          <SectionLabel number="02" label="Pick a Date" />
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  "w-full justify-start font-display font-bold uppercase tracking-wider text-[11px] h-13 bg-white border-secondary/20 hover:border-secondary/40 hover:bg-secondary/5 rounded-xl shadow-none",
                  !date && "text-foreground-muted"
                )}
              >
                <CalendarIcon className="mr-3 h-3.5 w-3.5 text-secondary shrink-0" />
                {date ? format(date, "PPPP") : "Pick a date"}
                <ChevronRight className="ml-auto w-3.5 h-3.5 text-secondary/30" />
              </Button>
            </PopoverTrigger>
            <PopoverContent
              className="w-auto p-0 bg-background-elevated border-border/20 shadow-2xl rounded-2xl overflow-hidden"
              align="start"
            >
              <Calendar
                mode="single"
                selected={date}
                onSelect={(d: any) => { if (d) setDate(d); }}
                disabled={(date: any) => date < new Date(new Date().setHours(0, 0, 0, 0))}
                initialFocus
                classNames={{
                  day_selected: "bg-secondary text-white hover:bg-secondary focus:bg-secondary font-bold",
                  day_today: "border border-secondary text-secondary font-bold",
                  day_outside: "text-foreground-muted opacity-30",
                  nav_button: "text-foreground hover:text-secondary transition-colors",
                  caption: "font-display uppercase tracking-widest font-black text-secondary p-2",
                }}
              />
            </PopoverContent>
          </Popover>
        </div>

        {/* Players */}
        {isPerPerson && (
          <div className="space-y-4">
            <SectionLabel number="02" label="Players" />
            <div className="flex items-center justify-between bg-white border border-secondary/20 rounded-xl px-4 h-13">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setPlayers(Math.max(1, players - 1))}
                disabled={players <= 1}
                className="w-9 h-9 rounded-lg hover:bg-secondary/10 hover:text-secondary"
              >
                <Minus className="w-3.5 h-3.5" />
              </Button>
              <div className="flex flex-col items-center">
                <span className="font-stat text-2xl font-black tabular-nums leading-none text-secondary">{players}</span>
                <span className="text-[8px] uppercase font-black text-foreground-muted/50 tracking-wider mt-0.5">
                  {players === 1 ? "Player" : "Players"}
                </span>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setPlayers(Math.min(20, players + 1))}
                className="w-9 h-9 rounded-lg hover:bg-secondary/10 hover:text-secondary"
              >
                <Plus className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>
        )}
      </section>

      {/* ── 03 · Package ── */}
      <AnimatePresence>
        {activityId && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
          >
            <Divider />
            <section>
              <SectionLabel number="03" label="Choose Package" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {loadingPricing ? (
                  <div className="col-span-full py-10 flex justify-center">
                    <Loader2 className="w-7 h-7 animate-spin text-primary/40" />
                  </div>
                ) : pricingOptions.length > 0 ? (
                  pricingOptions.map((p: any) => (
                    <PackageCard
                      key={p.id}
                      pkg={p}
                      isSelected={selectedOptionId === p.id}
                      onSelect={() => setSelectedOptionId(p.id)}
                    />
                  ))
                ) : (
                  <div className="col-span-full py-8 text-center rounded-xl border border-dashed border-border/15">
                    <p className="text-xs text-muted-foreground italic">
                      No packages available for this activity.
                    </p>
                  </div>
                )}
              </div>
            </section>

            {/* ── 04 · Gift Card / Promo ── */}
            <AnimatePresence>
              {selectedOptionId && (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: 0.1 }}
                >
                  <Divider />
                  <section>
                    <SectionLabel number="04" label="Gift Card or Promo" />
                    <GiftCardInput
                      giftCardCode={giftCardCode}
                      setGiftCardCode={setGiftCardCode}
                      appliedGiftCard={appliedGiftCard}
                      setAppliedGiftCard={setAppliedGiftCard}
                      isValidatingGC={isValidatingGC}
                      handleApplyGiftCard={handleApplyGiftCard}
                    />
                  </section>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ─────────────────────────────── Step 2 ─────────────────────────────── */

function Step2Guest({ guest, setGuest }: any) {
  const handleChange = (field: string, value: string) =>
    setGuest((prev: any) => ({ ...prev, [field]: value }));

  const fields = [
    { id: "firstName", label: "First Name", placeholder: "John", type: "text" },
    { id: "lastName", label: "Last Name", placeholder: "Doe", type: "text" },
    { id: "email", label: "Email Address", placeholder: "john@example.com", type: "email" },
    { id: "phone", label: "WhatsApp Number", placeholder: "+91 98765 43210", type: "tel" },
  ];

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-right-4 duration-400">

      <section>
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <User className="w-4.5 h-4.5 text-primary" />
          </div>
          <div>
            <h2 className="font-display text-lg uppercase font-black tracking-[0.14em] text-foreground leading-none">
              Who's Joining?
            </h2>
            <p className="font-body text-[11px] text-muted-foreground mt-1">
              We'll use these details to send your ticket and confirmation.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {fields.map((f) => (
            <div key={f.id} className="space-y-2">
              <Label className="font-display text-[9px] uppercase tracking-[0.2em] font-black text-muted-foreground/70 ml-0.5">
                {f.label}
              </Label>
              <Input
                type={f.type}
                placeholder={f.placeholder}
                className="h-12 bg-white border-secondary/20 rounded-xl font-body text-sm font-medium focus:ring-secondary/20 focus:border-secondary/40 transition-colors placeholder:text-foreground-muted/30"
                value={(guest as any)[f.id]}
                onChange={(e: any) => handleChange(f.id, e.target.value)}
              />
            </div>
          ))}
        </div>
      </section>

      {/* Safety notice */}
      <section className="rounded-2xl bg-secondary/[0.04] border border-secondary/10 p-7">
        <div className="flex items-center gap-2.5 mb-4">
          <ShieldCheck className="w-4.5 h-4.5 text-secondary shrink-0" />
          <h3 className="font-display text-[10px] uppercase font-black tracking-[0.2em] text-foreground">
            Safety Acknowledgement
          </h3>
        </div>
        <p className="font-body text-[11px] text-foreground-muted leading-relaxed">
          By completing this booking, you confirm all participants meet the age and physical requirements
          for the selected activity. Safety instructions must be followed at all times. Failure to comply
          may result in removal without refund.
        </p>
      </section>
    </div>
  );
}

/* ─────────────────────────────── sub-components ─────────────────────────────── */

function ActivityCard({
  activity,
  isSelected,
  onSelect,
}: {
  activity: any;
  isSelected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      onClick={onSelect}
      className={cn(
        "group relative p-5 rounded-xl text-left transition-all border",
        isSelected
          ? "border-primary bg-primary/[0.03] shadow-sm"
          : "border-border/10 bg-background-elevated/20 hover:border-border/30"
      )}
    >
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-display text-sm font-black uppercase tracking-tight text-foreground">
            {activity.name}
          </h3>
          <p className="text-[9px] uppercase font-bold text-foreground-muted/40 tracking-widest mt-0.5">
            Activity
          </p>
        </div>
        <div
          className={cn(
            "w-5 h-5 rounded-full border flex items-center justify-center transition-all",
            isSelected ? "border-secondary bg-secondary" : "border-secondary/30 bg-transparent"
          )}
        >
          {isSelected && <CheckCircle2 className="w-3 h-3 text-white" />}
        </div>
      </div>
    </button>
  );
}

function PackageCard({
  pkg,
  isSelected,
  onSelect,
}: {
  pkg: any;
  isSelected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      onClick={onSelect}
      className={cn(
        "group relative p-6 rounded-xl flex flex-col gap-3 transition-all text-left border",
        isSelected
          ? "border-primary bg-primary/[0.03] shadow-sm"
          : "border-border/10 bg-background-elevated/20 hover:border-border/30"
      )}
    >
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <span className="font-display text-[10px] uppercase tracking-widest text-foreground-muted/50 font-black">
            {pkg.label}
          </span>
          <div className="flex items-baseline gap-1">
            <span
              className={cn(
                "font-stat text-3xl font-black tabular-nums transition-colors",
                isSelected ? "text-secondary" : "text-foreground"
              )}
            >
              ₹{Math.round(pkg.price)}
            </span>
            {pkg.pricingType === "per_person" && (
              <span className="text-[10px] text-foreground-muted/40 uppercase font-black">
                / player
              </span>
            )}
          </div>
        </div>

        <div
          className={cn(
            "w-5 h-5 rounded-full border flex items-center justify-center transition-all",
            isSelected ? "border-secondary bg-secondary shadow-sm shadow-secondary/20" : "border-secondary/30 bg-transparent"
          )}
        >
          {isSelected && <CheckCircle2 className="w-3 h-3 text-white" />}
        </div>
      </div>
    </button>
  );
}

function GiftCardInput({
  giftCardCode,
  setGiftCardCode,
  appliedGiftCard,
  setAppliedGiftCard,
  isValidatingGC,
  handleApplyGiftCard,
}: any) {
  return (
    <div className="space-y-3">
      <div
        className={cn(
          "flex items-center gap-3 rounded-xl p-3 border transition-colors",
          appliedGiftCard
            ? "bg-emerald-500/[0.02] border-emerald-500/20"
            : "bg-background-elevated/20 border-border/10 focus-within:border-primary/40 focus-within:bg-background/40"
        )}
      >
        <Tag className={cn("w-4 h-4 shrink-0", appliedGiftCard ? "text-emerald-500" : "text-muted-foreground/40")} />

        <Input
          placeholder="GIFT CARD OR PROMO CODE"
          className={cn(
            "h-10 text-[11px] font-mono font-bold uppercase bg-transparent border-none shadow-none focus-visible:ring-0 px-0 tracking-widest",
            appliedGiftCard && "opacity-50 cursor-not-allowed"
          )}
          value={giftCardCode}
          onChange={(e) => setGiftCardCode(e.target.value.toUpperCase())}
          disabled={!!appliedGiftCard}
        />

        {appliedGiftCard ? (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setAppliedGiftCard(null)}
            className="flex items-center gap-2 h-9 px-3 text-[10px] uppercase font-black tracking-widest text-muted-foreground hover:text-destructive hover:bg-destructive/10 shrink-0"
          >
            <X className="w-3.5 h-3.5" />
            Remove
          </Button>
        ) : (
          <Button
            size="sm"
            className={cn(
              "h-9 px-5 text-[10px] uppercase font-black tracking-widest shrink-0 transition-opacity",
              !giftCardCode && "opacity-30"
            )}
            onClick={handleApplyGiftCard}
            disabled={isValidatingGC || !giftCardCode}
          >
            {isValidatingGC ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : "Apply"}
          </Button>
        )}
      </div>

      <AnimatePresence>
        {appliedGiftCard && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="flex items-center justify-between px-4 py-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20"
          >
            <span className="font-mono text-[10px] font-black text-emerald-600 uppercase tracking-widest">
              {appliedGiftCard.code}
            </span>
            <span className="text-[9px] font-black text-emerald-600 uppercase tracking-widest">
              Applied · ₹{appliedGiftCard.balance}
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ─────────────────────────────── Sidebar Summary ─────────────────────────────── */

function OrderSummaryCard({
  isReady,
  selectedActivity,
  date,
  selectedPricingOption,
  players,
  total,
  appliedGiftCard,
  discountAmount,
  finalTotal,
}: any) {
  return (
    <Card className="overflow-hidden border-border/10 bg-background-elevated/20 shadow-none rounded-xl">
      <div className="p-6 space-y-6">
        <h3 className="font-display text-[11px] uppercase font-black text-foreground tracking-widest flex items-center gap-2">
          <ShoppingCart className="w-3.5 h-3.5 text-secondary" />
          Order Summary
        </h3>

        {isReady ? (
          <div className="space-y-4">
            <div className="space-y-3">
              <div className="p-4 rounded-xl bg-background/40 border border-border/5">
                <p className="text-[8px] uppercase text-muted-foreground/50 tracking-widest mb-1.5 flex items-center gap-2">
                  Activity
                </p>
                <p className="font-display text-sm font-black uppercase tracking-tight">
                  {selectedActivity?.name}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="p-3 rounded-xl bg-background/40 border border-border/5 text-center">
                  <p className="text-[8px] uppercase text-muted-foreground/40 tracking-widest mb-1">
                    Date
                  </p>
                  <p className="text-[11px] font-bold">{format(date!, "MMM d")}</p>
                </div>
                <div className="p-3 rounded-xl bg-background-secondary border border-secondary/10 text-center">
                  <p className="text-[8px] uppercase text-foreground-muted/40 tracking-widest mb-1">
                    Package
                  </p>
                  <p className="text-[10px] font-black text-secondary uppercase truncate px-1">
                    {selectedPricingOption?.label}
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-border/5 space-y-3">
              <div className="flex justify-between items-center text-[10px] uppercase font-bold tracking-widest text-muted-foreground/60">
                <span>Subtotal</span>
                <span className="font-stat text-foreground">₹{total}</span>
              </div>

              {appliedGiftCard && (
                <div className="flex justify-between items-center text-[10px] uppercase font-bold tracking-widest text-emerald-600">
                  <span className="flex items-center gap-1.5"><Tag className="w-2.5 h-2.5" /> Gift Card</span>
                  <span className="font-stat">−₹{discountAmount}</span>
                </div>
              )}

              <div className="pt-4 border-t border-border/10 flex justify-between items-end">
                <div className="space-y-0.5">
                  <span className="text-[9px] uppercase text-muted-foreground/50 font-black tracking-widest block">Total Due</span>
                  {selectedPricingOption?.pricingType === "per_person" && (
                    <span className="text-[8px] text-muted-foreground/30 uppercase font-bold block">
                      {players} × ₹{selectedPricingOption.price}
                    </span>
                  )}
                </div>
                <span className="font-stat text-3xl font-black text-foreground tabular-nums">
                  ₹{finalTotal}
                </span>
              </div>
            </div>
          </div>
        ) : (
          <div className="py-10 text-center opacity-40">
            <ShoppingCart className="w-8 h-8 text-muted-foreground/40 mx-auto mb-3" />
            <p className="text-[9px] text-muted-foreground uppercase font-black tracking-widest">
              Cart is Empty
            </p>
          </div>
        )}
      </div>
    </Card>
  );
}

/* ─────────────────────────────── page export ─────────────────────────────── */

export default function BookPage() {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-background">
          <Loader2 className="w-10 h-10 text-secondary animate-spin" />
        </div>
      }
    >
      <BookingForm />
    </React.Suspense>
  );
}