"use client";

import * as React from "react";
import { Search, Loader2, Gift, CreditCard, History, ChevronDown, ChevronUp, FileText, ArrowUpRight, ArrowDownRight, TrendingUp, Wallet, Sparkles } from "lucide-react";
import { format } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";

import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAdminGiftCards, type GiftCard } from "@/lib/hooks/use-gift-cards";
import { cn } from "@/lib/utils";

const statusVariants: Record<string, string> = {
  active: "bg-success/10 text-success border-success/20",
  depleted: "bg-primary/10 text-primary border-primary/20",
  expired: "bg-destructive/10 text-destructive border-destructive/20",
  cancelled: "bg-muted text-muted-foreground border-border/20",
};

export default function AdminGiftCardsPage() {
  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("all");

  const { data: giftCardsRes, isLoading } = useAdminGiftCards({
    search: search || undefined,
    status: statusFilter === "all" ? undefined : statusFilter,
  });

  const gcList = giftCardsRes?.data || [];
  const totalInDb = giftCardsRes?.pagination?.total || 0;

  // KPIs
  const totalBalance = gcList.reduce((acc: number, gc: any) => acc + Number(gc.remainingAmount), 0);
  const totalIssued = gcList.reduce((acc: number, gc: any) => acc + Number(gc.originalAmount), 0);
  const totalRevenue = gcList.reduce((acc: number, gc: any) => acc + Number(gc.purchasePrice || gc.originalAmount), 0);
  const activeCount = gcList.filter((gc: any) => gc.status === 'active').length;

  return (
    <div className="space-y-8 max-w-[1600px] w-full mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex gap-4">
          <Button variant="outline" asChild className="border-border/20 h-11 px-6 rounded-xl gap-2 font-display uppercase tracking-widest text-xs">
            <Link href="/admin/gift-cards/settings">
              <Sparkles className="w-4 h-4 text-secondary" /> Bonus Settings
            </Link>
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <KPICard title="Outstanding Balance" value={`₹${totalBalance.toLocaleString("en-IN")}`} icon={Wallet} color="text-primary" />
        <KPICard title="Total Revenue (Cash)" value={`₹${totalRevenue.toLocaleString("en-IN")}`} icon={TrendingUp} color="text-success" />
        <KPICard title="Total Issued Value" value={`₹${totalIssued.toLocaleString("en-IN")}`} icon={Gift} color="text-secondary" />
        <KPICard title="Total Redemptions" value={`₹${(totalIssued - totalBalance).toLocaleString("en-IN")}`} icon={CreditCard} color="text-foreground" />
      </div>

      <div className="space-y-4">
        {/* Filters */}
        <div className="bg-background-secondary border border-border/10 p-4 rounded-2xl flex flex-col md:flex-row gap-4 items-center">
            <div className="relative w-full md:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
                placeholder="Search code, email or name..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 h-11 w-full bg-background-elevated border-border/20 rounded-xl"
            />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full md:w-[180px] h-11 bg-background-elevated border-border/20 rounded-xl">
                <SelectValue placeholder="Filter Status" />
            </SelectTrigger>
            <SelectContent className="bg-background-secondary border-border/20 text-foreground">
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="depleted">Depleted</SelectItem>
                <SelectItem value="expired">Expired</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
            </SelectContent>
            </Select>
        </div>

        {/* Table */}
        <div className="border border-border/10 rounded-2xl overflow-hidden bg-background-secondary flex-col flex min-h-[500px] relative">
            {isLoading && (
            <div className="absolute inset-0 bg-background/50 backdrop-blur-sm z-20 flex items-center justify-center">
                <Loader2 className="w-10 h-10 animate-spin text-primary" />
            </div>
            )}
            <div className="flex-1 overflow-auto">
            <Table>
                <TableHeader className="bg-background-elevated sticky top-0 z-10">
                <TableRow className="border-border/10 hover:bg-transparent">
                    <TableHead className="w-[50px]"></TableHead>
                    <TableHead className="font-body uppercase text-xs tracking-widest text-muted-foreground py-4">Card Code</TableHead>
                    <TableHead className="font-body uppercase text-xs tracking-widest text-muted-foreground py-4 text-right">Balance</TableHead>
                    <TableHead className="font-body uppercase text-xs tracking-widest text-muted-foreground py-4">Recipient</TableHead>
                    <TableHead className="font-body uppercase text-xs tracking-widest text-muted-foreground py-4">Status</TableHead>
                    <TableHead className="font-body uppercase text-xs tracking-widest text-muted-foreground py-4">Expiry</TableHead>
                </TableRow>
                </TableHeader>
                <TableBody>
                {gcList.length > 0 ? (
                    gcList.map((gc: any) => (
                    <GiftCardRow key={gc.id} gc={gc} />
                    ))
                ) : (
                    <TableRow>
                    <TableCell colSpan={6} className="h-40 text-center font-body text-muted-foreground">
                        <div className="flex flex-col items-center gap-2">
                        <Gift className="w-10 h-10 text-muted-foreground/30" />
                        No gift cards found matching your criteria.
                        </div>
                    </TableCell>
                    </TableRow>
                )}
                </TableBody>
            </Table>
            </div>
            <div className="p-4 bg-background-elevated border-t border-border/10 text-[10px] uppercase tracking-widest text-muted-foreground font-bold text-right">
            Total Records: {totalInDb}
            </div>
        </div>
      </div>
    </div>
  );
}

function GiftCardRow({ gc }: { gc: any }) {
    const [isExpanded, setIsExpanded] = React.useState(false);

    return (
        <>
            <TableRow 
                className={cn(
                    "border-border/10 hover:bg-background-elevated/50 transition-colors cursor-pointer group",
                    isExpanded && "bg-background-elevated"
                )}
                onClick={() => setIsExpanded(!isExpanded)}
            >
                <TableCell>
                    {isExpanded ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />}
                </TableCell>
                <TableCell className="font-mono font-bold text-foreground py-4">
                    <div className="flex flex-col">
                        <span>{gc.code}</span>
                        <span className="text-[9px] uppercase tracking-wider text-muted-foreground mt-0.5">ID: {gc.id.split('-')[0]}...</span>
                    </div>
                </TableCell>
                <TableCell className="text-right py-4">
                    <div className="font-stat text-lg font-black text-secondary">₹{Number(gc.remainingAmount).toLocaleString("en-IN")}</div>
                    <div className="text-[10px] text-muted-foreground uppercase font-bold">
                        {Number(gc.purchasePrice) > 0 ? (
                            <>Paid ₹{Number(gc.purchasePrice).toLocaleString("en-IN")} / Total ₹{Number(gc.originalAmount).toLocaleString("en-IN")}</>
                        ) : (
                            <>Of ₹{Number(gc.originalAmount).toLocaleString("en-IN")}</>
                        )}
                    </div>
                </TableCell>
                <TableCell className="py-4">
                    <div className="font-body font-bold text-foreground">{gc.recipientName}</div>
                    <div className="text-xs text-muted-foreground font-mono">{gc.recipientEmail}</div>
                </TableCell>
                <TableCell className="py-4">
                    <Badge className={cn("text-[10px] uppercase tracking-widest px-2", statusVariants[gc.status])}>
                        {gc.status}
                    </Badge>
                </TableCell>
                <TableCell className="py-4 text-xs font-mono text-muted-foreground">
                    {gc.expiresAt ? format(new Date(gc.expiresAt), "MMM dd, yyyy") : "—"}
                </TableCell>
            </TableRow>
            <AnimatePresence>
                {isExpanded && (
                    <TableRow className="bg-background-secondary border-none">
                        <TableCell colSpan={6} className="p-0">
                            <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: "auto", opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                className="overflow-hidden"
                            >
                                <div className="p-8 border-x border-border/10 space-y-6">
                                    <div className="flex justify-between items-center bg-background-elevated/40 p-4 rounded-xl border border-border/5">
                                        <div className="flex gap-8">
                                            <div>
                                                <p className="text-[10px] uppercase font-bold text-muted-foreground mb-1">Purchased By</p>
                                                <p className="text-sm font-bold">{gc.purchasedByName}</p>
                                                <p className="text-xs text-muted-foreground">{gc.purchasedByEmail}</p>
                                            </div>
                                            <div className="border-l border-border/10 pl-8">
                                                <p className="text-[10px] uppercase font-bold text-muted-foreground mb-1">Payment Status</p>
                                                <Badge variant="outline" className="text-[10px]">{gc.paymentStatus}</Badge>
                                            </div>
                                            {gc.personalMessage && (
                                                <div className="border-l border-border/10 pl-8 max-w-sm">
                                                    <p className="text-[10px] uppercase font-bold text-muted-foreground mb-1">Personal Message</p>
                                                    <p className="text-xs italic text-muted-foreground">"{gc.personalMessage}"</p>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    <div className="space-y-4">
                                        <h4 className="font-display text-sm font-bold uppercase flex items-center gap-2">
                                            <History className="w-4 h-4 text-primary" />
                                            Transaction Log
                                        </h4>
                                        <div className="border border-border/10 rounded-xl overflow-hidden shadow-inner bg-background-secondary">
                                            <Table>
                                                <TableHeader className="bg-background-elevated/50">
                                                    <TableRow className="hover:bg-transparent border-border/5">
                                                        <TableHead className="text-[10px] uppercase font-bold py-2">Date</TableHead>
                                                        <TableHead className="text-[10px] uppercase font-bold py-2">Activity</TableHead>
                                                        <TableHead className="text-[10px] uppercase font-bold py-2">Before</TableHead>
                                                        <TableHead className="text-[10px] uppercase font-bold py-2">Deducted</TableHead>
                                                        <TableHead className="text-[10px] uppercase font-bold py-2">After</TableHead>
                                                    </TableRow>
                                                </TableHeader>
                                                <TableBody>
                                                    {gc.transactions && gc.transactions.length > 0 ? (
                                                        gc.transactions.map((tx: any) => (
                                                            <TableRow key={tx.id} className="hover:bg-background-elevated/20 border-border/5">
                                                                <TableCell className="text-xs font-mono text-muted-foreground py-2">
                                                                    {format(new Date(tx.createdAt), "MMM dd, HH:mm")}
                                                                </TableCell>
                                                                <TableCell className="text-xs font-bold py-2">
                                                                    {tx.description}
                                                                </TableCell>
                                                                <TableCell className="text-xs text-muted-foreground py-2 font-mono">₹{tx.balanceBefore}</TableCell>
                                                                <TableCell className="text-xs text-secondary font-bold py-2 font-mono">-₹{tx.amount}</TableCell>
                                                                <TableCell className="text-xs text-foreground font-bold py-2 font-mono">₹{tx.balanceAfter}</TableCell>
                                                            </TableRow>
                                                        ))
                                                    ) : (
                                                        <TableRow>
                                                            <TableCell colSpan={5} className="text-center py-4 text-xs text-muted-foreground italic">
                                                                No transactions recorded for this card.
                                                            </TableCell>
                                                        </TableRow>
                                                    )}
                                                </TableBody>
                                            </Table>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        </TableCell>
                    </TableRow>
                )}
            </AnimatePresence>
        </>
    );
}

function KPICard({ title, value, icon: Icon, color }: any) {
    return (
        <Card className="bg-background-secondary border-border/10 relative overflow-hidden group">
            <div className={cn("absolute top-0 right-0 w-24 h-24 opacity-5 translate-x-8 -translate-y-8 rounded-full", color.replace('text-', 'bg-'))} />
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="font-display text-xs uppercase tracking-[0.15em] text-muted-foreground font-bold">{title}</CardTitle>
                <Icon className={cn("h-4 w-4", color)} />
            </CardHeader>
            <CardContent>
                <div className="font-stat text-3xl text-foreground font-black group-hover:scale-105 transition-transform origin-left duration-300">{value}</div>
            </CardContent>
        </Card>
    );
}
