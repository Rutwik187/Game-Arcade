"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { format } from "date-fns";
import { Users, CreditCard, Activity, ArrowUpRight, Clock, Loader2 } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useDashboard } from "@/lib/hooks/use-dashboard";

const RevenueChart = dynamic(() => import("@/components/admin/revenue-chart"), { 
  ssr: false, 
  loading: () => <div className="h-[350px] w-full bg-background-elevated animate-pulse rounded-xl" />
});

export default function DashboardPage() {
  const { data: dashboard, isLoading } = useDashboard();
  const d = dashboard as any;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <Loader2 className="w-10 h-10 animate-spin text-secondary" />
      </div>
    );
  }

  const today = d?.today || { revenue: 0, bookings: 0, pending: 0 };
  const recentBookings = d?.recentBookings || [];
  const activityBreakdown = d?.activityBreakdown || [];
  const revenueByDay = d?.week?.revenueByDay || [];

  return (
    <div className="space-y-8 max-w-[1600px] w-full mx-auto pb-10">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="font-display text-4xl font-black uppercase tracking-tightest text-foreground">
            System <span className="text-primary italic">Intelligence</span>
          </h1>
          <p className="font-body text-foreground-subtle text-sm">Real-time telemetry and operational metrics.</p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-6">
        <Card className="bg-glass-dark border-border-accent/20 shadow-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 rounded-full -mr-12 -mt-12 blur-3xl group-hover:bg-primary/10 transition-colors" />
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative z-10">
            <CardTitle className="font-display text-[10px] uppercase tracking-[0.25em] text-primary font-black">Daily Revenue</CardTitle>
            <CreditCard className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent className="relative z-10">
            <div className="font-display text-4xl text-foreground font-black tracking-tighter">₹{(today.revenue || 0).toLocaleString("en-IN")}</div>
            <p className="text-[10px] text-foreground-subtle uppercase tracking-widest font-black mt-2">
              <span className="text-primary">{today.bookings || 0}</span> confirmed hits
            </p>
          </CardContent>
        </Card>

        <Card className="bg-glass-dark border-border-accent/20 shadow-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-secondary/5 rounded-full -mr-12 -mt-12 blur-3xl group-hover:bg-secondary/10 transition-colors" />
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative z-10">
            <CardTitle className="font-display text-[10px] uppercase tracking-[0.25em] text-primary font-black">Gift Sales</CardTitle>
            <Users className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent className="relative z-10">
            <div className="font-display text-4xl text-foreground font-black tracking-tighter">₹{(today.giftCardRevenue || 0).toLocaleString("en-IN")}</div>
            <p className="text-[10px] text-foreground-subtle uppercase tracking-widest font-black mt-2">
              <span className="text-secondary">{today.giftCardCount || 0}</span> activations
            </p>
          </CardContent>
        </Card>

        <Card className="bg-glass-dark border-border-accent/20 shadow-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-success/5 rounded-full -mr-12 -mt-12 blur-3xl group-hover:bg-success/10 transition-colors" />
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative z-10">
            <CardTitle className="font-display text-[10px] uppercase tracking-[0.25em] text-success font-black">Confirmed</CardTitle>
            <Activity className="h-4 w-4 text-success" />
          </CardHeader>
          <CardContent className="relative z-10">
            <div className="font-display text-4xl text-foreground font-black tracking-tighter">{today.bookings || 0}</div>
            <p className="text-[10px] text-foreground-subtle uppercase tracking-widest font-black mt-2">
               Verified check-ins
            </p>
          </CardContent>
        </Card>

        <Card className="bg-glass-dark border-border-accent/20 shadow-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-warning/5 rounded-full -mr-12 -mt-12 blur-3xl group-hover:bg-warning/10 transition-colors" />
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative z-10">
            <CardTitle className="font-display text-[10px] uppercase tracking-[0.25em] text-warning font-black">Pending</CardTitle>
            <Clock className="h-4 w-4 text-warning" />
          </CardHeader>
          <CardContent className="relative z-10">
            <div className="font-display text-4xl text-foreground font-black tracking-tighter">{today.pending || 0}</div>
            <p className="text-[10px] text-foreground-subtle uppercase tracking-widest font-black mt-2">
              Awaiting confirmation
            </p>
          </CardContent>
        </Card>

        <Card className="bg-glass-dark border-border-accent/20 shadow-2xl relative overflow-hidden group">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative z-10">
            <CardTitle className="font-display text-[10px] uppercase tracking-[0.25em] text-foreground-subtle font-black">Active Nodes</CardTitle>
            <Users className="h-4 w-4 text-foreground-subtle" />
          </CardHeader>
          <CardContent className="relative z-10">
            <div className="font-display text-4xl text-foreground font-black tracking-tighter">{activityBreakdown.length}</div>
            <p className="text-[10px] text-foreground-subtle uppercase tracking-widest font-black mt-2">
              Game types active
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-7 gap-6">
        {/* Chart */}
        <Card className="col-span-1 lg:col-span-4 bg-background-elevated/40 border-border/10 shadow-2xl rounded-2xl overflow-hidden backdrop-blur-sm">
          <CardHeader className="border-b border-border/5 bg-white/5 p-6">
            <CardTitle className="font-display uppercase tracking-[0.2em] text-xs font-black text-foreground">
              Revenue Analytics <span className="text-primary opacity-50 ml-2">— 7D TELEMETRY</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <RevenueChart data={revenueByDay} />
          </CardContent>
        </Card>

        {/* Recent Bookings */}
        <Card className="col-span-1 lg:col-span-3 bg-background-elevated/40 border-border/10 shadow-2xl flex flex-col rounded-2xl overflow-hidden backdrop-blur-sm">
          <CardHeader className="flex flex-row items-center justify-between p-6 border-b border-border/5 bg-white/5">
            <CardTitle className="font-display uppercase tracking-[0.2em] text-xs font-black text-foreground">Log Stream</CardTitle>
            <Link href="/admin/bookings" className="group flex items-center text-[10px] text-primary hover:text-primary/80 transition-all font-black uppercase tracking-[0.2em]">
              Access All <ArrowUpRight className="w-3.5 h-3.5 ml-1 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </Link>
          </CardHeader>
          <CardContent className="p-0 flex-1">
             <div className="overflow-hidden">
               <Table>
                 <TableHeader className="bg-white/5">
                   <TableRow className="border-border/5 hover:bg-transparent">
                     <TableHead className="font-display uppercase text-[10px] tracking-widest text-foreground-subtle font-black px-6 py-4">Customer</TableHead>
                     <TableHead className="font-display uppercase text-[10px] tracking-widest text-foreground-subtle font-black">Status</TableHead>
                     <TableHead className="text-right font-display uppercase text-[10px] tracking-widest text-foreground-subtle font-black px-6">Impact</TableHead>
                   </TableRow>
                 </TableHeader>
                 <TableBody>
                   {recentBookings.length > 0 ? (
                     recentBookings.slice(0, 5).map((booking: any) => (
                       <TableRow key={booking.id} className="border-border/5 hover:bg-white/5 transition-colors group">
                         <TableCell className="py-4 px-6">
                           <div className="font-display font-black text-sm text-foreground uppercase tracking-tighter truncate max-w-[150px]">{booking.customerName}</div>
                           <div className="text-[10px] text-foreground-subtle font-mono tracking-widest mt-1 opacity-60 uppercase">{booking.bookingCode}</div>
                         </TableCell>
                         <TableCell className="py-4">
                           <Badge variant={booking.status as any} className="text-[9px] uppercase font-black tracking-widest py-0.5 px-2 bg-primary/10 text-primary border-primary/20">{booking.status}</Badge>
                         </TableCell>
                         <TableCell className="text-right font-mono text-primary font-black py-4 px-6">₹{booking.totalAmount}</TableCell>
                       </TableRow>
                     ))
                   ) : (
                     <TableRow>
                       <TableCell colSpan={3} className="h-24 text-center text-foreground-subtle font-display uppercase tracking-widest text-xs">
                         Log empty
                       </TableCell>
                     </TableRow>
                   )}
                 </TableBody>
               </Table>
             </div>
          </CardContent>
        </Card>
      </div>

      {/* Activity-wise Performance */}
      {activityBreakdown.length > 0 && (
        <Card className="bg-background-elevated/40 border-border/10 shadow-2xl rounded-2xl overflow-hidden backdrop-blur-sm">
          <CardHeader className="border-b border-border/5 bg-white/5 p-6">
            <CardTitle className="font-display uppercase tracking-[0.2em] text-xs font-black text-foreground">Sector Performance</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-hidden">
              <Table>
                <TableHeader className="bg-white/5">
                  <TableRow className="border-border/5 hover:bg-transparent">
                    <TableHead className="font-display uppercase text-[10px] tracking-widest text-foreground-subtle font-black px-6 py-4">Activity Sector</TableHead>
                    <TableHead className="text-center font-display uppercase text-[10px] tracking-widest text-foreground-subtle font-black">Engagement</TableHead>
                    <TableHead className="text-right font-display uppercase text-[10px] tracking-widest text-foreground-subtle font-black px-6">Revenue Yield</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {activityBreakdown.map((item: any) => (
                    <TableRow key={item.activityId} className="border-border/5 hover:bg-white/5 transition-colors group">
                      <TableCell className="font-display uppercase font-black text-sm text-foreground tracking-tight py-4 px-6">{item.name}</TableCell>
                      <TableCell className="text-center font-mono text-foreground font-bold py-4">{item.bookings || 0}</TableCell>
                      <TableCell className="text-right font-mono text-primary font-black py-4 px-6">₹{(item.revenue || 0).toLocaleString("en-IN")}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
