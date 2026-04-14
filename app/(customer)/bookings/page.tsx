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
        <Loader2 className="w-10 h-10 animate-spin text-secondary" />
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
        <Button asChild className="bg-secondary hover:bg-secondary/90 text-white font-display tracking-widest text-[11px] h-12 px-8 rounded-xl shadow-lg shadow-secondary/20 transition-all hover:-translate-y-0.5">
           <Link href="/book">BOOK NEW ACTIVITY</Link>
        </Button>
      </div>

      {bookings.length === 0 ? (
        <Card className="bg-white border-dashed border-2 border-secondary/20 p-12 text-center rounded-3xl shadow-sm">
          <CardContent className="space-y-4">
             <div className="w-16 h-16 bg-secondary/10 rounded-full flex items-center justify-center mx-auto">
                <Ticket className="w-8 h-8 text-secondary" />
             </div>
             <h3 className="font-display text-xl font-bold uppercase text-foreground">No Bookings Yet</h3>
             <p className="text-foreground-muted max-w-md mx-auto">You haven't booked any activities yet. Ready to experience High Octane?</p>
             <Button asChild className="mt-4 bg-secondary hover:bg-secondary/90 text-white font-display tracking-widest text-[11px] h-11 px-8 rounded-xl shadow-md" >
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
              <Card className="group bg-white border-secondary/10 overflow-hidden hover:border-secondary/40 transition-all duration-300 shadow-sm hover:shadow-xl rounded-2xl">
                <CardContent className="p-0">
                  <div className="flex flex-col md:flex-row">
                    <div className="p-6 md:p-8 flex-1 space-y-6">
                      <div className="flex justify-between items-start">
                        <div className="space-y-1">
                           <Badge variant={booking.status as any} className="uppercase text-[10px] tracking-widest">{booking.status}</Badge>
                           <h3 className="font-display text-2xl font-black uppercase text-foreground group-hover:text-secondary transition-colors">{booking.activity.name}</h3>
                        </div>
                        <span className="font-mono text-[10px] text-foreground-muted tracking-widest bg-background-secondary px-2 py-0.5 rounded border border-secondary/10">{booking.bookingCode}</span>
                      </div>

                      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-background-secondary flex items-center justify-center border border-secondary/10">
                             <Calendar className="w-5 h-5 text-secondary" />
                          </div>
                          <div>
                            <p className="text-[10px] uppercase tracking-widest text-foreground-muted font-bold">Date</p>
                            <p className="font-body text-sm font-bold text-foreground">{format(new Date(booking.bookingDate), "MMM dd, yyyy")}</p>
                          </div>
                        </div>

                         <div className="flex items-center gap-3">
                           <div className="w-10 h-10 rounded-lg bg-background-secondary flex items-center justify-center border border-secondary/10">
                              <Ticket className="w-5 h-5 text-secondary" />
                           </div>
                           <div>
                             <p className="text-[10px] uppercase tracking-widest text-foreground-muted font-bold">Package</p>
                             <p className="font-body text-sm font-bold text-foreground">{booking.pricingOption?.label || "—"}</p>
                           </div>
                        </div>

                        <div className="flex items-center gap-3">
                           <div className="w-10 h-10 rounded-lg bg-background-secondary flex items-center justify-center border border-secondary/10">
                              <Ticket className="w-5 h-5 text-secondary" />
                           </div>
                           <div>
                             <p className="text-[10px] uppercase tracking-widest text-foreground-muted font-bold">Players</p>
                             <p className="font-body text-sm font-bold text-foreground">{booking.playerCount} Pax</p>
                           </div>
                        </div>

                        <div className="flex items-center gap-3">
                           <div className="w-10 h-10 rounded-lg bg-background-secondary flex items-center justify-center border border-secondary/10">
                              <MapPin className="w-5 h-5 text-secondary" />
                           </div>
                           <div>
                             <p className="text-[10px] uppercase tracking-widest text-foreground-muted font-bold">Location</p>
                             <p className="font-body text-sm font-bold text-foreground">Main Arena</p>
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
                              <Button asChild variant="outline" className="w-full border-secondary/20 hover:bg-secondary/10 hover:text-secondary hover:border-secondary/40 shadow-sm transition-all rounded-xl h-11">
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
