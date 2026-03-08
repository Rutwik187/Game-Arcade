"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import { Users, CreditCard, Activity, ArrowUpRight } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const RevenueChart = dynamic(() => import("@/components/admin/revenue-chart"), { 
  ssr: false, 
  loading: () => <div className="h-[350px] w-full bg-background-elevated animate-pulse rounded-xl" />
});

const RECENT_BOOKINGS = [
  { id: "HO-8472", name: "Rahul Verma", activity: "Pro Go-Karting", amount: "₹998", status: "confirmed" },
  { id: "HO-8473", name: "Sneha Patel", activity: "Tactical Paintball", amount: "₹2396", status: "pending" },
  { id: "HO-8474", name: "Amit Singh", activity: "Neon Bowling", amount: "₹798", status: "used" },
  { id: "HO-8475", name: "Priya Sharma", activity: "Kids Karting", amount: "₹598", status: "cancelled" },
];

export default function DashboardPage() {
  return (
    <div className="space-y-6 max-w-[1600px] w-full mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="font-display text-3xl font-black uppercase tracking-tight text-foreground">Dashboard Overview</h1>
          <p className="font-body text-muted-foreground">Monitor your real-time performance and recent activity.</p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-background-secondary border-border/10">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="font-display text-sm uppercase tracking-widest text-muted-foreground font-semibold">Total Revenue</CardTitle>
            <CreditCard className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <div className="font-stat text-4xl text-foreground font-bold">₹48,230</div>
              <Badge variant="secondary" className="bg-success/10 text-success border-success/20">↑ 12%</Badge>
            </div>
            <p className="text-xs text-muted-foreground font-body mt-1">
              +20.1% from last month
            </p>
          </CardContent>
        </Card>
        
        <Card className="bg-background-secondary border-border/10">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="font-display text-sm uppercase tracking-widest text-muted-foreground font-semibold">Bookings</CardTitle>
            <Activity className="h-4 w-4 text-secondary" />
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <div className="font-stat text-4xl text-foreground font-bold">+573</div>
              <Badge variant="secondary" className="bg-success/10 text-success border-success/20">↑ 8%</Badge>
            </div>
            <p className="text-xs text-muted-foreground font-body mt-1">
              +42 new bookings today
            </p>
          </CardContent>
        </Card>

        <Card className="bg-background-secondary border-border/10">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="font-display text-sm uppercase tracking-widest text-muted-foreground font-semibold">Active Players</CardTitle>
            <Users className="h-4 w-4 text-foreground" />
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <div className="font-stat text-4xl text-foreground font-bold">+2350</div>
            </div>
            <p className="text-xs text-muted-foreground font-body mt-1">
              +180 since last week
            </p>
          </CardContent>
        </Card>

        <Card className="bg-background-secondary border-border/10">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="font-display text-sm uppercase tracking-widest text-muted-foreground font-semibold">Cancellation Rate</CardTitle>
            <Activity className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
               <div className="font-stat text-4xl text-foreground font-bold">2.4%</div>
               <Badge variant="secondary" className="bg-destructive/10 text-destructive border-destructive/20">↓ 1%</Badge>
            </div>
            <p className="text-xs text-muted-foreground font-body mt-1">
              Low cancellation rate
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-7 gap-6">
        {/* Chart */}
        <Card className="col-span-1 lg:col-span-4 bg-background-secondary border-border/10">
          <CardHeader>
            <CardTitle className="font-display uppercase tracking-widest text-base">Revenue Overview</CardTitle>
          </CardHeader>
          <CardContent className="pl-2">
            <RevenueChart />
          </CardContent>
        </Card>

        {/* Recent Bookings */}
        <Card className="col-span-1 lg:col-span-3 bg-background-secondary border-border/10 flex flex-col">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="font-display uppercase tracking-widest text-base">Recent Bookings</CardTitle>
            <div className="flex items-center text-xs text-primary hover:underline cursor-pointer font-body uppercase tracking-widest">
              View All <ArrowUpRight className="w-3 h-3 ml-1" />
            </div>
          </CardHeader>
          <CardContent className="flex-1">
             <div className="border border-border/10 rounded-lg overflow-hidden bg-background-elevated">
               <Table>
                 <TableHeader>
                   <TableRow className="border-border/10 hover:bg-transparent">
                     <TableHead className="font-body uppercase text-xs tracking-widest text-muted-foreground">Customer</TableHead>
                     <TableHead className="font-body uppercase text-xs tracking-widest text-muted-foreground">Status</TableHead>
                     <TableHead className="text-right font-body uppercase text-xs tracking-widest text-muted-foreground">Amount</TableHead>
                   </TableRow>
                 </TableHeader>
                 <TableBody>
                   {RECENT_BOOKINGS.map((booking) => (
                     <TableRow key={booking.id} className="border-border/10 hover:bg-background-secondary transition-colors">
                       <TableCell className="py-3">
                         <div className="font-body font-medium text-foreground">{booking.name}</div>
                         <div className="text-xs text-muted-foreground font-mono">{booking.id}</div>
                       </TableCell>
                       <TableCell className="py-3">
                         <Badge variant={booking.status as any} className="text-[10px] scale-90 -ml-2">{booking.status}</Badge>
                       </TableCell>
                       <TableCell className="text-right font-mono text-secondary py-3">{booking.amount}</TableCell>
                     </TableRow>
                   ))}
                 </TableBody>
               </Table>
             </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
