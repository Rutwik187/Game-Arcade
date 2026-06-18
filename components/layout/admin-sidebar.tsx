"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  CalendarDays,
  CreditCard,
  Settings,
  QrCode,
  Ticket,
  FileText,
  BarChart3,
  Banknote,
  Users,
  LogOut,
  MessageSquare,
  Boxes,
  Flame,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { authClient } from "@/lib/auth-client";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

const NAV_ITEMS = [
  { name: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
  { name: "Entry Scanner", href: "/admin/scan", icon: QrCode },
  { name: "Bookings", href: "/admin/bookings", icon: CalendarDays },
  { name: "Pricing Setup", href: "/admin/pricing", icon: CreditCard },
  { name: "Combos", href: "/admin/combos", icon: Boxes },
  { name: "Offer of the Day", href: "/admin/daily-offers", icon: Flame },
  { name: "Gift Cards", href: "/admin/gift-cards", icon: Ticket },
  { name: "Payments", href: "/admin/payments", icon: Banknote },
  { name: "Reports", href: "/admin/reports", icon: BarChart3 },
  { name: "Users", href: "/admin/users", icon: Users },
  { name: "Leads", href: "/admin/leads", icon: MessageSquare },
  { name: "Blog Posts", href: "/studio", icon: FileText },
];

export function AdminSidebar({ className, onItemClick }: { className?: string; onItemClick?: () => void }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const user = session?.user;

  const handleLogout = async () => {
    await authClient.signOut({
      fetchOptions: {
        onSuccess: () => {
          toast.success("Logged out successfully");
          window.location.href = "/";
        },
        onError: (ctx) => {
          toast.error(ctx.error.message || "Failed to log out");
        }
      }
    });
  };

  return (
    <div className={cn("w-full bg-background relative border-r border-border/10 h-full flex flex-col transition-all duration-300", className)}>
      <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent pointer-events-none" />

      <div className="h-[72px] flex items-center px-4 border-b border-border/5 relative z-10">
        <Link href="/admin/dashboard" className="flex items-center gap-3 group">
          <div className="w-8 h-8 bg-primary flex items-center justify-center text-primary-foreground font-black shadow-lg shadow-primary/20 group-hover:scale-110 transition-transform duration-300">
            H
          </div>
          <span className="font-display text-lg font-black text-foreground uppercase tracking-tightest">
            OCTANE <span className="text-primary tracking-tighter opacity-80 italic">PRO</span>
          </span>
        </Link>
      </div>

      <div className="flex-1 overflow-y-auto px-2 py-4 relative z-10 custom-scrollbar">
        <nav className="space-y-0.5 relative">
          {NAV_ITEMS.map((item) => {
            const isActive = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onItemClick}
                className={cn(
                  "group relative flex items-center gap-3 px-4 py-3 font-body text-sm transition-all duration-200 outline-none overflow-hidden",
                  isActive
                    ? "text-primary font-bold bg-primary/10"
                    : "text-foreground-muted hover:text-foreground hover:bg-white/5"
                )}
              >
                {isActive && (
                  <motion.div
                    layoutId="active-nav-indicator"
                    className="absolute left-0 top-0 bottom-0 w-1 bg-primary shadow-[0_0_12px_hsl(var(--primary))]"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                  />
                )}

                <item.icon className={cn(
                  "w-4 h-4 transition-transform duration-300 group-hover:scale-110 z-10",
                  isActive ? "text-primary" : "text-foreground-subtle group-hover:text-foreground"
                )} />
                <span className="relative z-10 uppercase tracking-widest text-[10px] font-black">{item.name}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="mt-auto relative z-10 border-t border-border/5 bg-white/5">
        <div className="flex items-center gap-3 p-4 relative z-10 overflow-hidden group">
          <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
          
          <div className="relative shrink-0 z-10">
            <Avatar className="h-9 w-9 border border-primary/20 p-0.5">
              <AvatarImage src={user?.image || ""} className="object-cover" />
              <AvatarFallback className="bg-primary/10 text-primary text-xs font-black">
                {user?.name?.charAt(0).toUpperCase() || "A"}
              </AvatarFallback>
            </Avatar>
            <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border border-background-elevated" />
          </div>
          
          <div className="flex-1 min-w-0 relative z-10">
            <p className="font-display text-[11px] font-black text-foreground truncate uppercase tracking-tighter leading-none mb-1">{user?.name || "Administrator"}</p>
            <p className="font-body text-[8px] text-primary/70 truncate uppercase tracking-widest font-black leading-none">{user?.role || "Console Manager"}</p>
          </div>

          <Button
            variant="ghost"
            size="icon"
            onClick={handleLogout}
            className="relative z-10 h-8 w-8 text-foreground-subtle hover:text-destructive hover:bg-destructive/10 transition-all duration-300 border border-transparent hover:border-destructive/20 active:scale-90 shrink-0"
            title="Terminate Session"
          >
            <LogOut className="w-3.5 h-3.5" />
          </Button>
        </div>
      </div>
    </div>
  );
}
