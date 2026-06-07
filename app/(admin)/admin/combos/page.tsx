"use client";

import * as React from "react";
import { Loader2, Pencil, Check, X } from "lucide-react";
import { toast } from "sonner";

import { useAdminCombos, useUpdateComboPrice, useUpdateComboStatus } from "@/lib/hooks/use-admin-combos";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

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

export default function AdminCombosPage() {
  const { data, isLoading, isError, error } = useAdminCombos();
  const updateComboStatus = useUpdateComboStatus();
  const rows = data ?? [];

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
      <div>
        <h1 className="font-display text-3xl font-black uppercase tracking-tight text-foreground">Combos</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          Bundled offers shown on the activities pages. Each row lists the exact packages included and catalog line
          prices versus the combo discounted price per person. Click the pencil icon to edit the discounted price — it
          updates in real time on the customer-facing pages.
        </p>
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
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-muted-foreground">
                  No combos in the database. Run <code className="rounded bg-muted px-1">pnpm db:seed</code> after migrations.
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
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
