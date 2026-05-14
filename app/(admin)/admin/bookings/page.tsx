"use client";

import * as React from "react";
import { Search, MoreHorizontal, CheckCircle2, XCircle, Loader2, Download, Ticket } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";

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

import { useAdminBookings, useUpdateBookingStatus } from "@/lib/hooks/use-admin-bookings";

export default function BookingsPage() {
  const [searchTerm, setSearchTerm] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("confirmed_paid");

  // Map composite filter values to API params
  const getFilterParams = (filter: string) => {
    switch (filter) {
      case "confirmed_paid":
        return { status: "confirmed", paymentStatus: "paid" };
      case "pending":
        return { status: "pending" };
      case "pending_payment":
        return { paymentStatus: "pending" };
      case "all":
        return {};
      default:
        return { status: filter };
    }
  };

  const { data: bookingsRes, isLoading } = useAdminBookings({
    search: searchTerm,
    ...getFilterParams(statusFilter),
  });

  const [isDownloading, setIsDownloading] = React.useState(false);
  const updateStatus = useUpdateBookingStatus();
  const bookings = bookingsRes?.data || [];
  const totalInDb = bookingsRes?.pagination?.total || 0;

  const handleStatusUpdate = (id: string, status: string) => {
    updateStatus.mutate({ id, status });
  };

  const handleExport = async () => {
    try {
      setIsDownloading(true);
      const queryPayload: Record<string, string> = { export: "true" };
      if (searchTerm) queryPayload.search = searchTerm;
      const filters = getFilterParams(statusFilter);
      if (filters.status) queryPayload.status = filters.status;
      if (filters.paymentStatus) queryPayload.paymentStatus = filters.paymentStatus;
      
      const params = new URLSearchParams(queryPayload);

      const res = await fetch(`/api/admin/bookings?${params.toString()}`);
      if (!res.ok) throw new Error("Failed to fetch export data");
      const { data } = await res.json();

      if (!data || data.length === 0) {
        toast.error("No bookings found to export.");
        return;
      }

      // Format data for Excel
      const exportData = data.map((b: any) => ({
        "Booking ID": b.bookingCode,
        "Customer Name": b.customerName,
        "Customer Email": b.customerEmail,
        "Customer Phone": b.customerPhone || "",
        "Activity": b.activity?.name || "",
        "Package": b.pricingOption?.label || "",
        "Date": b.bookingDate,
        "Guests": b.playerCount,
        "Status": b.status.toUpperCase(),
        "Payment Status": b.paymentStatus.toUpperCase(),
        "Amount": b.totalAmount,
        "Coupon Code": b.order?.couponCode || "",
        "Coupon Discount": b.order?.couponDiscount ? `₹${Number(b.order.couponDiscount)}` : "",
        "Created At": format(new Date(b.createdAt), "yyyy-MM-dd HH:mm:ss"),
      }));

      // Dynamically import xlsx to avoid bloat
      const XLSX = await import("xlsx");
      const worksheet = XLSX.utils.json_to_sheet(exportData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Bookings");

      XLSX.writeFile(workbook, `bookings_export_${format(new Date(), "yyyyMMdd")}.xlsx`);
      toast.success("Export downloaded successfully!");
    } catch (error: any) {
      toast.error(error.message || "Failed to export data");
    } finally {
      setIsDownloading(false);
    }
  };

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
            <SelectContent className="bg-background-secondary border-border/20 text-foreground">
              <SelectItem value="confirmed_paid">Confirmed & Paid</SelectItem>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="pending">Pending Bookings</SelectItem>
              <SelectItem value="pending_payment">Payment Pending</SelectItem>
              <SelectItem value="confirmed">Confirmed</SelectItem>
              <SelectItem value="used">Used</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Button 
          variant="outline" 
          onClick={handleExport} 
          disabled={isDownloading || totalInDb === 0}
          className="w-full md:w-auto h-10 bg-background-elevated border-border/20 font-display tracking-widest text-xs uppercase"
        >
          {isDownloading ? (
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          ) : (
            <Download className="w-4 h-4 mr-2" />
          )}
          Download Excel
        </Button>
      </div>

      {/* Table */}
      <div className="border border-border/10 rounded-xl overflow-hidden bg-background-secondary flex-col flex h-[calc(100vh-280px)] min-h-[400px] relative">
        {isLoading && (
          <div className="absolute inset-0 bg-background/50 backdrop-blur-sm z-20 flex items-center justify-center">
             <Loader2 className="w-10 h-10 animate-spin text-primary" />
          </div>
        )}
        <div className="flex-1 overflow-auto">
          <Table>
            <TableHeader className="bg-background-elevated sticky top-0 z-10">
              <TableRow className="border-border/10 hover:bg-transparent">
                <TableHead className="font-body uppercase text-xs tracking-widest text-muted-foreground py-4">Booking ID</TableHead>
                <TableHead className="font-body uppercase text-xs tracking-widest text-muted-foreground py-4">Customer</TableHead>
                <TableHead className="font-body uppercase text-xs tracking-widest text-muted-foreground py-4">Activity</TableHead>
                <TableHead className="font-body uppercase text-xs tracking-widest text-muted-foreground py-4">Date</TableHead>
                <TableHead className="font-body uppercase text-xs tracking-widest text-muted-foreground py-4">Package/Pricing</TableHead>
                <TableHead className="font-body uppercase text-xs tracking-widest text-muted-foreground py-4">Status</TableHead>
                <TableHead className="font-body uppercase text-xs tracking-widest text-muted-foreground py-4">Coupon</TableHead>
                <TableHead className="text-right font-body uppercase text-xs tracking-widest text-muted-foreground py-4">Amount</TableHead>
                <TableHead className="w-[50px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {bookings.length > 0 ? (
                bookings.map((booking: any) => (
                  <TableRow key={booking.id} className="border-border/10 hover:bg-background-elevated transition-colors">
                    <TableCell className="font-mono font-bold text-foreground py-3">{booking.bookingCode}</TableCell>
                    <TableCell className="py-3">
                      <div className="font-body font-medium text-foreground">{booking.customerName}</div>
                      <div className="text-xs text-muted-foreground font-body">{booking.customerEmail}</div>
                      <div className="text-xs text-muted-foreground font-body">{booking.customerPhone}</div>
                    </TableCell>
                    <TableCell className="py-3 text-sm text-foreground">
                      {booking.activity.name} <span className="text-muted-foreground">({booking.playerCount}p)</span>
                    </TableCell>
                    <TableCell className="py-3 text-sm text-foreground">
                      {format(new Date(booking.bookingDate), "MMM dd, yyyy")}
                    </TableCell>
                    <TableCell className="py-3 text-sm text-muted-foreground">
                      {booking.pricingOption?.label}
                    </TableCell>
                    <TableCell className="py-3">
                      <Badge variant={booking.status as any} className="text-xs uppercase">{booking.status}</Badge>
                    </TableCell>
                    <TableCell className="py-3">
                      {booking.order?.couponCode ? (
                        <div className="flex flex-col gap-0.5">
                          <div className="flex items-center gap-1.5">
                            <Ticket className="w-3 h-3 text-primary" />
                            <span className="font-mono font-black text-xs text-primary tracking-wider">{booking.order.couponCode}</span>
                          </div>
                          {booking.order.couponDiscount && Number(booking.order.couponDiscount) > 0 && (
                            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">-₹{Number(booking.order.couponDiscount)}</span>
                          )}
                        </div>
                      ) : (
                        <span className="text-xs text-muted-foreground/40">—</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right font-mono text-secondary py-3">₹{booking.totalAmount}</TableCell>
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
                          {booking.status === "pending" && (
                            <DropdownMenuItem 
                              className="font-body text-sm cursor-pointer hover:bg-background-elevated text-success"
                              onClick={() => handleStatusUpdate(booking.id, "confirmed")}
                            >
                              <CheckCircle2 className="w-4 h-4 mr-2" /> Confirm
                            </DropdownMenuItem>
                          )}
                          {(booking.status === "confirmed" || booking.paymentStatus === "paid") && booking.status !== "used" && (
                            <DropdownMenuItem 
                              className="font-body text-sm cursor-pointer hover:bg-background-elevated text-secondary"
                              onClick={() => handleStatusUpdate(booking.id, "used")}
                            >
                              <CheckCircle2 className="w-4 h-4 mr-2" /> Mark Used
                            </DropdownMenuItem>
                          )}
                          {booking.status === "used" && (
                            <DropdownMenuItem 
                              className="font-body text-sm cursor-pointer hover:bg-background-elevated text-warning"
                              onClick={() => handleStatusUpdate(booking.id, "confirmed")}
                            >
                              <MoreHorizontal className="w-4 h-4 mr-2" /> Revert to Confirmed
                            </DropdownMenuItem>
                          )}
                          {["pending", "confirmed"].includes(booking.status) && (
                            <DropdownMenuItem 
                              className="text-destructive font-body text-sm cursor-pointer hover:bg-destructive/10 group"
                              onClick={() => handleStatusUpdate(booking.id, "cancelled")}
                            >
                              <XCircle className="w-4 h-4 mr-2" /> Cancel
                            </DropdownMenuItem>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={8} className="h-24 text-center font-body text-muted-foreground">
                    No bookings found matching your filters.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
        <div className="p-4 bg-background-elevated border-t border-border/10 text-xs text-muted-foreground font-body text-right">
          Showing {bookings.length} of {totalInDb} bookings
        </div>
      </div>
    </div>
  );
}
