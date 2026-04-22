"use client";

import * as React from "react";
import { 
  CreditCard, 
  History, 
  Loader2, 
  Gift, 
  ChevronRight, 
  Copy, 
  Check, 
  ArrowUpRight, 
  ArrowDownRight, 
  Clock,
  ShieldCheck,
  AlertTriangle,
  Zap,
  Activity
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { format } from "date-fns";
import { toast } from "sonner";
import Link from "next/link";

import { useUserGiftCards, type GiftCard } from "@/lib/hooks/use-gift-cards";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { GIFT_CARD_TERMS, GIFT_CARD_RESTRICTIONS } from "@/lib/constants/gift-cards";

export default function MyGiftCardsPage() {
  const { data: giftCards = [], isLoading } = useUserGiftCards();

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-12 space-y-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h1 className="font-display text-4xl font-black uppercase tracking-tight text-foreground">My Gift Cards</h1>
          <p className="font-body text-muted-foreground mt-2">Manage your balances and view your spending history.</p>
        </div>
        <div className="flex gap-4">
            <Button asChild variant="outline" className="border-primary/20 text-primary">
                <Link href="/gift-cards">PURCHASE NEW</Link>
            </Button>
            <Button asChild variant="cta">
                <Link href="/book">BOOK NOW</Link>
            </Button>
        </div>
      </div>

      {giftCards.length === 0 ? (
        <Card className="bg-background-secondary border-dashed border-2 border-border/20 p-16 text-center">
          <CardContent className="space-y-4">
             <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
                <Gift className="w-10 h-10 text-primary" />
             </div>
             <h3 className="font-display text-2xl font-bold uppercase">No Gift Cards Found</h3>
             <p className="text-muted-foreground max-w-md mx-auto">You don't have any active gift cards. Buy one for yourself or a friend to get started!</p>
             <Button asChild variant="glow" className="mt-4">
                <Link href="/gift-cards">EXPLORE GIFT CARDS</Link>
             </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-8">
          <div className="space-y-8">
            <h2 className="font-display text-xl font-bold uppercase flex items-center gap-3">
                <CreditCard className="w-5 h-5 text-primary" />
                Active Cards
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {giftCards.map((card: any, idx: number) => (
                <GiftCardVisual key={card.id} card={card} index={idx} />
              ))}
            </div>
          </div>

          <div className="space-y-8">
            <h2 className="font-display text-xl font-bold uppercase flex items-center gap-3">
                <History className="w-5 h-5 text-secondary" />
                Recent Activity
            </h2>
            <div className="bg-background-secondary border border-border/10 rounded-2xl p-6 space-y-6 max-h-[700px] overflow-y-auto custom-scrollbar">
                {giftCards.flatMap((c: any) => c.transactions || []).length > 0 ? (
                    giftCards.flatMap((c: any) => c.transactions || [])
                    .sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                    .map((tx: any, idx: number) => (
                        <TransactionItem key={tx.id} tx={tx} index={idx} />
                    ))
                ) : (
                    <div className="py-12 text-center text-muted-foreground font-body text-sm">
                        No transactions yet.
                    </div>
                )}
            </div>
          </div>
        </div>
      )}

      {/* Usage Restriction Disclaimer */}
      <div className="bg-secondary/5 border border-secondary/10 rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row gap-6 items-center">
          <div className="w-12 h-12 rounded-xl bg-secondary/10 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-6 h-6 text-secondary" />
          </div>
          <div className="space-y-1 text-center md:text-left flex-1">
              <h4 className="font-display text-sm uppercase font-black tracking-widest text-foreground">Usage Restrictions</h4>
              <p className="text-xs text-muted-foreground leading-relaxed font-body">
                  {GIFT_CARD_RESTRICTIONS.disclaimer} Redeemable for Bowling, VR Multiplayer, Happy Hippo Carnival, and FEC Arcade.
              </p>
          </div>
          <Button variant="outline" size="sm" asChild className="shrink-0 h-10 px-6 font-display text-[10px] tracking-widest uppercase">
            <Link href="/activities">Explore Eligible Activities</Link>
          </Button>
      </div>

      {/* Terms & Conditions Section */}
      <div className="bg-background-secondary border border-border/10 rounded-[2rem] p-8 md:p-12">
          <div className="flex items-center gap-5 mb-10">
              <div className="w-12 h-12 rounded-2xl bg-secondary/10 flex items-center justify-center">
                <ShieldCheck className="w-6 h-6 text-secondary" />
              </div>
              <div>
                <h2 className="font-display text-2xl font-black uppercase text-foreground">Digital Pass Policies</h2>
                <p className="text-xs text-muted-foreground mt-1 font-body">Official rules for gift card usage and redemption.</p>
              </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-12 gap-y-8">
              {GIFT_CARD_TERMS.map((term, i) => (
                  <div key={i} className="flex gap-4 items-start group">
                      <div className="w-7 h-7 rounded-lg bg-background-elevated border border-secondary/10 flex items-center justify-center text-[10px] font-black text-secondary group-hover:bg-secondary group-hover:text-white transition-all duration-300">
                          0{i + 1}
                      </div>
                      <p className="text-xs text-muted-foreground leading-relaxed font-body group-hover:text-foreground transition-all duration-300">
                          {term}
                      </p>
                  </div>
              ))}
          </div>
      </div>
    </div>
  );
}

function GiftCardVisual({ card, index }: { card: any, index: number }) {
    const [copied, setCopied] = React.useState(false);
    
    const handleCopy = () => {
        navigator.clipboard.writeText(card.code);
        setCopied(true);
        toast.success("Code copied to clipboard!");
        setTimeout(() => setCopied(false), 2000);
    };

    const isExpired = new Date(card.expiresAt) < new Date();
    const isDepleted = Number(card.remainingAmount) <= 0;

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className={cn(
                "group relative bg-background-elevated rounded-2xl p-6 overflow-hidden border transition-all duration-300",
                isExpired || isDepleted ? "grayscale opacity-60 border-border/10" : "hover:border-primary/50 border-border/10 shadow-lg hover:shadow-primary/5 shadow-black/20"
            )}
        >
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-3xl -mr-16 -mt-16 group-hover:bg-primary/10 transition-colors" />
            
            <div className="flex justify-between items-start mb-6">
                <Badge variant={card.status as any} className="uppercase text-[9px] tracking-widest">{card.status}</Badge>
                <div className="flex items-center gap-2">
                    <span className="font-mono text-xs text-muted-foreground">{card.code}</span>
                    <button 
                        onClick={handleCopy} 
                        className={cn(
                            "relative flex items-center justify-center w-8 h-8 rounded-full transition-all duration-300",
                            copied ? "bg-success/10 text-success" : "text-muted-foreground hover:bg-primary/10 hover:text-primary"
                        )}
                        aria-label="Copy gift card code"
                    >
                        <AnimatePresence mode="wait">
                            {copied ? (
                                <motion.div
                                    key="check"
                                    initial={{ scale: 0, rotate: -45 }}
                                    animate={{ scale: 1, rotate: 0 }}
                                    exit={{ scale: 0, rotate: 45 }}
                                    transition={{ duration: 0.2 }}
                                >
                                    <Check className="w-3.5 h-3.5" />
                                </motion.div>
                            ) : (
                                <motion.div
                                    key="copy"
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    exit={{ scale: 0 }}
                                    transition={{ duration: 0.2 }}
                                >
                                    <Copy className="w-3.5 h-3.5" />
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </button>
                </div>
            </div>

            <div className="space-y-1">
                <p className="font-display text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Balance Remaining</p>
                <div className="font-stat text-4xl font-black text-foreground">
                    ₹{Number(card.remainingAmount).toLocaleString("en-IN")}
                </div>
            </div>

            <div className="mt-6 p-4 bg-black/5 dark:bg-white/5 rounded-xl border border-border/10">
                <div className="flex flex-col gap-0.5">
                    <span className="font-display text-[12px] font-bold uppercase tracking-wider text-foreground">
                        {card.recipientName || card.purchasedByName || "Guest User"}
                    </span>
                    <span className="font-mono text-[10px] text-muted-foreground">
                        {card.recipientEmail || card.purchasedByEmail || "No Email"}
                    </span>
                    <span className="font-mono text-[10px] text-muted-foreground">
                        {card.recipientPhone || card.purchasedByPhone || "No Phone Number"}
                    </span>
                </div>
            </div>

            <div className="mt-8 pt-6 border-t border-border/5 flex justify-between items-end">
                <div className="space-y-1">
                    <p className="text-[10px] uppercase text-muted-foreground">Expires</p>
                    <p className="text-xs font-mono font-medium text-foreground">{format(new Date(card.expiresAt), "MMM dd, yyyy")}</p>
                </div>
                <div className="text-right space-y-1">
                    <p className="text-[10px] uppercase text-muted-foreground">Original Value</p>
                    <p className="text-xs font-mono font-medium text-foreground">₹{Number(card.originalAmount).toLocaleString("en-IN")}</p>
                </div>
            </div>
        </motion.div>
    );
}

function TransactionItem({ tx, index }: { tx: any, index: number }) {
    return (
        <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.05 }}
            className="flex gap-4 group"
        >
            <div className="flex flex-col items-center">
                <div className={cn(
                    "w-8 h-8 rounded-lg flex items-center justify-center border transition-colors",
                    tx.type === 'redemption' ? "bg-secondary/10 border-secondary/20 text-secondary" : "bg-success/10 border-success/20 text-success"
                )}>
                    {tx.type === 'redemption' ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
                </div>
                {/* Timeline line */}
                <div className="w-px h-full bg-border/10 my-2" />
            </div>
            <div className="flex-1 pb-6">
                <div className="flex justify-between items-start">
                    <div>
                        <p className="font-display text-sm font-bold uppercase text-foreground leading-none">{tx.description || "Balance Adjustment"}</p>
                        <p className="text-[10px] text-muted-foreground mt-1 flex items-center gap-1.5 uppercase tracking-widest">
                            <Clock className="w-2.5 h-2.5" />
                            {format(new Date(tx.createdAt), "MMM dd, h:mm a")}
                        </p>
                    </div>
                    <div className={cn(
                        "font-stat font-bold text-lg",
                        tx.type === 'redemption' ? "text-secondary" : "text-success"
                    )}>
                        {tx.type === 'redemption' ? '-' : '+'}₹{Number(tx.amount).toLocaleString("en-IN")}
                    </div>
                </div>
            </div>
        </motion.div>
    );
}
