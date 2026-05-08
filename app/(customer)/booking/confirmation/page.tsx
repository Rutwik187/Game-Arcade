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
import { useOrder } from "@/lib/hooks/use-orders";

function ConfirmationContent() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const orderId = searchParams.get("orderId");
  
  const { data: booking, isLoading: isLoadingBooking, error: errorBooking } = useBooking(id || "");
  const { data: order, isLoading: isLoadingOrder, error: errorOrder } = useOrder(orderId || "");

  const isLoading = isLoadingBooking || isLoadingOrder;
  const error = id ? errorBooking : orderId ? errorOrder : new Error("No ID provided");

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("ID copied to clipboard");
  };

  const handleShare = async (booking: any) => {
    const shareData = {
      title: `Booking Confirmation - ${booking.activity?.name}`,
      text: `I just booked ${booking.activity?.name} at High Octane! My booking code is ${booking.bookingCode}.`,
      url: window.location.href,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
        toast.success("Shared successfully");
      } else {
        await navigator.clipboard.writeText(window.location.href);
        toast.success("Link copied to clipboard");
      }
    } catch (err: any) {
      if (err.name !== "AbortError") {
        toast.error("Failed to share");
      }
    }
  };

  const handleDownload = async (bookingId: string) => {
    const element = document.getElementById(`booking-card-${bookingId}`);
    if (!element) {
      toast.error("Card not found");
      return;
    }

    const toastId = toast.loading("Generating PDF...");

    try {
      const { toPng } = await import("html-to-image");
      const jsPDF = (await import("jspdf")).jsPDF;

      // Use html-to-image which has better support for modern CSS (oklch, oklab, etc.)
      const dataUrl = await toPng(element, {
        quality: 1,
        pixelRatio: 2,
        backgroundColor: "#0A0D11",
        cacheBust: true,
      });

      const pdf = new jsPDF({
        orientation: element.offsetWidth > element.offsetHeight ? "landscape" : "portrait",
        unit: "px",
        format: [element.offsetWidth, element.offsetHeight],
      });

      pdf.addImage(dataUrl, "PNG", 0, 0, element.offsetWidth, element.offsetHeight);
      pdf.save(`booking-${bookingId}.pdf`);

      toast.success("Downloaded successfully", { id: toastId });
    } catch (error) {
      console.error("PDF Error:", error);
      toast.error("Failed to generate PDF. Please try again.");
      toast.dismiss(toastId);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-hero">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
      </div>
    );
  }

  if (error || (!booking && !order)) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-hero px-6 text-center">
        <AlertCircle className="w-16 h-16 text-destructive mb-4" />
        <h1 className="font-display font-black text-3xl uppercase text-foreground mb-2">Order Not Found</h1>
        <p className="font-body text-muted-foreground max-w-sm mb-8">
          We couldn't retrieve your details. Please check your email or contact support.
        </p>
        <Button asChild variant="cta">
          <Link href="/">RETURN HOME</Link>
        </Button>
      </div>
    );
  }

  const items = order ? order.bookings : [booking as any];
  const displayId = orderId || id || "";

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-hero py-8 sm:py-12 px-4 sm:px-6">
      <div className="max-w-2xl w-full">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="bg-background-secondary border border-border/10 rounded-2xl p-5 sm:p-8 md:p-12 shadow-2xl flex flex-col items-center text-center relative overflow-hidden"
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

          <h1 className="font-display font-black text-2xl sm:text-4xl uppercase text-foreground">You're All Set!</h1>
          <p className="font-body text-muted-foreground mt-2 max-w-sm mx-auto">
            Check your inbox — your passes are waiting. See you on the track.
          </p>

          <div className="my-8 w-full">
            <div className="flex justify-between items-center mb-6 bg-background-elevated p-4 rounded-xl border border-border/10">
              <span className="font-display text-xs uppercase tracking-[0.2em] text-muted-foreground">Order Reference</span>
              <div className="flex items-center gap-2">
                <span className="font-mono text-base text-foreground font-bold tracking-wider">
                  {order?.orderCode || booking?.bookingCode || displayId}
                </span>
                <Button variant="ghost" size="icon" onClick={() => handleCopy(order?.orderCode || booking?.bookingCode || displayId)} className="text-muted-foreground hover:text-primary shrink-0">
                  <Copy className="w-4 h-4" />
                </Button>
              </div>
            </div>

            <div className="space-y-6">
              {items.map((b: any, index: number) => (
                <Card 
                  key={b.id} 
                  id={`booking-card-${b.id}`}
                  className="w-full bg-background-elevated border-border/10 overflow-hidden text-left"
                >
                  <div className="flex flex-col md:flex-row">
                    <div className="p-6 md:p-8 flex-1">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <Badge variant={b.status === "confirmed" ? "confirmed" : "pending"} className="uppercase text-[10px] mb-2">
                            {b.status}
                          </Badge>
                          <h3 className="font-display font-black text-xl uppercase text-foreground">{b.activity?.name}</h3>
                        </div>
                        <span className="font-mono text-xs text-muted-foreground bg-background px-2 py-1 rounded">
                          #{b.bookingCode}
                        </span>
                      </div>
                      
                      <div className="space-y-2 mb-6">
                        <div className="flex justify-between font-body text-sm">
                          <span className="text-muted-foreground">Name</span>
                          <span className="font-bold text-right truncate pl-4">{order?.customerName || booking?.customerName || b.customerName || "N/A"}</span>
                        </div>
                        <div className="flex justify-between font-body text-sm">
                          <span className="text-muted-foreground">Email</span>
                          <span className="font-bold text-right truncate pl-4 max-w-[180px] sm:max-w-[250px]" title={order?.customerEmail || booking?.customerEmail || b.customerEmail}>{order?.customerEmail || booking?.customerEmail || b.customerEmail || "N/A"}</span>
                        </div>
                        <div className="flex justify-between font-body text-sm">
                          <span className="text-muted-foreground">Phone</span>
                          <span className="font-bold text-right pl-4">{order?.customerPhone || booking?.customerPhone || b.customerPhone || "N/A"}</span>
                        </div>
                        <div className="flex justify-between font-body text-sm">
                          <span className="text-muted-foreground">Date</span>
                          <span className="font-bold text-right pl-4">{b.bookingDate && format(new Date(b.bookingDate), "MMM dd, yyyy")}</span>
                        </div>
                        <div className="flex justify-between font-body text-sm">
                          <span className="text-muted-foreground">Package</span>
                          <span className="font-bold text-right pl-4">{b.pricingOption?.label}</span>
                        </div>
                        <div className="flex justify-between font-body text-sm">
                          <span className="text-muted-foreground">Guests</span>
                          <span className="font-bold text-right pl-4">{b.playerCount}</span>
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="h-8 text-[10px] tracking-widest uppercase"
                          onClick={() => handleDownload(b.id)}
                        >
                          <Download className="w-3 h-3 mr-1" /> PDF
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="h-8 text-[10px] tracking-widest uppercase"
                          onClick={() => handleShare(b)}
                        >
                          <Share2 className="w-3 h-3 mr-1" /> Share
                        </Button>
                      </div>
                    </div>
                    
                    <div className="bg-white p-6 flex items-center justify-center border-t md:border-t-0 md:border-l border-border/10 shrink-0">
                      <QRDisplay value={b.qrData || JSON.stringify({ code: b.bookingCode })} size={140} />
                    </div>
                  </div>
                </Card>
              ))}
            </div>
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
