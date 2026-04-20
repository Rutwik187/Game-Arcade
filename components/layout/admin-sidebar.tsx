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
  { name: "Gift Cards", href: "/admin/gift-cards", icon: Ticket },
  { name: "Payments", href: "/admin/payments", icon: Banknote },
  { name: "Reports", href: "/admin/reports", icon: BarChart3 },
  { name: "Users", href: "/admin/users", icon: Users },
  { name: "Leads", href: "/admin/leads", icon: MessageSquare },
  { name: "Blog Posts", href: "/studio", icon: FileText },
  { name: "Settings", href: "/admin/settings", icon: Settings },
];

export function AdminSidebar({ className, onItemClick }: { className?: string; onItemClick?: () => void }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const user = session?.user;

  const handleLogout = async () => {
    try {
      await authClient.signOut();
      toast.success("Logged out successfully");
      router.push("/");
    } catch (error) {
      toast.error("Failed to log out");
    }
  };

  return (
    <div className={cn("w-full bg-background-secondary/80 backdrop-blur-xl border-r border-border/10 h-full flex flex-col transition-all duration-300", className)}>
      <div className="h-[72px] flex items-center px-6 border-b border-secondary/10">
        <Link href="/admin/dashboard" className="flex items-center gap-3 group">
          <div className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center text-white font-black shadow-lg shadow-secondary/20 group-hover:scale-110 transition-transform">
            O
          </div>
          <span className="font-display text-lg font-black text-foreground uppercase tracking-tighter">
            High <span className="text-secondary">Octane</span>
          </span>
        </Link>
      </div>
      
      <div className="flex-1 overflow-y-auto py-8 px-4 space-y-6">
        <div>
          <div className="text-[10px] font-display font-bold text-muted-foreground uppercase tracking-[0.2em] pl-4 mb-4 opacity-50">
            System Management
          </div>
          
          <nav className="space-y-1.5 relative">
            {NAV_ITEMS.map((item) => {
              const isActive = pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onItemClick}
                  className={cn(
                    "group relative flex items-center gap-3 px-4 py-2.5 rounded-xl font-body text-sm transition-all duration-200 outline-none overflow-hidden",
                    isActive
                      ? "text-secondary font-bold"
                      : "text-foreground-muted hover:text-foreground hover:bg-secondary/5"
                  )}
                >
                  {isActive && (
                    <motion.div
                      layoutId="active-pill"
                      className="absolute inset-0 bg-secondary/5 border-l-4 border-secondary shadow-[inset_4px_0_12px_rgba(18,135,209,0.05)]"
                      transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                    />
                  )}
                  
                  <item.icon className={cn(
                    "w-5 h-5 transition-transform duration-200 group-hover:scale-110 z-10",
                    isActive ? "text-secondary" : "text-foreground-muted group-hover:text-foreground"
                  )} />
                  <span className="relative z-10">{item.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      <div className="p-4 mt-auto">
        <div className="bg-background-elevated/40 backdrop-blur-sm rounded-2xl border border-border/5 p-4 space-y-4 shadow-xl">
          <div className="flex items-center gap-3">
            <div className="relative">
              <Avatar className="h-11 w-11 border-2 border-secondary/20 p-0.5 shadow-sm">
                <AvatarImage src={user?.image || ""} className="rounded-full" />
                <AvatarFallback className="bg-secondary/10 text-secondary text-sm font-bold">
                  {user?.name?.charAt(0).toUpperCase() || "A"}
                </AvatarFallback>
              </Avatar>
              <div className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-background-elevated rounded-full" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-body text-sm font-bold text-foreground truncate">{user?.name || "Administrator"}</p>
              <p className="font-body text-[10px] text-muted-foreground truncate uppercase tracking-widest">{user?.role || "Console Manager"}</p>
            </div>
          </div>
          
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={handleLogout}
            className="w-full justify-start gap-3 h-10 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-xl transition-all"
          >
            <LogOut className="w-4 h-4" />
            <span className="text-xs font-semibold uppercase tracking-wider">Sign Out</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
