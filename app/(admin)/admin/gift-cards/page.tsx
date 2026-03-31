"use client";

import * as React from "react";
import { Search, Loader2, Gift, AlertCircle } from "lucide-react";
import { format } from "date-fns";

import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useAdminGiftCards } from "@/lib/hooks/use-gift-cards";

const statusVariants: Record<string, string> = {
  active: "bg-success/10 text-success border-success/20",
  redeemed: "bg-primary/10 text-primary border-primary/20",
  expired: "bg-destructive/10 text-destructive border-destructive/20",
};

export default function AdminGiftCardsPage() {
  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("all");

  const { data: giftCardsData, isLoading } = useAdminGiftCards({
    search: search || undefined,
    status: statusFilter === "all" ? undefined : statusFilter,
  });

  const giftCards = ((giftCardsData as any)?.data) || (giftCardsData as any) || [];
  const gcList = Array.isArray(giftCards) ? giftCards : [];

  return (
    <div className="space-y-6 max-w-[1600px] w-full mx-auto">
      <div>
        <h1 className="font-display text-3xl font-black uppercase tracking-tight text-foreground">Gift Card Management</h1>
        <p className="font-body text-muted-foreground">Track all gift cards issued, redeemed and expired.</p>
      </div>

      {/* Filters */}
      <div className="bg-background-secondary border border-border/10 p-4 rounded-xl flex flex-col md:flex-row gap-4 items-center">
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search by code, email or name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 h-10 w-full bg-background-elevated border-border/20"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full md:w-[180px] h-10 bg-background-elevated border-border/20">
            <SelectValue placeholder="Filter Status" />
          </SelectTrigger>
          <SelectContent className="bg-background-secondary border-border/20 text-foreground">
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="redeemed">Redeemed</SelectItem>
            <SelectItem value="expired">Expired</SelectItem>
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
                <TableHead className="font-body uppercase text-xs tracking-widest text-muted-foreground py-4">Code</TableHead>
                <TableHead className="font-body uppercase text-xs tracking-widest text-muted-foreground py-4">Amount</TableHead>
                <TableHead className="font-body uppercase text-xs tracking-widest text-muted-foreground py-4">Purchaser</TableHead>
                <TableHead className="font-body uppercase text-xs tracking-widest text-muted-foreground py-4">Recipient</TableHead>
                <TableHead className="font-body uppercase text-xs tracking-widest text-muted-foreground py-4">Status</TableHead>
                <TableHead className="font-body uppercase text-xs tracking-widest text-muted-foreground py-4">Expires</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {gcList.length > 0 ? (
                gcList.map((gc: any) => (
                  <TableRow key={gc.id} className="border-border/10 hover:bg-background-elevated transition-colors">
                    <TableCell className="font-mono font-bold text-foreground py-3">{gc.code}</TableCell>
                    <TableCell className="py-3">
                      <div className="font-mono text-secondary font-bold">₹{gc.originalAmount}</div>
                      {gc.remainingAmount !== gc.originalAmount && (
                        <div className="text-xs text-muted-foreground font-mono">Remaining: ₹{gc.remainingAmount}</div>
                      )}
                    </TableCell>
                    <TableCell className="py-3">
                      <div className="font-body font-medium text-foreground">{gc.purchasedByName}</div>
                      <div className="text-xs text-muted-foreground">{gc.purchasedByEmail}</div>
                    </TableCell>
                    <TableCell className="py-3">
                      <div className="font-body font-medium text-foreground">{gc.recipientName}</div>
                      <div className="text-xs text-muted-foreground">{gc.recipientEmail}</div>
                    </TableCell>
                    <TableCell className="py-3">
                      <Badge className={`text-xs uppercase ${statusVariants[gc.status] || ""}`}>
                        {gc.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="py-3 text-sm text-muted-foreground font-mono">
                      {gc.expiresAt ? format(new Date(gc.expiresAt), "MMM dd, yyyy") : "—"}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="h-24 text-center font-body text-muted-foreground">
                    <div className="flex flex-col items-center gap-2">
                      <Gift className="w-8 h-8 text-muted-foreground/50" />
                      No gift cards found.
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
        <div className="p-4 bg-background-elevated border-t border-border/10 text-xs text-muted-foreground font-body text-right">
          Showing {gcList.length} gift cards
        </div>
      </div>
    </div>
  );
}
