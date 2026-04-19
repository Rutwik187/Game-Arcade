import * as React from "react";
import { MessageSquare, Download, Filter } from "lucide-react";
import { db } from "@/lib/db";
import { leads } from "@/lib/db/app-schema";
import { desc } from "drizzle-orm";
import { LeadsList } from "@/components/admin/leads-list";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export default async function LeadsPage() {
  const allLeads = await db.select().from(leads).orderBy(desc(leads.createdAt));

  return (
    <div className="space-y-6 max-w-[1600px] w-full mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="font-display text-3xl font-black uppercase tracking-tight text-foreground">Lead Management</h1>
          <p className="font-body text-muted-foreground">Track and manage customer enquiries from your website.</p>
        </div>
        
        <div className="flex gap-3">
          <Button variant="outline" className="h-10 px-4 font-display text-[10px] uppercase tracking-widest font-black border-secondary/10 hover:bg-secondary/5 group">
            <Filter className="w-4 h-4 mr-2 group-hover:rotate-180 transition-transform" /> Filter
          </Button>
          <Button className="h-10 px-4 font-display text-[10px] uppercase tracking-widest font-black group">
            <Download className="w-4 h-4 mr-2 group-hover:translate-y-0.5 transition-transform" /> Export
          </Button>
        </div>
      </div>

      <div className="space-y-6">
        <div className="flex items-center justify-between px-2">
          <div className="font-display uppercase tracking-[0.2em] text-[10px] font-black text-muted-foreground flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-secondary animate-pulse" />
            Active Enquiries ({allLeads.length})
          </div>
        </div>

        <LeadsList initialLeads={allLeads as any} />
      </div>


    </div>
  );
}

const Clock = (props: any) => <svg {...props} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>;
const CheckCircle2 = (props: any) => <svg {...props} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>;
