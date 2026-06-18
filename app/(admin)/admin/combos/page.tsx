"use client";

import * as React from "react";
import { Loader2, Pencil, Check, X, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

import {
  useAdminCombos,
  useUpdateComboPrice,
  useUpdateComboStatus,
  useCreateCombo,
  useUpdateCombo,
  useDeleteCombo,
  type AdminComboRow,
  type CreateComboInput,
  type UpdateComboInput,
} from "@/lib/hooks/use-admin-combos";
import { ComboFormDialog } from "@/components/combo/combo-form-dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

// ── Inline Editable Price ─────────────────────────────────────────────────────

function EditablePrice({ id, price }: { id: string; price: string }) {
  const [editing, setEditing] = React.useState(false);
  const [value, setValue] = React.useState(price);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const { mutate, isPending } = useUpdateComboPrice();

  const startEdit = () => {
    setValue(price);
    setEditing(true);
    setTimeout(() => inputRef.current?.focus(), 0);
  };

  const cancel = () => {
    setValue(price);
    setEditing(false);
  };

  const save = () => {
    const num = parseFloat(value);
    if (isNaN(num) || num < 0) {
      toast.error("Enter a valid price");
      return;
    }
    mutate(
      { id, discountedPrice: num },
      {
        onSuccess: () => {
          toast.success("Price updated");
          setEditing(false);
        },
        onError: (err) => {
          toast.error((err as Error).message ?? "Failed to update");
        },
      }
    );
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") save();
    if (e.key === "Escape") cancel();
  };

  if (editing) {
    return (
      <div className="flex items-center gap-1">
        <span className="font-mono text-sm text-muted-foreground">₹</span>
        <Input
          ref={inputRef}
          type="number"
          min={0}
          step={1}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          className="h-8 w-24 rounded-sm px-2 font-mono text-sm font-bold text-secondary"
          disabled={isPending}
        />
        <Button
          type="button"
          size="icon"
          variant="ghost"
          className="h-7 w-7 text-emerald-500 hover:bg-emerald-500/10"
          onClick={save}
          disabled={isPending}
          title="Save"
        >
          {isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
        </Button>
        <Button
          type="button"
          size="icon"
          variant="ghost"
          className="h-7 w-7 text-destructive hover:bg-destructive/10"
          onClick={cancel}
          disabled={isPending}
          title="Cancel"
        >
          <X className="h-3.5 w-3.5" />
        </Button>
      </div>
    );
  }

  return (
    <div className="group flex items-center gap-1.5">
      <span className="font-stat text-lg font-bold text-secondary">₹{price}</span>
      <Button
        type="button"
        size="icon"
        variant="ghost"
        className="h-6 w-6 opacity-0 transition-opacity group-hover:opacity-100"
        onClick={startEdit}
        title="Edit price"
      >
        <Pencil className="h-3.5 w-3.5" />
      </Button>
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────

export default function AdminCombosPage() {
  const { data, isLoading, isError, error } = useAdminCombos();
  const updateComboStatus = useUpdateComboStatus();
  const createCombo = useCreateCombo();
  const updateCombo = useUpdateCombo();
  const deleteCombo = useDeleteCombo();
  const rows = data ?? [];

  // Dialog state
  const [formOpen, setFormOpen] = React.useState(false);
  const [editingCombo, setEditingCombo] = React.useState<AdminComboRow | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<AdminComboRow | null>(null);

  const openCreate = () => {
    setEditingCombo(null);
    setFormOpen(true);
  };

  const openEdit = (combo: AdminComboRow) => {
    setEditingCombo(combo);
    setFormOpen(true);
  };

  const handleFormSubmit = (data: CreateComboInput | UpdateComboInput) => {
    if ("id" in data) {
      updateCombo.mutate(data as UpdateComboInput, {
        onSuccess: () => setFormOpen(false),
      });
    } else {
      createCombo.mutate(data as CreateComboInput, {
        onSuccess: () => setFormOpen(false),
      });
    }
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    deleteCombo.mutate(deleteTarget.id, {
      onSuccess: () => setDeleteTarget(null),
    });
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-6 text-sm text-destructive">
        {(error as Error).message}
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-black uppercase tracking-tight text-foreground">Combos</h1>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            Create and manage bundled offers. Combine different activities with their pricing packages into discounted
            combos. Changes are reflected on the customer-facing pages in real time.
          </p>
        </div>
        <Button onClick={openCreate} className="gap-2 shrink-0">
          <Plus className="h-4 w-4" />
          Create Combo
        </Button>
      </div>

      <div className="overflow-x-auto rounded-lg border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="font-bold">Name</TableHead>
              <TableHead className="font-bold">Included activities</TableHead>
              <TableHead className="text-right font-bold">Catalog price</TableHead>
              <TableHead className="font-bold">Discounted price</TableHead>
              <TableHead className="font-bold">Status</TableHead>
              <TableHead className="font-bold text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="text-center text-muted-foreground py-12">
                  <div className="space-y-2">
                    <p className="text-sm">No combos yet.</p>
                    <Button variant="outline" size="sm" onClick={openCreate} className="gap-1.5">
                      <Plus className="h-3.5 w-3.5" />
                      Create your first combo
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            )}
            {rows.map((row) => (
              <TableRow key={row.id}>
                <TableCell className="max-w-[200px] align-top font-medium whitespace-normal">{row.name}</TableCell>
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
                <TableCell className="align-top text-right">
                  <div className="font-mono text-xs text-muted-foreground line-through">₹{row.originalPrice}</div>
                  <div className="text-[10px] uppercase tracking-wider text-muted-foreground">per person</div>
                </TableCell>
                <TableCell className="align-top">
                  <div className="flex flex-col gap-0.5">
                    <EditablePrice id={row.id} price={row.discountedPrice} />
                    {row.discountPercent > 0 && (
                      <span className="text-[10px] font-medium text-emerald-500">{row.discountPercent}% off</span>
                    )}
                    <span className="text-[10px] text-muted-foreground">per person</span>
                  </div>
                </TableCell>
                <TableCell className="align-top">
                  <div className="flex flex-col gap-1.5">
                    <Badge variant={row.isActive ? "default" : "secondary"}>{row.isActive ? "Active" : "Inactive"}</Badge>
                    <Button
                      size="sm"
                      variant="ghost"
                      disabled={updateComboStatus.isPending}
                      onClick={() =>
                        updateComboStatus.mutate({
                          id: row.id,
                          isActive: !row.isActive,
                        })
                      }
                      className={cn(
                        "h-7 text-[10px] tracking-widest uppercase px-2 w-full border border-border/10 justify-center hover:bg-muted",
                        row.isActive
                          ? "text-destructive hover:text-destructive hover:bg-destructive/10"
                          : "text-emerald-500 hover:text-emerald-500 hover:bg-emerald-500/10"
                      )}
                    >
                      {updateComboStatus.isPending ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : row.isActive ? (
                        "Disable"
                      ) : (
                        "Enable"
                      )}
                    </Button>
                    {row.validUntil && (
                      <span className="text-[10px] text-muted-foreground">Until {row.validUntil.slice(0, 10)}</span>
                    )}
                    <span className="text-[10px] text-muted-foreground">Sort {row.sortOrder ?? 0}</span>
                  </div>
                </TableCell>
                <TableCell className="align-top text-right">
                  <div className="flex flex-col gap-1">
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-7 gap-1 text-xs"
                      onClick={() => openEdit(row)}
                    >
                      <Pencil className="h-3 w-3" />
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-7 gap-1 text-xs text-destructive hover:text-destructive hover:bg-destructive/10"
                      onClick={() => setDeleteTarget(row)}
                    >
                      <Trash2 className="h-3 w-3" />
                      Delete
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* ── Create / Edit Dialog ─────────────────────────────────────── */}
      <ComboFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        editingCombo={editingCombo}
        onSubmit={handleFormSubmit}
        isPending={createCombo.isPending || updateCombo.isPending}
      />

      {/* ── Delete Confirmation ──────────────────────────────────────── */}
      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete combo?</AlertDialogTitle>
            <AlertDialogDescription>
              This will disable <strong>{deleteTarget?.name}</strong> and hide it from customers.
              Existing bookings will not be affected.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteCombo.isPending}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={deleteCombo.isPending}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteCombo.isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : null}
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
