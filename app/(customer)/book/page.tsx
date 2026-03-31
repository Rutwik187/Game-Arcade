"use client";

import * as React from "react";
import { format } from "date-fns";
import { CalendarIcon, Minus, Plus, Loader2 } from "lucide-react";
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
import { useActivities, useActivity } from "@/lib/hooks/use-activities";
import { useAvailability } from "@/lib/hooks/use-availability";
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
    timeSlot: storeTimeSlot,
    players: storePlayers,
    guestInitials,
    setActivityDetails,
    setGuestDetails
  } = useBookingStore();

  // Local Form State (Synced with Store)
  const [activityId, setActivityId] = React.useState<string | null>(storeActivityId);
  const [date, setDate] = React.useState<Date | undefined>(storeDate || new Date());
  const [slot, setSlot] = React.useState<string | null>(storeTimeSlot);
  const [players, setPlayers] = React.useState(storePlayers);
  const [guest, setGuest] = React.useState(guestInitials);

  // Mutations
  const createBooking = useCreateBooking();

  // Shared data fetching (used by Step1 and Step3)
  const { data: activitiesRaw, isLoading: loadingActivities } = useActivities();
  const { data: availabilityRaw, isLoading: loadingSlots } = useAvailability(
    activityId || "",
    date ? format(date, "yyyy-MM-dd") : ""
  );
  const activitiesData = (activitiesRaw as unknown as any[]) || [];
  const slotsData = (Array.isArray(availabilityRaw) ? availabilityRaw : []) as any[];

  // Derived values for Step3
  const selectedActivity = activitiesData.find((a: any) => a.id === activityId);
  const selectedSlot = slotsData.find((s: any) => s.id === slot);

  const nextStep = () => {
    if (currentStep === 1) {
      if (!activityId || !date || !slot) {
        toast.error("Please select an activity, date and slot.");
        return;
      }
      setActivityDetails(activityId, date, slot, players);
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
    if (!activityId || !date || !slot) {
      toast.error("Please select an activity, date and slot.");
      return;
    }

    try {
      // 1. Create Booking
      const bookingRes: any = await createBooking.mutateAsync({
        activityId: activityId,
        bookingDate: format(date, "yyyy-MM-dd"),
        timeSlotId: slot,
        playerCount: players,
        customerName: `${guest.firstName} ${guest.lastName}`,
        customerEmail: guest.email,
        customerPhone: guest.phone,
      });

      const bookingId = bookingRes.bookingId || bookingRes.id;
      if (!bookingId) throw new Error("Failed to create booking");

      // 2. Create Razorpay Order
      const orderRes = await fetch("/api/payments/create-order", {
        method: "POST",
        body: JSON.stringify({ bookingId }),
      }).then(r => r.json());

      if (!orderRes.success) throw new Error(orderRes.error || "Failed to create order");
      const order = orderRes.data;

      // 3. Open Razorpay Checkout
      const options = {
        key: env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: order.amount,
        currency: order.currency,
        name: env.NEXT_PUBLIC_APP_NAME,
        description: "Booking Payment",
        order_id: order.id,
        handler: async (response: any) => {
          // 4. Verify Payment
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
        theme: {
          color: "#E11D48", // Primary color (High Octane Red)
        },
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
    enter: (direction: number) => ({
      x: direction > 0 ? 50 : -50,
      opacity: 0,
    }),
    center: {
      zIndex: 1,
      x: 0,
      opacity: 1,
    },
    exit: (direction: number) => ({
      zIndex: 0,
      x: direction < 0 ? 50 : -50,
      opacity: 0,
    }),
  };

  return (
    <div className="min-h-screen bg-background relative py-12 px-6">
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />
      <div className="max-w-3xl mx-auto w-full">
        <div className="mb-8 text-center">
          <h1 className="font-display font-black text-4xl uppercase text-foreground">Complete Your Booking</h1>
          <p className="font-body text-muted-foreground mt-2">Secure your slot at High Octane.</p>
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
                  slot={slot}
                  setSlot={setSlot}
                  players={players}
                  setPlayers={setPlayers}
                  activitiesData={activitiesData}
                  loadingActivities={loadingActivities}
                  slotsData={slotsData}
                  loadingSlots={loadingSlots}
                />
              )}
              {currentStep === 2 && <Step2 guest={guest} setGuest={setGuest} />}
              {currentStep === 3 && (
                <Step3
                  activity={selectedActivity}
                  date={date}
                  slotTime={selectedSlot?.startTime}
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
            ) : (
              <div />
            )}

            {currentStep < 3 ? (
              <Button
                variant="cta"
                onClick={nextStep}
                disabled={currentStep === 1 && (!activityId || !date || !slot)}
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

function Step1({ activityId, setActivityId, date, setDate, slot, setSlot, players, setPlayers, activitiesData, loadingActivities, slotsData, loadingSlots }: any) {
  const timeSlots = slotsData;

  return (
    <div className="space-y-8 h-full">
      <div className="space-y-4">
        <Label className="font-display text-sm uppercase tracking-widest text-muted-foreground">Select Activity</Label>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {loadingActivities ? (
            <div className="col-span-3 py-8 flex justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
          ) : activitiesData.map((a) => (
            <button
              key={a.id}
              onClick={() => { setActivityId(a.id); setSlot(null); }}
              className={cn(
                "p-4 rounded-lg text-left transition-all border",
                activityId === a.id
                  ? "border-primary bg-primary/10 ring-2 ring-primary ring-offset-2 ring-offset-background-secondary"
                  : "border-border/20 bg-background-elevated hover:border-primary/50"
              )}
            >
              <h3 className="font-display text-lg font-bold uppercase">{a.name}</h3>
              <p className="font-mono text-secondary text-sm">₹{a.pricing?.[0]?.pricePerPerson || '0'}/person</p>
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-4">
          <Label className="font-display text-sm uppercase tracking-widest text-muted-foreground">Select Date</Label>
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
            <PopoverContent className="w-auto p-0 bg-background-secondary border-border/20">
              <Calendar
                mode="single"
                selected={date}
                onSelect={(d: any) => { setDate(d); setSlot(null); }}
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

        <div className="space-y-4">
          <Label className="font-display text-sm uppercase tracking-widest text-muted-foreground">Number of Players</Label>
          <div className="flex items-center justify-between bg-background-elevated border border-border/20 rounded-md p-1 h-12">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setPlayers(Math.max(1, players - 1))}
              disabled={players <= 1}
              className="text-foreground hover:text-primary rounded"
            >
              <Minus className="w-4 h-4" />
            </Button>
            <span className="font-stat text-2xl font-bold w-12 text-center">{players}</span>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setPlayers(Math.min(20, players + 1))}
              className="text-foreground hover:text-primary rounded"
            >
              <Plus className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <Label className="font-display text-sm uppercase tracking-widest text-muted-foreground">Available Slots</Label>
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
          {loadingSlots ? (
            <div className="col-span-5 py-4 flex justify-center"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
          ) : timeSlots.length > 0 ? (
            timeSlots.map((t: any) => (
              <button
                key={t.id}
                onClick={() => !t.isFull && !t.isBlocked && setSlot(t.id)}
                disabled={t.isFull || t.isBlocked}
                className={cn(
                  "py-2 px-1 text-sm font-mono rounded-md text-center transition-all",
                  (t.isFull || t.isBlocked) ? "slot-full opacity-50 cursor-not-allowed" : t.id === slot ? "slot-selected" : "slot-available"
                )}
              >
                {t.startTime}
              </button>
            ))
          ) : (
            <p className="col-span-5 text-xs text-muted-foreground text-center py-2">No slots available.</p>
          )}
        </div>
      </div>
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
          <Input
            placeholder="John"
            value={guest.firstName}
            onChange={(e: any) => handleChange("firstName", e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label className="font-display text-xs uppercase tracking-widest text-muted-foreground">Last Name</Label>
          <Input
            placeholder="Doe"
            value={guest.lastName}
            onChange={(e: any) => handleChange("lastName", e.target.value)}
          />
        </div>
      </div>
      <div className="space-y-2">
        <Label className="font-display text-xs uppercase tracking-widest text-muted-foreground">Email Address</Label>
        <Input
          type="email"
          placeholder="john@example.com"
          value={guest.email}
          onChange={(e: any) => handleChange("email", e.target.value)}
        />
      </div>
      <div className="space-y-2">
        <Label className="font-display text-xs uppercase tracking-widest text-muted-foreground">Phone Number</Label>
        <Input
          type="tel"
          placeholder="+91 98765 43210"
          value={guest.phone}
          onChange={(e: any) => handleChange("phone", e.target.value)}
        />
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
            <Input placeholder="Enter code" className="bg-background" />
            <Button variant="secondary" onClick={(e: any) => e.preventDefault()}>APPLY</Button>
          </div>
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
}

function Step3({ activity, date, slotTime, players }: any) {
  const basePrice = activity?.pricing?.[0]?.pricePerPerson || 0;
  const total = basePrice * players;

  return (
    <div className="space-y-8 h-full max-w-xl mx-auto w-full">
      <div className="bg-background-elevated rounded-lg p-6 space-y-4 border border-border/10">
        <h3 className="font-display text-lg uppercase font-bold text-foreground border-b border-border/10 pb-4">Order Summary</h3>

        <div className="space-y-3 pt-2">
          <div className="flex justify-between font-body text-sm text-muted-foreground">
            <span>Activity</span>
            <span className="text-foreground">{activity?.name || "Loading..."}</span>
          </div>
          <div className="flex justify-between font-body text-sm text-muted-foreground">
            <span>Date & Time</span>
            <span className="text-foreground">{date ? format(date, "MMM dd, yyyy") : ""} • {slotTime || "—"}</span>
          </div>
          <div className="flex justify-between font-body text-sm text-muted-foreground">
            <span>Players</span>
            <span className="text-foreground">{players} × ₹{basePrice}</span>
          </div>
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
