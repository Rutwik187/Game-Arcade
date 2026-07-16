"use client";

import * as React from "react";
import Link from "next/link";
import { Menu, LogOut, User as UserIcon, CalendarDays, Shield, Gift, ShoppingCart } from "lucide-react";
import { motion, useScroll, useMotionValueEvent } from "framer-motion";
import Image from "next/image";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useSession } from "@/lib/auth-client";
import { useAuth } from "@/lib/hooks/use-auth";
import { useCartStore } from "@/lib/store/useCartStore";

const NAV_LINKS = [
  { name: "Home", href: "/" },
  { name: "Activities", href: "/activities" },
  { name: "About", href: "/about" },
  { name: "Gift Cards", href: "/gift-cards" },
  { name: "Gallery", href: "/gallery" },
  { name: "Blog", href: "/blog" },
  { name: "Contact", href: "/contact" },
];

export function Navbar() {
  const [mounted, setMounted] = React.useState(false);
  const [scrolled, setScrolled] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);
  const { scrollY } = useScroll();
  const pathname = usePathname();
  const { data: session, isPending } = useSession();
  const { logout } = useAuth();
  const cartCount = useCartStore((state) => state.items.length + state.comboItems.length);

  useMotionValueEvent(scrollY, "change", (latest) => {
    setScrolled(latest > 20);
  });

  const isAdmin = session?.user?.role === "admin" || session?.user?.role === "staff";
  const initials = session?.user?.name
    ? session.user.name.split(" ").map((n: string) => n[0]).join("").toUpperCase().slice(0, 2)
    : "?";

  return (
    <motion.header
      className={cn(
        "fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 transition-all duration-300",
        scrolled
          ? "bg-background/90 backdrop-blur-xl border-b border-primary/20 shadow-lg shadow-black/20"
          : "bg-transparent border-b border-transparent"
      )}
      initial={false}
      animate={{ height: scrolled ? 70 : 88 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
    >
      {/* Logo */}
      <Link href="/" className="flex items-center gap-2 group flex-shrink-0">
        <Image 
          src="/logo.png" 
          alt="High Octane" 
          width={150} 
          height={40} 
          className="h-8 md:h-10 w-auto object-contain"
          priority
        />
      </Link>

      {/* Desktop Nav */}
      <nav className="hidden md:flex items-center gap-6">
        {NAV_LINKS.map((link) => {
          const isActive = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "font-body text-[13px] font-semibold transition-all py-1 relative",
                isActive
                  ? "text-primary"
                  : "text-foreground/60 hover:text-primary"
              )}
            >
              {link.name}
              {isActive && (
                <motion.div
                  layoutId="nav-indicator"
                  className="absolute -bottom-1 left-0 right-0 h-0.5 bg-primary rounded-full"
                />
              )}
            </Link>
          );
        })}

        {/* Auth Section */}
        {mounted && !isPending && session?.user ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="w-9 h-9 bg-secondary text-white flex items-center justify-center font-display text-sm font-bold hover:bg-secondary/90 transition-colors outline-none shadow-sm shadow-secondary/10">
                {initials}
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56 bg-background-elevated border-border/60 shadow-xl text-foreground">
              <div className="px-3 py-2">
                <p className="font-body text-sm font-semibold text-foreground truncate">{session.user.name}</p>
                <p className="font-body text-xs text-muted-foreground truncate">{session.user.email}</p>
              </div>
              <DropdownMenuSeparator className="bg-border/40" />
              <DropdownMenuItem asChild className="cursor-pointer">
                <Link href="/bookings" className="flex items-center gap-2 font-body">
                  <CalendarDays className="w-4 h-4" /> My Bookings
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild className="cursor-pointer">
                <Link href="/gift-cards/my-cards" className="flex items-center gap-2 font-body">
                  <Gift className="w-4 h-4" /> My Gift Cards
                </Link>
              </DropdownMenuItem>
              {isAdmin && (
                <DropdownMenuItem asChild className="cursor-pointer">
                  <Link href="/admin/dashboard" className="flex items-center gap-2 font-body">
                    <Shield className="w-4 h-4" /> Admin Panel
                  </Link>
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator className="bg-border/40" />
              <DropdownMenuItem onClick={logout} className="cursor-pointer text-destructive focus:text-destructive font-body">
                <LogOut className="w-4 h-4 mr-2" /> Logout
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : mounted && !isPending ? (
          <Button variant="outline" size="sm" asChild className="font-semibold text-xs uppercase tracking-wider">
            <Link href={`/login?redirect=${encodeURIComponent(pathname)}`}>Login</Link>
          </Button>
        ) : null}

        {/* Cart Icon */}
        <Link href="/checkout" className="relative group">
          <div className="w-9 h-9 flex items-center justify-center hover:bg-secondary/10 transition-colors">
            <ShoppingCart className="w-5 h-5 text-foreground/70 group-hover:text-secondary transition-colors" />
            {cartCount > 0 && (
              <motion.span
                key={cartCount}
                initial={{ scale: 0.5 }}
                animate={{ scale: 1 }}
                className="absolute -top-1 -right-1 w-4.5 h-4.5 min-w-[1.1rem] text-[9px] font-black bg-primary text-white rounded-full flex items-center justify-center leading-none px-0.5"
              >
                {cartCount > 9 ? "9+" : cartCount}
              </motion.span>
            )}
          </div>
        </Link>

        <Button asChild>
          <Link href="/activities">Book Now</Link>
        </Button>
      </nav>

      {/* Mobile Nav */}
      <div className="md:hidden flex items-center gap-1">
        {/* Mobile Cart Icon */}
        <Link href="/checkout" className="relative group">
          <div className="w-9 h-9 flex items-center justify-center">
            <ShoppingCart className="w-5 h-5 text-foreground/70" />
            {cartCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-4 h-4 min-w-[1rem] text-[9px] font-black bg-primary text-white rounded-full flex items-center justify-center leading-none">
                {cartCount > 9 ? "9+" : cartCount}
              </span>
            )}
          </div>
        </Link>
        {mounted ? (
          <Sheet>
            <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="text-foreground relative">
                <Menu className="w-6 h-6" />
                <span className="sr-only">Toggle Menu</span>
              </Button>
            </SheetTrigger>
          <SheetContent side="right" className="bg-background-secondary border-border/20 pt-12">
            <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
            <nav className="flex flex-col gap-5">
              {NAV_LINKS.map((link, i) => {
                const isActive = pathname === link.href;
                return (
                  <motion.div
                    key={link.href}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.08 }}
                  >
                    <Link
                      href={link.href}
                      className={cn(
                        "text-2xl font-display tracking-wider border-l-4 pl-4 block py-1",
                        isActive
                          ? "border-secondary text-secondary"
                          : "border-transparent text-foreground hover:text-secondary hover:border-secondary/40"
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
                  <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: NAV_LINKS.length * 0.08 }}>
                    <Link href="/bookings" className="text-2xl font-display tracking-wider border-l-4 border-transparent pl-4 block py-1 text-foreground hover:text-primary">
                      My Bookings
                    </Link>
                  </motion.div>
                  <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: (NAV_LINKS.length + 0.5) * 0.08 }}>
                    <Link href="/gift-cards/my-cards" className="text-2xl font-display tracking-wider border-l-4 border-transparent pl-4 block py-1 text-foreground hover:text-primary">
                      My Gift Cards
                    </Link>
                  </motion.div>
                  {isAdmin && (
                    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: (NAV_LINKS.length + 1) * 0.08 }}>
                      <Link href="/admin/dashboard" className="text-2xl font-display tracking-wider border-l-4 border-secondary pl-4 block py-1 text-secondary">
                        Admin Panel
                      </Link>
                    </motion.div>
                  )}
                  <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: (NAV_LINKS.length + 2) * 0.08 }}>
                    <button onClick={logout} className="text-2xl font-display tracking-wider border-l-4 border-destructive pl-4 block py-1 text-destructive text-left w-full">
                      Logout
                    </button>
                  </motion.div>
                </>
              ) : (
                <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: NAV_LINKS.length * 0.08 }}>
                  <Link href={`/login?redirect=${encodeURIComponent(pathname)}`} className="text-2xl font-display tracking-wider border-l-4 border-secondary pl-4 block py-1 text-secondary">
                    Login
                  </Link>
                </motion.div>
              )}

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: (NAV_LINKS.length + 3) * 0.08 }}
                className="mt-4"
              >
                <Button className="w-full h-14 text-sm tracking-widest" asChild>
                  <Link href="/activities">Book Now</Link>
                </Button>
              </motion.div>
            </nav>
          </SheetContent>
        </Sheet>
        ) : (
          <Button variant="ghost" size="icon" className="text-foreground">
            <Menu className="w-6 h-6" />
            <span className="sr-only">Toggle Menu</span>
          </Button>
        )}
      </div>
    </motion.header>
  );
}
