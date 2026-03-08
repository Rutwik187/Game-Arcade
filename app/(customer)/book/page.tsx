"use client";

import * as React from "react";
import { format } from "date-fns";
import { Copy, MapPin, CheckCircle2, CalendarIcon, Minus, Plus } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { StepIndicator } from "@/components/booking/step-indicator";

const STEPS = ["Select Activity", "Guest Details", "Payment"];

export default function BookPage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = React.useState(1);

  // Form State
  const [activity, setActivity] = React.useState<string | null>(null);
  const [date, setDate] = React.useState<Date | undefined>(new Date());
  const [slot, setSlot] = React.useState<string | null>(null);
  const [players, setPlayers] = React.useState(1);

  const nextStep = () => setCurrentStep((prev) => Math.min(prev + 1, STEPS.length));
  const prevStep = () => setCurrentStep((prev) => Math.max(prev - 1, 1));

  const handleComplete = () => {
    router.push("/booking/confirmation");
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
      <div className="max-w-3xl mx-auto w-full">
        <div className="mb-8 text-center">
          <h1 className="font-display font-black text-4xl uppercase text-foreground">Complete Your Booking</h1>
          <p className="font-body text-muted-foreground mt-2">Secure your slot at High Octane.</p>
        </div>

        <StepIndicator currentStep={currentStep} steps={STEPS} />

        <Card className="bg-background-secondary border-border/10 overflow-hidden min-h-[500px] flex flex-col">
          <AnimatePresence mode="wait" custom={1}>
            <motion.div
              key={currentStep}
              className="flex-1 p-6 md:p-8 flex flex-col"
              custom={1}
              variants={variants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ x: { type: "spring", stiffness: 300, damping: 30 }, opacity: { duration: 0.2 } }}
            >
              {currentStep === 1 && (
                <Step1
                  activity={activity}
                  setActivity={setActivity}
                  date={date}
                  setDate={setDate}
                  slot={slot}
                  setSlot={setSlot}
                  players={players}
                  setPlayers={setPlayers}
                />
              )}
              {currentStep === 2 && <Step2 />}
              {currentStep === 3 && <Step3 players={players} total={players * 499} />}
            </motion.div>
          </AnimatePresence>

          {/* Footer Actions */}
          <div className="p-6 bg-background-elevated border-t border-border/10 flex justify-between items-center mt-auto">
            {currentStep > 1 ? (
              <Button variant="ghost" onClick={prevStep}>
                &larr; BACK
              </Button>
            ) : (
              <div />
            )}
            
            {currentStep < 3 ? (
              <Button 
                variant="cta" 
                onClick={nextStep}
                disabled={currentStep === 1 && (!activity || !date || !slot)}
              >
                CONTINUE &rarr;
              </Button>
            ) : (
              <Button variant="glow" onClick={handleComplete}>
                PAY &amp; CONFIRM &rarr;
              </Button>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}

function Step1({ activity, setActivity, date, setDate, slot, setSlot, players, setPlayers }: any) {
  const activities = [
    { id: "go-karting", title: "Pro Go-Karting", price: "₹499" },
    { id: "bowling", title: "Neon Bowling", price: "₹399" },
    { id: "paintball", title: "Tactical Paintball", price: "₹599" },
  ];
  const timeSlots = ["10:00 AM", "12:00 PM", "02:00 PM", "04:00 PM", "06:00 PM"];

  return (
    <div className="space-y-8 h-full">
      <div className="space-y-4">
        <Label className="font-display text-sm uppercase tracking-widest text-muted-foreground">Select Activity</Label>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {activities.map((a) => (
            <button
              key={a.id}
              onClick={() => setActivity(a.id)}
              className={cn(
                "p-4 rounded-lg text-left transition-all border",
                activity === a.id
                  ? "border-primary bg-primary/10 ring-2 ring-primary ring-offset-2 ring-offset-background-secondary"
                  : "border-border/20 bg-background-elevated hover:border-primary/50"
              )}
            >
              <h3 className="font-display text-lg font-bold uppercase">{a.title}</h3>
              <p className="font-mono text-secondary text-sm">{a.price}/person</p>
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
                onSelect={setDate}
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
              onClick={() => setPlayers(players + 1)}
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
          {timeSlots.map((t) => (
            <button
              key={t}
              onClick={() => setSlot(t)}
              className={cn(
                "py-2 px-1 text-sm font-mono rounded-md text-center transition-all",
                t === slot ? "slot-selected" : "slot-available"
              )}
            >
              {t}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function Step2() {
  return (
    <div className="space-y-6 h-full max-w-xl mx-auto w-full">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label className="font-display text-xs uppercase tracking-widest text-muted-foreground">First Name</Label>
          <Input placeholder="John" />
        </div>
        <div className="space-y-2">
          <Label className="font-display text-xs uppercase tracking-widest text-muted-foreground">Last Name</Label>
          <Input placeholder="Doe" />
        </div>
      </div>
      <div className="space-y-2">
        <Label className="font-display text-xs uppercase tracking-widest text-muted-foreground">Email Address</Label>
        <Input type="email" placeholder="john@example.com" />
      </div>
      <div className="space-y-2">
        <Label className="font-display text-xs uppercase tracking-widest text-muted-foreground">Phone Number</Label>
        <Input type="tel" placeholder="+91 98765 43210" />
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
            <Button variant="secondary">APPLY</Button>
          </div>
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
}

function Step3({ players, total }: { players: number, total: number }) {
  return (
    <div className="space-y-8 h-full max-w-xl mx-auto w-full">
      <div className="bg-background-elevated rounded-lg p-6 space-y-4 border border-border/10">
        <h3 className="font-display text-lg uppercase font-bold text-foreground border-b border-border/10 pb-4">Order Summary</h3>
        
        <div className="space-y-3 pt-2">
          <div className="flex justify-between font-body text-sm text-muted-foreground">
            <span>Activity</span>
            <span className="text-foreground">Pro Go-Karting</span>
          </div>
          <div className="flex justify-between font-body text-sm text-muted-foreground">
            <span>Date & Time</span>
            <span className="text-foreground">Oct 24, 2024 • 04:00 PM</span>
          </div>
          <div className="flex justify-between font-body text-sm text-muted-foreground">
            <span>Players</span>
            <span className="text-foreground">{players} × ₹499</span>
          </div>
        </div>

        <div className="flex justify-between font-stat text-2xl font-bold text-foreground border-t border-border/10 pt-4 mt-2">
          <span className="font-display uppercase tracking-widest text-base content-center">Total Amount</span>
          <span className="text-primary">₹{total}</span>
        </div>
      </div>

      <div className="p-6 bg-background-elevated rounded-lg border border-border/10 border-dashed text-center space-y-2">
         <div className="w-16 h-16 mx-auto bg-primary/10 rounded-full flex items-center justify-center mb-4">
           {/* Payment Icon Placeholder */}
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
