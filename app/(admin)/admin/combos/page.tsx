"use client";

import { Loader2 } from "lucide-react";

import { useAdminCombos } from "@/lib/hooks/use-admin-combos";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

export default function AdminCombosPage() {
  const { data, isLoading, isError, error } = useAdminCombos();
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
          prices versus the combo discounted price per person.
        </p>
      </div>

      <div className="overflow-x-auto rounded-lg border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="font-bold">Name</TableHead>
              <TableHead className="font-bold">Included activities</TableHead>
              <TableHead className="text-right font-bold">Catalog / combo</TableHead>
              <TableHead className="font-bold">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 && (
              <TableRow>
                <TableCell colSpan={4} className="text-center text-muted-foreground">
                  No combos in the database. Run <code className="rounded bg-muted px-1">pnpm db:seed</code> after migrations.
                </TableCell>
              </TableRow>
            )}
            {rows.map((row) => (
              <TableRow key={row.id}>
                <TableCell className="max-w-[200px] align-top font-medium">{row.name}</TableCell>
                <TableCell className="align-top text-sm text-muted-foreground">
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
                  <div className="font-stat text-lg font-bold text-secondary">₹{row.discountedPrice}</div>
                  <div className="text-[10px] uppercase tracking-wider text-muted-foreground">per person</div>
                </TableCell>
                <TableCell className="align-top">
                  <div className="flex flex-col gap-1">
                    <Badge variant={row.isActive ? "default" : "secondary"}>{row.isActive ? "Active" : "Inactive"}</Badge>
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
