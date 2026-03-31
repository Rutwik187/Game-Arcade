"use client";

import * as React from "react";
import Link from "next/link";
import { Menu, LogOut, User as UserIcon, CalendarDays, Shield } from "lucide-react";
import { motion, useScroll, useMotionValueEvent } from "framer-motion";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useSession } from "@/lib/auth-client";
import { useAuth } from "@/lib/hooks/use-auth";

const NAV_LINKS = [
  { name: "Home", href: "/" },
  { name: "Activities", href: "/activities" },
  { name: "Gift Cards", href: "/gift-cards" },
  { name: "Blog", href: "/blog" },
  { name: "Contact", href: "/contact" },
];

export function Navbar() {
  const [scrolled, setScrolled] = React.useState(false);
  const { scrollY } = useScroll();
  const pathname = usePathname();
  const { data: session, isPending } = useSession();
  const { logout } = useAuth();

  useMotionValueEvent(scrollY, "change", (latest) => {
    setScrolled(latest > 20);
  });

  const isAdmin = session?.user?.role === "admin" || session?.user?.role === "staff";
  const initials = session?.user?.name
    ? session.user.name.split(" ").map((n: string) => n[0]).join("").toUpperCase().slice(0, 2)
    : "?";

  return (
    <motion.header
      className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 bg-background/85 backdrop-blur-xl border-b border-border/8"
      initial={false}
      animate={{ height: scrolled ? 56 : 72 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
    >
      <Link href="/" className="flex items-center gap-2 group">
        <span className="font-display text-2xl font-black text-foreground uppercase tracking-tight">
          High Octane
        </span>
      </Link>

      {/* Desktop Nav */}
      <nav className="hidden md:flex items-center gap-8">
        {NAV_LINKS.map((link) => {
          const isActive = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "text-sm font-body font-semibold uppercase tracking-widest transition-colors py-2 border-b-2",
                isActive
                  ? "text-foreground border-primary"
                  : "text-muted-foreground border-transparent hover:text-foreground hover:border-border/10"
              )}
            >
              {link.name}
            </Link>
          );
        })}

        {/* Auth Section */}
        {!isPending && session?.user ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="w-9 h-9 rounded-full bg-primary/20 border border-primary/40 text-primary flex items-center justify-center font-display font-bold text-sm hover:bg-primary/30 transition-colors outline-none">
                {initials}
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56 bg-background-secondary border-border/20 text-foreground">
              <div className="px-3 py-2">
                <p className="font-body text-sm font-medium text-foreground truncate">{session.user.name}</p>
                <p className="font-body text-xs text-muted-foreground truncate">{session.user.email}</p>
              </div>
              <DropdownMenuSeparator className="bg-border/10" />
              <DropdownMenuItem asChild className="cursor-pointer">
                <Link href="/bookings" className="flex items-center gap-2 font-body">
                  <CalendarDays className="w-4 h-4" /> My Bookings
                </Link>
              </DropdownMenuItem>
              {isAdmin && (
                <DropdownMenuItem asChild className="cursor-pointer">
                  <Link href="/admin/dashboard" className="flex items-center gap-2 font-body">
                    <Shield className="w-4 h-4" /> Admin Panel
                  </Link>
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator className="bg-border/10" />
              <DropdownMenuItem onClick={logout} className="cursor-pointer text-destructive focus:text-destructive font-body">
                <LogOut className="w-4 h-4 mr-2" /> Logout
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : !isPending ? (
          <Button variant="outline" size="sm" asChild className="border-border/20">
            <Link href="/login">LOGIN</Link>
          </Button>
        ) : null}

        <Button variant="cta" size="default" asChild>
          <Link href="/book">BOOK NOW &rarr;</Link>
        </Button>
      </nav>

      {/* Mobile Nav */}
      <div className="md:hidden">
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon">
              <Menu className="w-6 h-6" />
              <span className="sr-only">Toggle Menu</span>
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="bg-background-secondary border-border text-foreground pt-12">
            <nav className="flex flex-col gap-6">
              {NAV_LINKS.map((link, i) => {
                const isActive = pathname === link.href;
                return (
                  <motion.div
                    key={link.href}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                  >
                    <Link
                      href={link.href}
                      className={cn(
                        "text-xl font-display font-black uppercase tracking-widest border-l-4 pl-4 block py-1",
                        isActive
                          ? "border-primary text-foreground"
                          : "border-transparent text-muted-foreground hover:text-foreground"
                      )}
                    >
                      {link.name}
                    </Link>
                  </motion.div>
                );
              })}

              {/* Mobile Auth Links */}
              {session?.user ? (
                <>
                  <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: NAV_LINKS.length * 0.1 }}>
                    <Link href="/bookings" className="text-xl font-display font-black uppercase tracking-widest border-l-4 border-transparent pl-4 block py-1 text-muted-foreground hover:text-foreground">
                      My Bookings
                    </Link>
                  </motion.div>
                  {isAdmin && (
                    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: (NAV_LINKS.length + 1) * 0.1 }}>
                      <Link href="/admin/dashboard" className="text-xl font-display font-black uppercase tracking-widest border-l-4 border-secondary pl-4 block py-1 text-secondary">
                        Admin Panel
                      </Link>
                    </motion.div>
                  )}
                  <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: (NAV_LINKS.length + 2) * 0.1 }}>
                    <button onClick={logout} className="text-xl font-display font-black uppercase tracking-widest border-l-4 border-destructive pl-4 block py-1 text-destructive text-left w-full">
                      Logout
                    </button>
                  </motion.div>
                </>
              ) : (
                <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: NAV_LINKS.length * 0.1 }}>
                  <Link href="/login" className="text-xl font-display font-black uppercase tracking-widest border-l-4 border-primary pl-4 block py-1 text-primary">
                    Login
                  </Link>
                </motion.div>
              )}

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: (NAV_LINKS.length + 3) * 0.1 }}
                className="mt-4"
              >
                <Button variant="cta" size="lg" className="w-full" asChild>
                  <Link href="/book">BOOK NOW &rarr;</Link>
                </Button>
              </motion.div>
            </nav>
          </SheetContent>
        </Sheet>
      </div>
    </motion.header>
  );
}
