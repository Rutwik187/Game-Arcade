"use client";

import React from "react";
import { format } from "date-fns";
import { Ticket, Calendar, Clock, MapPin, ChevronRight, Loader2, QrCode, XCircle } from "lucide-react";
import Link from "next/link";
import { motion } from "framer-motion";

import { useUserBookings, useCancelBooking } from "@/lib/hooks/use-bookings";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";

export default function UserBookingsPage() {
  const { data: bookingsData, isLoading } = useUserBookings();
  const cancelBooking = useCancelBooking();
  const bookings = (bookingsData as any)?.data || (Array.isArray(bookingsData) ? bookingsData : []);

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-6 py-12 space-y-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h1 className="font-display text-4xl font-black uppercase tracking-tight text-foreground">My Bookings</h1>
          <p className="font-body text-muted-foreground mt-2">Manage your upcoming sessions and view past experiences.</p>
        </div>
        <Button asChild variant="cta">
           <Link href="/book">BOOK NEW ACTIVITY</Link>
        </Button>
      </div>

      {bookings.length === 0 ? (
        <Card className="bg-background-secondary border-dashed border-2 border-border/20 p-12 text-center">
          <CardContent className="space-y-4">
             <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
                <Ticket className="w-8 h-8 text-primary" />
             </div>
             <h3 className="font-display text-xl font-bold uppercase">No Bookings Yet</h3>
             <p className="text-muted-foreground max-w-md mx-auto">You haven't booked any activities yet. Ready to experience High Octane?</p>
             <Button asChild variant="glow" className="mt-4">
                <Link href="/book">EXPLORE ACTIVITIES</Link>
             </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-6">
          {bookings.map((booking: any, idx: number) => (
            <motion.div
              key={booking.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
            >
              <Card className="group bg-background-secondary border-border/10 overflow-hidden hover:border-primary/50 transition-all duration-300">
                <CardContent className="p-0">
                  <div className="flex flex-col md:flex-row">
                    <div className="p-6 md:p-8 flex-1 space-y-6">
                      <div className="flex justify-between items-start">
                        <div className="space-y-1">
                           <Badge variant={booking.status as any} className="uppercase text-[10px] tracking-widest">{booking.status}</Badge>
                           <h3 className="font-display text-2xl font-black uppercase text-foreground group-hover:text-primary transition-colors">{booking.activity.name}</h3>
                        </div>
                        <span className="font-mono text-xs text-muted-foreground">{booking.bookingCode}</span>
                      </div>

                      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-background-elevated flex items-center justify-center border border-border/10">
                             <Calendar className="w-5 h-5 text-primary" />
                          </div>
                          <div>
                            <p className="text-[10px] uppercase tracking-widest text-muted-foreground">Date</p>
                            <p className="font-body text-sm font-medium">{format(new Date(booking.bookingDate), "MMM dd, yyyy")}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                           <div className="w-10 h-10 rounded-lg bg-background-elevated flex items-center justify-center border border-border/10">
                              <Ticket className="w-5 h-5 text-primary" />
                           </div>
                           <div>
                             <p className="text-[10px] uppercase tracking-widest text-muted-foreground">Package</p>
                             <p className="font-body text-sm font-medium">{booking.pricingOption?.label || "—"}</p>
                           </div>
                        </div>

                        <div className="flex items-center gap-3">
                           <div className="w-10 h-10 rounded-lg bg-background-elevated flex items-center justify-center border border-border/10">
                              <Ticket className="w-5 h-5 text-primary" />
                           </div>
                           <div>
                             <p className="text-[10px] uppercase tracking-widest text-muted-foreground">Players</p>
                             <p className="font-body text-sm font-medium">{booking.playerCount} Pax</p>
                           </div>
                        </div>

                        <div className="flex items-center gap-3">
                           <div className="w-10 h-10 rounded-lg bg-background-elevated flex items-center justify-center border border-border/10">
                              <MapPin className="w-5 h-5 text-primary" />
                           </div>
                           <div>
                             <p className="text-[10px] uppercase tracking-widest text-muted-foreground">Location</p>
                             <p className="font-body text-sm font-medium">Main Arena</p>
                           </div>
                        </div>
                      </div>
                    </div>

                    <div className="bg-background-elevated md:w-48 lg:w-64 border-t md:border-t-0 md:border-l border-border/10 p-6 md:p-8 flex flex-col justify-center items-center gap-4">
                        {booking.status === "used" ? (
                           <div className="text-center space-y-4 w-full">
                              <div className="w-12 h-12 bg-secondary/10 rounded-full flex items-center justify-center mx-auto border border-secondary/20">
                                 <Ticket className="w-6 h-6 text-secondary" />
                              </div>
                              <div>
                                 <p className="font-display font-black text-secondary uppercase tracking-wider text-sm">Pass Used</p>
                                 {booking.usedAt && (
                                   <p className="text-[10px] text-muted-foreground uppercase mt-1">
                                     {format(new Date(booking.usedAt), "MMM dd, p")}
                                   </p>
                                 )}
                              </div>
                           </div>
                        ) : booking.status === "confirmed" || (booking.paymentStatus === "paid" && booking.status !== "cancelled") ? (
                           <div className="text-center space-y-4 w-full">
                              <Button asChild variant="outline" className="w-full border-primary/20 hover:bg-primary/10">
                                 <Link href={`/booking/confirmation?id=${booking.id}`}>
                                    <QrCode className="w-4 h-4 mr-2" />
                                    VIEW PASS
                                 </Link>
                              </Button>
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <Button variant="ghost" size="sm" className="w-full text-destructive hover:text-destructive hover:bg-destructive/10 text-xs">
                                    <XCircle className="w-3 h-3 mr-1" /> Cancel Booking
                                  </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent className="bg-background-secondary border-border/20">
                                  <AlertDialogHeader>
                                    <AlertDialogTitle className="font-display uppercase">Cancel this booking?</AlertDialogTitle>
                                    <AlertDialogDescription className="font-body">
                                      This action cannot be undone. Your booking for <strong>{booking.activity?.name}</strong> on {format(new Date(booking.bookingDate), "MMM dd, yyyy")} will be cancelled. Refunds are processed per our cancellation policy.
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel className="font-body">Keep Booking</AlertDialogCancel>
                                    <AlertDialogAction
                                      onClick={() => cancelBooking.mutate(booking.id)}
                                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90 font-body"
                                    >
                                      Yes, Cancel
                                    </AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
                              <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Present QR at counter</p>
                           </div>
                        ) : booking.status === "cancelled" ? (
                           <div className="text-center space-y-2">
                              <p className="font-display font-bold text-sm text-destructive uppercase">Cancelled</p>
                              <p className="text-[10px] text-muted-foreground uppercase tracking-widest">₹{booking.totalAmount}</p>
                           </div>
                        ) : (
                           <div className="text-center space-y-2">
                              <p className="font-display font-bold text-lg text-foreground uppercase">₹{booking.totalAmount}</p>
                              <p className="text-[10px] text-muted-foreground uppercase tracking-widest">{booking.paymentStatus === 'paid' ? 'Paid' : 'Payment Required'}</p>
                              {booking.status === 'pending' && booking.paymentStatus !== 'paid' && (
                                <>
                                  <Button size="sm" variant="cta" className="w-full mt-2" asChild>
                                     <Link href={`/booking/confirmation?id=${booking.id}`}>PAY NOW</Link>
                                  </Button>
                                  <AlertDialog>
                                    <AlertDialogTrigger asChild>
                                      <Button variant="ghost" size="sm" className="w-full text-destructive hover:text-destructive hover:bg-destructive/10 text-xs mt-1">
                                        <XCircle className="w-3 h-3 mr-1" /> Cancel
                                      </Button>
                                    </AlertDialogTrigger>
                                    <AlertDialogContent className="bg-background-secondary border-border/20">
                                      <AlertDialogHeader>
                                        <AlertDialogTitle className="font-display uppercase">Cancel this booking?</AlertDialogTitle>
                                        <AlertDialogDescription className="font-body">
                                          This action cannot be undone. Your pending booking will be cancelled.
                                        </AlertDialogDescription>
                                      </AlertDialogHeader>
                                      <AlertDialogFooter>
                                        <AlertDialogCancel className="font-body">Keep Booking</AlertDialogCancel>
                                        <AlertDialogAction
                                          onClick={() => cancelBooking.mutate(booking.id)}
                                          className="bg-destructive text-destructive-foreground hover:bg-destructive/90 font-body"
                                        >
                                          Yes, Cancel
                                        </AlertDialogAction>
                                      </AlertDialogFooter>
                                    </AlertDialogContent>
                                  </AlertDialog>
                                </>
                              )}
                           </div>
                        )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
