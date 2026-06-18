"use client";

import * as React from "react";
import { Loader2, Pencil, Plus, Trash2, CalendarDays } from "lucide-react";

import {
  useAdminDailyOffers, useUpdateDailyOfferStatus, useCreateDailyOffer,
  useUpdateDailyOffer, useDeleteDailyOffer,
  type AdminDailyOfferRow, type CreateDailyOfferInput, type UpdateDailyOfferInput,
} from "@/lib/hooks/use-daily-offers";
import { DailyOfferFormDialog } from "@/components/daily-offers/daily-offer-form-dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function AdminDailyOffersPage() {
  const { data, isLoading, isError, error } = useAdminDailyOffers();
  const statusMutation = useUpdateDailyOfferStatus();
  const createMutation = useCreateDailyOffer();
  const updateMutation = useUpdateDailyOffer();
  const deleteMutation = useDeleteDailyOffer();
  const rows = data ?? [];

  const [formOpen, setFormOpen] = React.useState(false);
  const [editingOffer, setEditingOffer] = React.useState<AdminDailyOfferRow | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<AdminDailyOfferRow | null>(null);

  const openCreate = () => { setEditingOffer(null); setFormOpen(true); };
  const openEdit = (offer: AdminDailyOfferRow) => { setEditingOffer(offer); setFormOpen(true); };

  const handleFormSubmit = (data: CreateDailyOfferInput | UpdateDailyOfferInput) => {
    if ("id" in data) {
      updateMutation.mutate(data as UpdateDailyOfferInput, { onSuccess: () => setFormOpen(false) });
    } else {
      createMutation.mutate(data as CreateDailyOfferInput, { onSuccess: () => setFormOpen(false) });
    }
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    deleteMutation.mutate(deleteTarget.id, { onSuccess: () => setDeleteTarget(null) });
  };

  if (isLoading) return <div className="flex min-h-[40vh] items-center justify-center"><Loader2 className="h-10 w-10 animate-spin text-muted-foreground" /></div>;
  if (isError) return <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-6 text-sm text-destructive">{(error as Error).message}</div>;

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-black uppercase tracking-tight text-foreground flex items-center gap-3">
            <CalendarDays className="h-8 w-8 text-primary" />
            Offer of the Day
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            Create special daily deals by combining activities. Active offers appear on the home page. Set a specific date or leave blank for an always-on deal.
          </p>
        </div>
        <Button onClick={openCreate} className="gap-2 shrink-0">
          <Plus className="h-4 w-4" /> Create Offer
        </Button>
      </div>

      <div className="overflow-x-auto rounded-lg border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="font-bold">Name</TableHead>
              <TableHead className="font-bold">Included activities</TableHead>
              <TableHead className="font-bold">Date</TableHead>
              <TableHead className="text-right font-bold">Catalog</TableHead>
              <TableHead className="font-bold">Offer Price</TableHead>
              <TableHead className="font-bold">Status</TableHead>
              <TableHead className="font-bold text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className="text-center text-muted-foreground py-12">
                  <div className="space-y-2">
                    <p className="text-sm">No offers yet.</p>
                    <Button variant="outline" size="sm" onClick={openCreate} className="gap-1.5">
                      <Plus className="h-3.5 w-3.5" /> Create your first offer
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            )}
            {rows.map((row) => (
              <TableRow key={row.id}>
                <TableCell className="max-w-[180px] align-top whitespace-normal">
                  <div className="font-medium">{row.name}</div>
                  {row.tagline && <div className="text-[10px] uppercase tracking-wider text-primary mt-0.5">{row.tagline}</div>}
                </TableCell>
                <TableCell className="align-top text-sm text-muted-foreground whitespace-normal">
                  <ul className="list-disc space-y-1 pl-4">
                    {row.lines.map((l) => (
                      <li key={`${row.id}-${l.activity.id}-${l.packageLabel}`}>
                        <span className="font-medium text-foreground">{l.activity.name}</span> — {l.packageLabel}{" "}
                        <span className="font-mono text-xs">(₹{l.catalogUnitPrice})</span>
                      </li>
                    ))}
                  </ul>
                </TableCell>
                <TableCell className="align-top">
                  {row.offerDate ? (
                    <Badge variant="outline" className="font-mono text-xs">{row.offerDate}</Badge>
                  ) : (
                    <span className="text-[10px] uppercase tracking-wider text-muted-foreground">Everyday</span>
                  )}
                </TableCell>
                <TableCell className="align-top text-right">
                  <div className="font-mono text-xs text-muted-foreground line-through">₹{row.originalPrice}</div>
                </TableCell>
                <TableCell className="align-top">
                  <div className="flex flex-col gap-0.5">
                    <span className="font-stat text-lg font-bold text-primary">₹{row.discountedPrice}</span>
                    {row.discountPercent > 0 && <span className="text-[10px] font-medium text-emerald-500">{row.discountPercent}% off</span>}
                    <span className="text-[10px] text-muted-foreground">per person</span>
                  </div>
                </TableCell>
                <TableCell className="align-top">
                  <div className="flex flex-col gap-1.5">
                    <Badge variant={row.isActive ? "default" : "secondary"}>{row.isActive ? "Active" : "Inactive"}</Badge>
                    <Button size="sm" variant="ghost" disabled={statusMutation.isPending}
                      onClick={() => statusMutation.mutate({ id: row.id, isActive: !row.isActive })}
                      className={cn("h-7 text-[10px] tracking-widest uppercase px-2 w-full border border-border/10 justify-center hover:bg-muted",
                        row.isActive ? "text-destructive hover:text-destructive hover:bg-destructive/10" : "text-emerald-500 hover:text-emerald-500 hover:bg-emerald-500/10"
                      )}>
                      {statusMutation.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : row.isActive ? "Disable" : "Enable"}
                    </Button>
                  </div>
                </TableCell>
                <TableCell className="align-top text-right">
                  <div className="flex flex-col gap-1">
                    <Button size="sm" variant="outline" className="h-7 gap-1 text-xs" onClick={() => openEdit(row)}>
                      <Pencil className="h-3 w-3" /> Edit
                    </Button>
                    <Button size="sm" variant="ghost" className="h-7 gap-1 text-xs text-destructive hover:text-destructive hover:bg-destructive/10" onClick={() => setDeleteTarget(row)}>
                      <Trash2 className="h-3 w-3" /> Delete
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <DailyOfferFormDialog open={formOpen} onOpenChange={setFormOpen} editingOffer={editingOffer} onSubmit={handleFormSubmit} isPending={createMutation.isPending || updateMutation.isPending} />

      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete offer?</AlertDialogTitle>
            <AlertDialogDescription>This will permanently remove <strong>{deleteTarget?.name}</strong>.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteMutation.isPending}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} disabled={deleteMutation.isPending} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              {deleteMutation.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
