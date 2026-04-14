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
    <div className="space-y-6 max-w-[1600px] w-full mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="font-display text-3xl font-black uppercase tracking-tight text-foreground">Dashboard Overview</h1>
          <p className="font-body text-muted-foreground">Monitor your real-time performance and recent activity.</p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-6">
        <Card className="bg-white border-secondary/10 shadow-sm border-t-4 border-t-secondary/40">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="font-display text-sm uppercase tracking-widest text-foreground-muted font-bold">Today's Revenue</CardTitle>
            <CreditCard className="h-4 w-4 text-secondary" />
          </CardHeader>
          <CardContent>
            <div className="font-stat text-4xl text-foreground font-bold">₹{(today.revenue || 0).toLocaleString("en-IN")}</div>
            <p className="text-xs text-foreground-muted font-body mt-1">
              From {today.bookings || 0} bookings
            </p>
          </CardContent>
        </Card>

        <Card className="bg-white border-secondary/10 shadow-sm border-t-4 border-t-secondary">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="font-display text-sm uppercase tracking-widest text-foreground-muted font-bold">Gift Card Sales</CardTitle>
            <Users className="h-4 w-4 text-secondary" />
          </CardHeader>
          <CardContent>
            <div className="font-stat text-4xl text-foreground font-bold">₹{(today.giftCardRevenue || 0).toLocaleString("en-IN")}</div>
            <p className="text-xs text-foreground-muted font-body mt-1">
              {today.giftCardCount || 0} cards sold today
            </p>
          </CardContent>
        </Card>
        <Card className="bg-white border-secondary/10 shadow-sm border-t-4 border-t-emerald-500/40">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="font-display text-sm uppercase tracking-widest text-foreground-muted font-bold">Today's Bookings</CardTitle>
            <Activity className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="font-stat text-4xl text-foreground font-bold">{today.bookings || 0}</div>
            <p className="text-xs text-foreground-muted font-body mt-1">
              Confirmed bookings today
            </p>
          </CardContent>
        </Card>

        <Card className="bg-white border-secondary/10 shadow-sm border-t-4 border-t-amber-500/40">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="font-display text-sm uppercase tracking-widest text-foreground-muted font-bold">Pending Confirms</CardTitle>
            <Clock className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="font-stat text-4xl text-foreground font-bold">{today.pending || 0}</div>
            <p className="text-xs text-foreground-muted font-body mt-1">
              Awaiting admin scan
            </p>
          </CardContent>
        </Card>

        <Card className="bg-white border-secondary/10 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="font-display text-sm uppercase tracking-widest text-foreground-muted font-bold">Activities</CardTitle>
            <Users className="h-4 w-4 text-foreground-muted" />
          </CardHeader>
          <CardContent>
            <div className="font-stat text-4xl text-foreground font-bold">{activityBreakdown.length}</div>
            <p className="text-xs text-foreground-muted font-body mt-1">
              Active game types
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-7 gap-6">
        {/* Chart */}
        <Card className="col-span-1 lg:col-span-4 bg-white border-secondary/10 shadow-sm rounded-2xl overflow-hidden">
          <CardHeader className="border-b border-secondary/5 bg-background-secondary/30">
            <CardTitle className="font-display uppercase tracking-[0.1em] text-sm font-black text-foreground">Revenue Overview <span className="text-secondary">(Weekly)</span></CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <RevenueChart data={revenueByDay} />
          </CardContent>
        </Card>

        {/* Recent Bookings */}
        <Card className="col-span-1 lg:col-span-3 bg-white border-secondary/10 shadow-sm flex flex-col rounded-2xl overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between pb-3 border-b border-secondary/5 bg-background-secondary/30">
            <CardTitle className="font-display uppercase tracking-[0.1em] text-sm font-black text-foreground">Recent Activity</CardTitle>
            <Link href="/admin/bookings" className="flex items-center text-[10px] text-secondary hover:text-secondary/80 cursor-pointer font-display font-black uppercase tracking-[0.2em] transition-colors">
              View All <ArrowUpRight className="w-3.5 h-3.5 ml-1" />
            </Link>
          </CardHeader>
          <CardContent className="p-0 flex-1">
             <div className="overflow-hidden">
               <Table>
                 <TableHeader className="bg-background-secondary/50">
                   <TableRow className="border-secondary/10 hover:bg-transparent">
                     <TableHead className="font-display uppercase text-[10px] tracking-widest text-foreground-muted font-black px-6 py-4">Customer</TableHead>
                     <TableHead className="font-display uppercase text-[10px] tracking-widest text-foreground-muted font-black">Status</TableHead>
                     <TableHead className="text-right font-display uppercase text-[10px] tracking-widest text-foreground-muted font-black px-6">Amount</TableHead>
                   </TableRow>
                 </TableHeader>
                 <TableBody>
                   {recentBookings.length > 0 ? (
                     recentBookings.slice(0, 5).map((booking: any) => (
                       <TableRow key={booking.id} className="border-border/10 hover:bg-background-secondary transition-colors">
                         <TableCell className="py-3">
                           <div className="font-body font-medium text-foreground">{booking.customerName}</div>
                           <div className="text-xs text-muted-foreground font-mono">{booking.bookingCode}</div>
                         </TableCell>
                         <TableCell className="py-3">
                           <Badge variant={booking.status as any} className="text-[10px] scale-90 -ml-2">{booking.status}</Badge>
                         </TableCell>
                         <TableCell className="text-right font-mono text-secondary py-3">₹{booking.totalAmount}</TableCell>
                       </TableRow>
                     ))
                   ) : (
                     <TableRow>
                       <TableCell colSpan={3} className="h-24 text-center text-muted-foreground font-body">
                         No bookings yet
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
        <Card className="bg-background-secondary border-border/10">
          <CardHeader>
            <CardTitle className="font-display uppercase tracking-widest text-base">Activity-wise Performance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="border border-border/10 rounded-lg overflow-hidden bg-background-elevated">
              <Table>
                <TableHeader>
                  <TableRow className="border-border/10 hover:bg-transparent">
                    <TableHead className="font-body uppercase text-xs tracking-widest text-muted-foreground py-3">Activity</TableHead>
                    <TableHead className="text-center font-body uppercase text-xs tracking-widest text-muted-foreground py-3">Bookings</TableHead>
                    <TableHead className="text-right font-body uppercase text-xs tracking-widest text-muted-foreground py-3">Revenue</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {activityBreakdown.map((item: any) => (
                    <TableRow key={item.activityId} className="border-border/10 hover:bg-background-secondary transition-colors">
                      <TableCell className="font-display uppercase font-bold text-foreground py-3">{item.name}</TableCell>
                      <TableCell className="text-center font-mono text-foreground py-3">{item.bookings || 0}</TableCell>
                      <TableCell className="text-right font-mono text-secondary py-3">₹{(item.revenue || 0).toLocaleString("en-IN")}</TableCell>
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
