"use client";

import { useState, useEffect } from "react";
import { Menu } from "lucide-react";
import { Sheet, SheetContent, SheetTrigger, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { AdminSidebar } from "./admin-sidebar";

export function AdminMobileNav() {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button 
          variant="secondary" 
          size="icon" 
          className="w-12 h-12 rounded-2xl shadow-2xl border border-primary/20 bg-background/80 backdrop-blur-xl group hover:scale-110 transition-all active:scale-95"
        >
          <Menu className="w-6 h-6 text-primary group-hover:rotate-90 transition-transform" />
          <span className="sr-only">Toggle Menu</span>
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="p-0 w-[85vw] max-w-[300px] bg-background text-foreground border-r border-border/10">
        <SheetHeader className="sr-only">
          <SheetTitle>Navigation Menu</SheetTitle>
          <SheetDescription>Access administrative pages and tools.</SheetDescription>
        </SheetHeader>
        <AdminSidebar onItemClick={() => setOpen(false)} />
      </SheetContent>
    </Sheet>
  );
}
