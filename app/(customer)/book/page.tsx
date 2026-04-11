"use client";

import * as React from "react";
import { format } from "date-fns";
import { CalendarIcon, Minus, Plus, Loader2, CheckCircle2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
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

import { useBookingStore } from "@/lib/store/useBookingStore";
import { useActivities } from "@/lib/hooks/use-activities";
import { useActivityPricing } from "@/lib/hooks/use-pricing";
import { useCreateBooking } from "@/lib/hooks/use-bookings";

const STEPS = ["Select Activity", "Guest Details", "Payment"];

export default function BookPage() {
  const router = useRouter();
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

  // Local Form State (Synced with Store)
  const [activityId, setActivityId] = React.useState<string | null>(storeActivityId);
  const [date, setDate] = React.useState<Date | undefined>(storeDate || new Date());
  const [selectedOptionId, setSelectedOptionId] = React.useState<string | null>(storePricingOptionId);
  const [players, setPlayers] = React.useState(storePlayers);
  const [guest, setGuest] = React.useState(guestInitials);

  // Mutations
  const createBooking = useCreateBooking();

  // Shared data fetching
  const { data: activitiesRaw, isLoading: loadingActivities } = useActivities();
  const activitiesData = (activitiesRaw as unknown as any[]) || [];
  
  const selectedActivity = activitiesData.find((a: any) => a.id === activityId);
  const { data: pricingRaw, isLoading: loadingPricing } = useActivityPricing(selectedActivity?.slug || "");
  const pricingOptions = (pricingRaw as any) || [];

  const selectedPricingOption = pricingOptions.find((p: any) => p.id === selectedOptionId);

  const nextStep = () => {
    if (currentStep === 1) {
      if (!activityId || !date || !selectedOptionId || !selectedPricingOption) {
        toast.error("Please select an activity, date and package.");
        return;
      }
      setActivityDetails(activityId, date, selectedOptionId, selectedPricingOption.label, players);
    } else if (currentStep === 2) {
      setGuestDetails(guest);
    }
    setDirection(1);
    setCurrentStep((prev) => Math.min(prev + 1, STEPS.length));
  };

  const prevStep = () => {
    setDirection(-1);
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  };

  const handleComplete = async () => {
    if (!activityId || !date || !selectedOptionId) {
      toast.error("Please select an activity, date and package.");
      return;
    }

    try {
      const bookingRes: any = await createBooking.mutateAsync({
        activityId: activityId,
        bookingDate: format(date, "yyyy-MM-dd"),
        pricingOptionId: selectedOptionId,
        playerCount: selectedPricingOption?.pricingType === "per_person" ? players : 1, // Only send real player count for per_person, else 1
        customerName: `${guest.firstName} ${guest.lastName}`,
        customerEmail: guest.email,
        customerPhone: guest.phone,
      });

      const bookingId = bookingRes.bookingId || bookingRes.id;
      if (!bookingId) throw new Error("Failed to create booking");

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
      <div className="max-w-3xl mx-auto w-full">
        <div className="mb-8 text-center">
          <h1 className="font-display font-black text-4xl uppercase text-foreground">Complete Your Booking</h1>
          <p className="font-body text-muted-foreground mt-2">Secure your session at High Octane.</p>
        </div>

        <StepIndicator currentStep={currentStep} steps={STEPS} />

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
                <Step1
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
              {currentStep === 2 && <Step2 guest={guest} setGuest={setGuest} />}
              {currentStep === 3 && (
                <Step3
                  activity={selectedActivity}
                  date={date}
                  selectedPricingOption={selectedPricingOption}
                  players={players}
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

            {currentStep < 3 ? (
              <Button
                variant="cta"
                onClick={nextStep}
                disabled={currentStep === 1 && (!activityId || !date || !selectedOptionId)}
              >
                CONTINUE &rarr;
              </Button>
            ) : (
              <Button variant="glow" onClick={handleComplete} disabled={createBooking.isPending}>
                {createBooking.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                PAY &amp; CONFIRM &rarr;
              </Button>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}

function Step1({ activityId, setActivityId, date, setDate, selectedOptionId, setSelectedOptionId, players, setPlayers, activitiesData, loadingActivities, pricingOptions, loadingPricing, selectedPricingOption }: any) {
  
  const isPerPerson = selectedPricingOption?.pricingType === "per_person";

  return (
    <div className="space-y-8 h-full">
      <div className="space-y-4">
        <Label className="font-display text-sm uppercase tracking-widest text-muted-foreground">1. Select Activity</Label>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {loadingActivities ? (
            <div className="col-span-4 py-8 flex justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
          ) : activitiesData.map((a: any) => (
            <button
              key={a.id}
              onClick={() => { setActivityId(a.id); setSelectedOptionId(null); setPlayers(1); }}
              className={cn(
                "p-4 rounded-lg text-left transition-all border flex flex-col items-start gap-1 cursor-pointer",
                activityId === a.id
                  ? "border-primary bg-primary/10 ring-2 ring-primary ring-offset-2 ring-offset-background-secondary"
                  : "border-border/20 bg-background-elevated hover:border-primary/50"
              )}
            >
              <h3 className="font-display text-md font-bold uppercase">{a.name}</h3>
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
                  "w-full justify-start text-left font-body h-12 bg-background-elevated border-border/20 content-center",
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
                onSelect={(d: any) => { setDate(d); }}
                disabled={(date: any) => date < new Date(new Date().setHours(0, 0, 0, 0))}
                initialFocus
                classNames={{
                  day_selected: "bg-primary text-primary-foreground hover:bg-primary focus:bg-primary",
                  day_today: "border border-primary text-primary",
                  day_outside: "text-muted-foreground opacity-30",
                  nav_button: "text-foreground hover:text-primary",
                  caption: "font-display uppercase",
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
                      ? "border-primary bg-primary/10 shadow-sm" 
                      : "border-border/10 bg-background-elevated hover:bg-background hover:border-border/40"
                  )}
                >
                  <div className="flex justify-between items-start w-full">
                     <span className="font-display uppercase tracking-widest text-foreground font-bold">{p.label}</span>
                     {selectedOptionId === p.id && <CheckCircle2 className="w-5 h-5 text-primary" />}
                  </div>
                  <div className="flex align-baseline gap-2 mt-auto">
                    <span className={cn("font-stat text-2xl font-black", selectedOptionId === p.id ? "text-primary" : "text-foreground group-hover:text-primary")}>
                       ₹{p.price}
                    </span>
                    {p.pricingType === "per_person" && <span className="text-xs text-muted-foreground uppercase self-end mb-1 tracking-widest">/person</span>}
                  </div>
                </button>
              ))
            ) : (
              <p className="col-span-2 text-sm text-muted-foreground py-2 italic font-body">No pricing packages configured for this activity yet.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function Step2({ guest, setGuest }: any) {
  const handleChange = (field: string, value: string) => {
    setGuest((prev: any) => ({ ...prev, [field]: value }));
  };

  return (
    <div className="space-y-6 h-full max-w-xl mx-auto w-full">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label className="font-display text-xs uppercase tracking-widest text-muted-foreground">First Name</Label>
          <Input placeholder="John" value={guest.firstName} onChange={(e: any) => handleChange("firstName", e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label className="font-display text-xs uppercase tracking-widest text-muted-foreground">Last Name</Label>
          <Input placeholder="Doe" value={guest.lastName} onChange={(e: any) => handleChange("lastName", e.target.value)} />
        </div>
      </div>
      <div className="space-y-2">
        <Label className="font-display text-xs uppercase tracking-widest text-muted-foreground">Email Address</Label>
        <Input type="email" placeholder="john@example.com" value={guest.email} onChange={(e: any) => handleChange("email", e.target.value)} />
      </div>
      <div className="space-y-2">
        <Label className="font-display text-xs uppercase tracking-widest text-muted-foreground">Phone Number</Label>
        <Input type="tel" placeholder="+91 98765 43210" value={guest.phone} onChange={(e: any) => handleChange("phone", e.target.value)} />
      </div>

      <div className="space-y-2">
        <Label className="font-display text-xs uppercase tracking-widest text-muted-foreground">Special Requests</Label>
        <Select>
          <SelectTrigger className="w-full bg-background-elevated border-border/20 h-10">
            <SelectValue placeholder="Select Category" />
          </SelectTrigger>
          <SelectContent className="bg-background-secondary border-border/20 text-foreground">
            <SelectItem value="none">None</SelectItem>
            <SelectItem value="birthday">Birthday Celebration</SelectItem>
            <SelectItem value="corporate">Corporate Event</SelectItem>
            <SelectItem value="accessibility">Accessibility Needs</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Collapsible className="rounded-lg border border-border/10 bg-background-elevated">
        <CollapsibleTrigger className="w-full p-4 flex justify-between items-center font-display text-sm uppercase tracking-widest text-foreground hover:text-primary transition-colors">
          Have a coupon or gift card?
        </CollapsibleTrigger>
        <CollapsibleContent className="px-4 pb-4">
          <div className="flex gap-2">
            <Input placeholder="Enter code" className="bg-background border-border/20" />
            <Button variant="secondary" onClick={(e: any) => e.preventDefault()}>APPLY</Button>
          </div>
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
}

function Step3({ activity, date, selectedPricingOption, players }: any) {
  const isPerPerson = selectedPricingOption?.pricingType === "per_person";
  const unitPrice = selectedPricingOption ? Number(selectedPricingOption.price) : 0;
  const total = isPerPerson ? unitPrice * players : unitPrice;

  return (
    <div className="space-y-8 h-full max-w-xl mx-auto w-full">
      <div className="bg-background-elevated rounded-lg p-6 space-y-4 border border-border/10 shadow-sm">
        <h3 className="font-display text-lg uppercase font-bold text-foreground border-b border-border/10 pb-4">Order Summary</h3>

        <div className="space-y-3 pt-2">
          <div className="flex justify-between font-body text-sm text-muted-foreground">
            <span>Activity</span>
            <span className="text-foreground">{activity?.name || "—"}</span>
          </div>
          <div className="flex justify-between font-body text-sm text-muted-foreground">
            <span>Date</span>
            <span className="text-foreground">{date ? format(date, "MMM dd, yyyy") : ""}</span>
          </div>
          <div className="flex justify-between font-body text-sm text-muted-foreground">
            <span>Package</span>
            <span className="text-foreground uppercase tracking-wider">{selectedPricingOption?.label || "—"}</span>
          </div>
          {isPerPerson && (
             <div className="flex justify-between font-body text-sm text-muted-foreground">
               <span>Players</span>
               <span className="text-foreground">{players} × ₹{unitPrice}</span>
             </div>
          )}
        </div>

        <div className="flex justify-between font-stat text-2xl font-bold text-foreground border-t border-border/10 pt-4 mt-2">
          <span className="font-display uppercase tracking-widest text-base content-center">Total Amount</span>
          <span className="text-primary">₹{total}</span>
        </div>
      </div>

      <div className="p-6 bg-background-elevated rounded-lg border border-border/10 border-dashed text-center space-y-2">
        <div className="w-16 h-16 mx-auto bg-primary/10 rounded-full flex items-center justify-center mb-4">
          <div className="w-8 h-8 rounded-full border-2 border-primary/50" />
        </div>
        <p className="font-display uppercase tracking-widest text-sm text-foreground">Secure Payment Gateway</p>
        <p className="font-body text-xs text-muted-foreground">Powered by Razorpay. All major methods accepted.</p>
      </div>

      <div className="flex items-center space-x-2">
        <Checkbox id="terms" className="border-border/50 data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground" />
        <label
          htmlFor="terms"
          className="text-sm font-body font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 text-muted-foreground"
        >
          I agree to the <span className="text-primary hover:underline cursor-pointer">Terms & Conditions</span> and <span className="text-primary hover:underline cursor-pointer">Safety Rules</span>.
        </label>
      </div>
    </div>
  );
}
