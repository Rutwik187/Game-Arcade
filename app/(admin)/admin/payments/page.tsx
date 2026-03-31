"use client";

import * as React from "react";
import { Search, Loader2, CreditCard } from "lucide-react";
import { format } from "date-fns";

import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/axios";

const statusVariants: Record<string, string> = {
  paid: "bg-success/10 text-success border-success/20",
  pending: "bg-warning/10 text-warning border-warning/20",
  refunded: "bg-primary/10 text-primary border-primary/20",
  failed: "bg-destructive/10 text-destructive border-destructive/20",
};

export default function AdminPaymentsPage() {
  const [statusFilter, setStatusFilter] = React.useState("all");

  const { data: paymentsData, isLoading } = useQuery({
    queryKey: ["admin", "payments", statusFilter],
    queryFn: () =>
      api.get("/api/admin/payments", {
        params: { status: statusFilter === "all" ? undefined : statusFilter },
      }),
    staleTime: 30 * 1000,
  });

  const result = paymentsData as any;
  const paymentsList = result?.data || (Array.isArray(result) ? result : []);

  return (
    <div className="space-y-6 max-w-[1600px] w-full mx-auto">
      <div>
        <h1 className="font-display text-3xl font-black uppercase tracking-tight text-foreground">Payment Management</h1>
        <p className="font-body text-muted-foreground">View all payment transactions and their statuses.</p>
      </div>

      {/* Filters */}
      <div className="bg-background-secondary border border-border/10 p-4 rounded-xl flex flex-col md:flex-row gap-4 items-center">
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full md:w-[180px] h-10 bg-background-elevated border-border/20">
            <SelectValue placeholder="Filter Status" />
          </SelectTrigger>
          <SelectContent className="bg-background-secondary border-border/20 text-foreground">
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="paid">Paid</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="refunded">Refunded</SelectItem>
            <SelectItem value="failed">Failed</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <div className="border border-border/10 rounded-xl overflow-hidden bg-background-secondary flex-col flex min-h-[400px] relative">
        {isLoading && (
          <div className="absolute inset-0 bg-background/50 backdrop-blur-sm z-20 flex items-center justify-center">
            <Loader2 className="w-10 h-10 animate-spin text-primary" />
          </div>
        )}
        <div className="flex-1 overflow-auto">
          <Table>
            <TableHeader className="bg-background-elevated sticky top-0 z-10">
              <TableRow className="border-border/10 hover:bg-transparent">
                <TableHead className="font-body uppercase text-xs tracking-widest text-muted-foreground py-4">Booking</TableHead>
                <TableHead className="font-body uppercase text-xs tracking-widest text-muted-foreground py-4">Customer</TableHead>
                <TableHead className="font-body uppercase text-xs tracking-widest text-muted-foreground py-4">Razorpay ID</TableHead>
                <TableHead className="font-body uppercase text-xs tracking-widest text-muted-foreground py-4">Status</TableHead>
                <TableHead className="text-right font-body uppercase text-xs tracking-widest text-muted-foreground py-4">Amount</TableHead>
                <TableHead className="font-body uppercase text-xs tracking-widest text-muted-foreground py-4">Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paymentsList.length > 0 ? (
                paymentsList.map((p: any) => (
                  <TableRow key={p.id} className="border-border/10 hover:bg-background-elevated transition-colors">
                    <TableCell className="font-mono font-bold text-foreground py-3 text-sm">
                      {p.booking?.bookingCode || p.bookingId?.slice(0, 8)}
                    </TableCell>
                    <TableCell className="py-3">
                      <div className="font-body font-medium text-foreground">{p.booking?.customerName || "—"}</div>
                      <div className="text-xs text-muted-foreground">{p.booking?.customerEmail || ""}</div>
                    </TableCell>
                    <TableCell className="py-3 font-mono text-xs text-muted-foreground">
                      {p.razorpayPaymentId || (p.isMocked ? "MOCKED" : "—")}
                    </TableCell>
                    <TableCell className="py-3">
                      <Badge className={`text-xs uppercase ${statusVariants[p.status] || ""}`}>
                        {p.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right font-mono text-secondary font-bold py-3">₹{p.amount}</TableCell>
                    <TableCell className="py-3 text-sm text-muted-foreground font-mono">
                      {p.createdAt ? format(new Date(p.createdAt), "MMM dd, yyyy") : "—"}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="h-24 text-center font-body text-muted-foreground">
                    <div className="flex flex-col items-center gap-2">
                      <CreditCard className="w-8 h-8 text-muted-foreground/50" />
                      No payments found.
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
        <div className="p-4 bg-background-elevated border-t border-border/10 text-xs text-muted-foreground font-body text-right">
          Showing {paymentsList.length} payments
        </div>
      </div>
    </div>
  );
}
