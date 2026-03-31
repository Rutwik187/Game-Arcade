"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  CalendarDays,
  CreditCard,
  Settings,
  Grid,
  QrCode,
  Ticket,
  FileText,
  BarChart3,
  Banknote,
} from "lucide-react";

import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { name: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
  { name: "Entry Scanner", href: "/admin/scan", icon: QrCode },
  { name: "Bookings", href: "/admin/bookings", icon: CalendarDays },
  { name: "Pricing Setup", href: "/admin/pricing", icon: CreditCard },
  { name: "Slot Calendar", href: "/admin/slots", icon: Grid },
  { name: "Gift Cards", href: "/admin/gift-cards", icon: Ticket },
  { name: "Payments", href: "/admin/payments", icon: Banknote },
  { name: "Reports", href: "/admin/reports", icon: BarChart3 },
  { name: "Blog Posts", href: "/studio", icon: FileText },
  { name: "Settings", href: "/admin/settings", icon: Settings },
];

export function AdminSidebar({ className }: { className?: string }) {
  const pathname = usePathname();

  return (
    <div className={cn("w-[240px] bg-background-secondary border-r border-border/10 h-full flex flex-col", className)}>
      <div className="h-[72px] flex items-center px-6 border-b border-border/10">
        <Link href="/admin/dashboard" className="flex items-center gap-2 group">
          <span className="font-display text-xl font-black text-foreground uppercase tracking-tight">
            High Octane
          </span>
        </Link>
      </div>
      
      <div className="flex-1 overflow-y-auto py-6 px-4 space-y-2">
        <div className="text-xs font-display text-muted-foreground uppercase tracking-widest pl-2 mb-4">
          Management Console
        </div>
        
        <nav className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const isActive = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-4 py-2.5 rounded-md font-body text-sm transition-all outline-none",
                  isActive
                    ? "text-primary bg-primary/10 border-l-2 border-primary"
                    : "text-muted-foreground hover:text-foreground hover:bg-background-elevated border-l-2 border-transparent"
                )}
              >
                <item.icon className="w-5 h-5" />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="p-4 border-t border-border/10">
        <div className="flex items-center gap-3 px-2 py-2">
          <div className="w-8 h-8 rounded-full bg-primary/20 border border-primary text-primary flex items-center justify-center font-display font-bold">
            A
          </div>
          <div>
            <p className="font-body text-sm text-foreground">Admin User</p>
            <p className="font-body text-xs text-muted-foreground">Manager</p>
          </div>
        </div>
      </div>
    </div>
  );
}
