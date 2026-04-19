"use client";

import * as React from "react";
import { format } from "date-fns";
import { 
  MoreHorizontal, 
  Mail, 
  Phone, 
  Calendar, 
  CheckCircle2, 
  Clock, 
  AlertCircle,
  Trash2
} from "lucide-react";
import { toast } from "sonner";

import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { updateLeadStatus, deleteLead } from "@/lib/actions/leads";

interface Lead {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  enquiryType: string;
  message: string;
  status: "pending" | "contacted" | "closed";
  createdAt: Date | string;
}

export function LeadsList({ initialLeads }: { initialLeads: Lead[] }) {
  const [isPending, setIsPending] = React.useTransition();
  const [leads, setLeads] = React.useState(initialLeads);

  const handleStatusChange = async (id: string, newStatus: string) => {
    setIsPending(async () => {
      const res = await updateLeadStatus(id, newStatus);
      if (res.success) {
        toast.success(`Status updated to ${newStatus}`);
        setLeads(prev => prev.map(l => l.id === id ? { ...l, status: newStatus as any } : l));
      } else {
        toast.error(res.error || "Failed to update status");
      }
    });
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this lead?")) return;
    
    setIsPending(async () => {
      const res = await deleteLead(id);
      if (res.success) {
        toast.success("Lead deleted");
        setLeads(prev => prev.filter(l => l.id !== id));
      } else {
        toast.error(res.error || "Failed to delete lead");
      }
    });
  };

  const statusStyles = {
    pending: { label: "Pending", icon: Clock, color: "bg-amber-500/10 text-amber-600 border-amber-500/20" },
    contacted: { label: "Contacted", icon: Calendar, color: "bg-blue-500/10 text-blue-600 border-blue-500/20" },
    closed: { label: "Closed", icon: CheckCircle2, color: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20" },
  };

  return (
    <div className="border border-border/10 rounded-xl overflow-hidden bg-background-secondary flex flex-col h-[calc(100vh-280px)] min-h-[400px] relative shadow-sm">
      <div className="flex-1 overflow-auto">
        <Table>
          <TableHeader className="bg-background-elevated sticky top-0 z-10">
            <TableRow className="border-border/10 hover:bg-transparent">
              <TableHead className="px-6 py-4 font-body uppercase text-xs tracking-widest text-muted-foreground">Lead Info</TableHead>
              <TableHead className="py-4 font-body uppercase text-xs tracking-widest text-muted-foreground">Enquiry Type</TableHead>
              <TableHead className="py-4 font-body uppercase text-xs tracking-widest text-muted-foreground">Message</TableHead>
              <TableHead className="py-4 font-body uppercase text-xs tracking-widest text-muted-foreground">Status</TableHead>
              <TableHead className="px-6 py-4 font-body uppercase text-xs tracking-widest text-muted-foreground text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {leads.length > 0 ? (
              leads.map((lead) => {
                const style = statusStyles[lead.status] || statusStyles.pending;
                return (
                  <TableRow key={lead.id} className="border-border/10 hover:bg-background-elevated transition-colors">
                    <TableCell className="px-6 py-3">
                      <div className="space-y-1">
                        <div className="font-body font-bold text-foreground">{lead.name}</div>
                        <div className="flex flex-col gap-0.5">
                          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                            <Mail className="w-3 h-3" /> {lead.email}
                          </div>
                          {lead.phone && (
                            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                              <Phone className="w-3 h-3" /> {lead.phone}
                            </div>
                          )}
                        </div>
                        <div className="text-[10px] text-muted-foreground/60 font-mono">
                          {format(new Date(lead.createdAt), "PPp")}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="py-3">
                      <Badge variant="outline" className="font-display text-[10px] tracking-wider uppercase bg-secondary/5 border-secondary/10 text-secondary px-2">
                        {lead.enquiryType}
                      </Badge>
                    </TableCell>
                    <TableCell className="py-3 max-w-xs">
                      <p className="text-sm text-foreground/80 line-clamp-2 font-body">
                        {lead.message}
                      </p>
                    </TableCell>
                    <TableCell className="py-3">
                      <Select
                        defaultValue={lead.status}
                        onValueChange={(val) => handleStatusChange(lead.id, val)}
                      >
                        <SelectTrigger className={cn("w-[130px] h-9 text-[10px] font-bold uppercase tracking-widest rounded-none border-2", style.color)}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-background-secondary border-border/20">
                          <SelectItem value="pending" className="text-amber-600 font-bold uppercase text-[10px] tracking-widest">Pending</SelectItem>
                          <SelectItem value="contacted" className="text-blue-600 font-bold uppercase text-[10px] tracking-widest">Contacted</SelectItem>
                          <SelectItem value="closed" className="text-emerald-600 font-bold uppercase text-[10px] tracking-widest">Closed</SelectItem>
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell className="px-6 py-3 text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="bg-background-secondary border-border/20 text-foreground">
                          <DropdownMenuLabel className="font-display text-[10px] uppercase tracking-widest text-muted-foreground">Lead Actions</DropdownMenuLabel>
                          <DropdownMenuSeparator className="bg-border/10" />
                          <DropdownMenuItem className="text-xs font-body cursor-pointer flex items-center gap-2" onClick={() => window.location.href = `mailto:${lead.email}`}>
                            <Mail className="w-3.5 h-3.5" /> Send Email
                          </DropdownMenuItem>
                          {lead.phone && (
                            <DropdownMenuItem className="text-xs font-body cursor-pointer flex items-center gap-2" onClick={() => window.location.href = `tel:${lead.phone}`}>
                              <Phone className="w-3.5 h-3.5" /> Call Customer
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuSeparator className="bg-border/10" />
                          <DropdownMenuItem className="text-xs font-body text-destructive cursor-pointer flex items-center gap-2" onClick={() => handleDelete(lead.id)}>
                            <Trash2 className="w-3.5 h-3.5" /> Delete Lead
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                );
              })
            ) : (
              <TableRow>
                <TableCell colSpan={5} className="h-48 text-center">
                  <div className="flex flex-col items-center justify-center space-y-3">
                    <AlertCircle className="w-10 h-10 text-muted-foreground/30" />
                    <p className="font-body text-muted-foreground text-sm">No enquiries found in the database.</p>
                  </div>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <div className="p-4 bg-background-elevated border-t border-border/10 text-xs text-muted-foreground font-body text-right">
        Showing {leads.length} leads
      </div>
    </div>
  );
}
