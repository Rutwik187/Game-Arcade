"use client";

import * as React from "react";
import { CheckCircle2, Copy, Download, Share2, Loader2, AlertCircle } from "lucide-react";
import { motion } from "framer-motion";
import Link from "next/link";
import { toast } from "sonner";
import { useSearchParams } from "next/navigation";
import { format } from "date-fns";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { QRDisplay } from "@/components/common/qr-display";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useBooking } from "@/lib/hooks/use-bookings";

function ConfirmationContent() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const { data: booking, isLoading, error } = useBooking(id || "");

  const handleCopy = () => {
    if (id) {
      navigator.clipboard.writeText(id);
      toast.success("Booking ID copied to clipboard");
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-hero">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-hero px-6 text-center">
        <AlertCircle className="w-16 h-16 text-destructive mb-4" />
        <h1 className="font-display font-black text-3xl uppercase text-foreground mb-2">Booking Not Found</h1>
        <p className="font-body text-muted-foreground max-w-sm mb-8">
          We couldn't retrieve your booking details. Please check your email or contact support.
        </p>
        <Button asChild variant="cta">
          <Link href="/">RETURN HOME</Link>
        </Button>
      </div>
    );
  }

  const b = booking as any;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-hero py-12 px-6">
      <div className="max-w-xl w-full">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="bg-background-secondary border border-border/10 rounded-2xl p-8 md:p-12 shadow-2xl flex flex-col items-center text-center relative overflow-hidden"
        >
          {/* Success Animation */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 200, damping: 15, delay: 0.2 }}
            className="mb-8 relative"
          >
            <div className="absolute inset-0 bg-success/20 animate-ping rounded-full" />
            <CheckCircle2 className="text-success w-24 h-24 relative z-10 bg-background-secondary rounded-full" />
          </motion.div>

          <h1 className="font-display font-black text-4xl uppercase text-foreground">You're All Set!</h1>
          <p className="font-body text-muted-foreground mt-2 max-w-sm mx-auto">
            Check your inbox — your pass is waiting. See you on the track.
          </p>

          <div className="my-10">
            <QRDisplay value={b.id} size={220} />
          </div>

          <Card className="w-full bg-background-elevated border-border/10 mb-8">
            <CardContent className="p-6">
              <div className="flex justify-between items-center mb-6">
                <span className="font-display text-sm uppercase tracking-widest text-muted-foreground">Booking ID</span>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-lg text-foreground font-bold bg-background px-3 py-1 rounded border border-border/20 tracking-wider">
                    {b.id}
                  </span>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button variant="ghost" size="icon" onClick={handleCopy} className="text-muted-foreground hover:text-primary shrink-0">
                        <Copy className="w-4 h-4" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent className="bg-background border-border font-body text-xs">Copy</TooltipContent>
                  </Tooltip>
                </div>
              </div>

              <div className="space-y-3 pt-4 border-t border-border/10 text-left">
                <div className="flex justify-between font-body text-sm text-foreground">
                  <span className="text-muted-foreground">Activity</span>
                  <span className="font-bold">{b.activity?.name}</span>
                </div>
                <div className="flex justify-between font-body text-sm text-foreground">
                  <span className="text-muted-foreground">Date & Time</span>
                  <span className="font-bold">{format(new Date(b.bookingDate), "MMM dd, yyyy")} • {b.pricingOption?.label}</span>
                </div>
                <div className="flex justify-between font-body text-sm text-foreground">
                  <span className="text-muted-foreground">Players</span>
                  <span className="font-bold">{b.playerCount} Guests</span>
                </div>
                <div className="flex justify-between font-body text-sm text-foreground">
                  <span className="text-muted-foreground">Status</span>
                  <Badge variant={b.status === "confirmed" ? "confirmed" : "pending"} className="uppercase text-[10px]">{b.status}</Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-2 gap-4 w-full">
            <Button variant="outline" size="lg" className="w-full">
              <Download className="w-4 h-4 mr-2" />
              DOWNLOAD
            </Button>
            <Button variant="outline" size="lg" className="w-full">
              <Share2 className="w-4 h-4 mr-2" />
              SHARE
            </Button>
          </div>

          <Button variant="ghost" size="lg" className="mt-8 text-muted-foreground hover:text-foreground hover:bg-transparent" asChild>
            <Link href="/">&times; Back to Home</Link>
          </Button>

        </motion.div>
      </div>
    </div>
  );
}

export default function ConfirmationPage() {
  return (
    <React.Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-background"><Loader2 className="w-12 h-12 text-primary animate-spin" /></div>}>
      <ConfirmationContent />
    </React.Suspense>
  );
}
