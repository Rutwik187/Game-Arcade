"use client";

import { useState, useEffect } from "react";
import { Menu, Search, Bell } from "lucide-react";
import { Sheet, SheetContent, SheetTrigger, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AdminSidebar } from "./admin-sidebar";

export function AdminTopbar() {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <header className="h-[72px] flex items-center justify-between px-6 bg-background-secondary border-b border-border/10 sticky top-0 z-40">
      <div className="flex items-center gap-4">
        {/* Mobile Sidebar Toggle */}
        <div className="lg:hidden">
          {mounted ? (
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="text-foreground -ml-2">
                  <Menu className="w-6 h-6" />
                  <span className="sr-only">Toggle Sidebar</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="p-0 w-[85vw] max-w-[300px] bg-background-secondary text-foreground border-r-0">
                <SheetHeader className="sr-only">
                  <SheetTitle>Navigation Menu</SheetTitle>
                  <SheetDescription>Access administrative pages and tools.</SheetDescription>
                </SheetHeader>
                <AdminSidebar onItemClick={() => setOpen(false)} />
              </SheetContent>
            </Sheet>
          ) : (
            <Button variant="ghost" size="icon" className="text-foreground -ml-2">
              <Menu className="w-6 h-6" />
              <span className="sr-only">Toggle Sidebar</span>
            </Button>
          )}
        </div>
        
        {/* Search */}
        <div className="hidden md:flex relative w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search bookings..." className="pl-10 h-10 bg-background-elevated" />
        </div>
      </div>

      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" className="relative text-muted-foreground hover:text-foreground">
          <Bell className="w-5 h-5" />
          <span className="absolute top-2 right-2 w-2 h-2 bg-primary rounded-full animate-pulse-glow" />
        </Button>
      </div>
    </header>
  );
}
