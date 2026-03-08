"use client";

import * as React from "react";
import { Search, Filter, MoreHorizontal, CheckCircle2, XCircle } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const BOOKINGS = [
  { id: "HO-8472", customer: "Rahul Verma", email: "rahul@example.com", activity: "Pro Go-Karting", date: "Oct 24, 4:00 PM", amount: "₹998", status: "confirmed", players: 2 },
  { id: "HO-8473", customer: "Sneha Patel", email: "sneha@example.com", activity: "Tactical Paintball", date: "Oct 25, 2:00 PM", amount: "₹2396", status: "pending", players: 4 },
  { id: "HO-8474", customer: "Amit Singh", email: "amit@example.com", activity: "Neon Bowling", date: "Oct 22, 8:00 PM", amount: "₹798", status: "used", players: 2 },
  { id: "HO-8475", customer: "Priya Sharma", email: "priya@example.com", activity: "Kids Karting", date: "Oct 26, 10:00 AM", amount: "₹598", status: "cancelled", players: 2 },
  { id: "HO-8476", customer: "Karan Johar", email: "karan@example.com", activity: "Pro Go-Karting", date: "Oct 24, 5:00 PM", amount: "₹1497", status: "confirmed", players: 3 },
];

export default function BookingsPage() {
  const [searchTerm, setSearchTerm] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("all");

  const filteredBookings = BOOKINGS.filter(b => {
    const matchesSearch = b.customer.toLowerCase().includes(searchTerm.toLowerCase()) || b.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "all" || b.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6 max-w-[1600px] w-full mx-auto">
      <div>
        <h1 className="font-display text-3xl font-black uppercase tracking-tight text-foreground">Booking Management</h1>
        <p className="font-body text-muted-foreground">View and manage all customer bookings.</p>
      </div>

      {/* Filters */}
      <div className="bg-background-secondary border border-border/10 p-4 rounded-xl flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="flex flex-col md:flex-row gap-4 w-full md:w-auto flex-1">
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Search by ID or customer..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 h-10 w-full bg-background-elevated border-border/20"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full md:w-[180px] h-10 bg-background-elevated border-border/20">
              <SelectValue placeholder="Filter Status" />
            </SelectTrigger>
            <SelectContent className="bg-background-secondary border-border/20">
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="confirmed">Confirmed</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="used">Used</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Button variant="outline" className="w-full md:w-auto h-10 border-border/20">
          <Filter className="w-4 h-4 mr-2" />
          More Filters
        </Button>
      </div>

      {/* Table */}
      <div className="border border-border/10 rounded-xl overflow-hidden bg-background-secondary flex-col flex h-[calc(100vh-280px)] min-h-[400px]">
        <div className="flex-1 overflow-auto">
          <Table>
            <TableHeader className="bg-background-elevated sticky top-0 z-10">
              <TableRow className="border-border/10 hover:bg-transparent">
                <TableHead className="font-body uppercase text-xs tracking-widest text-muted-foreground py-4">Booking ID</TableHead>
                <TableHead className="font-body uppercase text-xs tracking-widest text-muted-foreground py-4">Customer</TableHead>
                <TableHead className="font-body uppercase text-xs tracking-widest text-muted-foreground py-4">Activity</TableHead>
                <TableHead className="font-body uppercase text-xs tracking-widest text-muted-foreground py-4">Date & Time</TableHead>
                <TableHead className="font-body uppercase text-xs tracking-widest text-muted-foreground py-4">Status</TableHead>
                <TableHead className="text-right font-body uppercase text-xs tracking-widest text-muted-foreground py-4">Amount</TableHead>
                <TableHead className="w-[50px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredBookings.length > 0 ? (
                filteredBookings.map((booking) => (
                  <TableRow key={booking.id} className="border-border/10 hover:bg-background-elevated transition-colors">
                    <TableCell className="font-mono font-bold text-foreground py-3">{booking.id}</TableCell>
                    <TableCell className="py-3">
                      <div className="font-body font-medium text-foreground">{booking.customer}</div>
                      <div className="text-xs text-muted-foreground font-body">{booking.email}</div>
                    </TableCell>
                    <TableCell className="py-3 text-sm text-foreground">
                      {booking.activity} <span className="text-muted-foreground">({booking.players}p)</span>
                    </TableCell>
                    <TableCell className="py-3 text-sm text-foreground">{booking.date}</TableCell>
                    <TableCell className="py-3">
                      <Badge variant={booking.status as any} className="text-xs">{booking.status}</Badge>
                    </TableCell>
                    <TableCell className="text-right font-mono text-secondary py-3">{booking.amount}</TableCell>
                    <TableCell className="py-3">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0">
                            <span className="sr-only">Open menu</span>
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-[160px] bg-background-secondary border-border/20 text-foreground">
                          <DropdownMenuLabel className="font-display uppercase tracking-widest text-xs">Actions</DropdownMenuLabel>
                          <DropdownMenuSeparator className="bg-border/10" />
                          <DropdownMenuItem className="font-body text-sm cursor-pointer hover:bg-background-elevated">
                            View Details
                          </DropdownMenuItem>
                          <DropdownMenuItem className="font-body text-sm cursor-pointer hover:bg-background-elevated">
                            Reschedule
                          </DropdownMenuItem>
                          <DropdownMenuSeparator className="bg-border/10" />
                          <DropdownMenuItem className="text-success font-body text-sm cursor-pointer hover:bg-success/10 group">
                            <CheckCircle2 className="w-4 h-4 mr-2" /> Mark as Used
                          </DropdownMenuItem>
                          <DropdownMenuItem className="text-destructive font-body text-sm cursor-pointer hover:bg-destructive/10 group">
                            <XCircle className="w-4 h-4 mr-2" /> Cancel Booking
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={7} className="h-24 text-center font-body text-muted-foreground">
                    No bookings found matching your filters.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
        <div className="p-4 bg-background-elevated border-t border-border/10 text-xs text-muted-foreground font-body text-right">
          Showing {filteredBookings.length} bookings
        </div>
      </div>
    </div>
  );
}
