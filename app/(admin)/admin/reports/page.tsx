"use client";

import * as React from "react";
import { format, subDays, startOfMonth } from "date-fns";
import { CalendarIcon, Download, Loader2, BarChart3, TrendingUp, Users as UsersIcon } from "lucide-react";
import dynamic from "next/dynamic";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useReports } from "@/lib/hooks/use-reports";

const RevenueChart = dynamic(() => import("@/components/admin/revenue-chart"), {
  ssr: false,
  loading: () => <div className="h-[350px] w-full bg-background-elevated animate-pulse rounded-xl" />,
});

export default function ReportsPage() {
  const [reportType, setReportType] = React.useState<"daily" | "activity">("daily");
  const [dateFrom, setDateFrom] = React.useState<Date>(startOfMonth(new Date()));
  const [dateTo, setDateTo] = React.useState<Date>(new Date());

  const fromStr = format(dateFrom, "yyyy-MM-dd");
  const toStr = format(dateTo, "yyyy-MM-dd");

  const { data: reportData, isLoading } = useReports({
    type: reportType,
    from: fromStr,
    to: toStr,
  });

  const report = (reportData as any) || [];

  // Calculate summary KPIs
  const totalRevenue = report.reduce((sum: number, r: any) => sum + (r.revenue || 0), 0);
  const totalBookings = report.reduce((sum: number, r: any) => sum + (r.bookings || 0), 0);
  const totalPlayers = report.reduce((sum: number, r: any) => sum + (r.players || r.avgPlayers || 0), 0);

  // CSV Export
  const handleExport = () => {
    if (!report.length) return;
    const headers = Object.keys(report[0]).join(",");
    const rows = report.map((r: any) => Object.values(r).join(",")).join("\n");
    const csv = `${headers}\n${rows}`;
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `high-octane-report-${reportType}-${fromStr}-to-${toStr}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 max-w-[1600px] w-full mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="font-display text-3xl font-black uppercase tracking-tight text-foreground">Reports & Analytics</h1>
          <p className="font-body text-muted-foreground">Revenue analysis and performance breakdowns.</p>
        </div>
        <Button variant="outline" onClick={handleExport} disabled={!report.length} className="border-border/20">
          <Download className="w-4 h-4 mr-2" />
          Export CSV
        </Button>
      </div>

      {/* Filters */}
      <div className="bg-background-secondary border border-border/10 p-4 rounded-xl flex flex-col md:flex-row gap-4 items-center">
        <Select value={reportType} onValueChange={(v) => setReportType(v as "daily" | "activity")}>
          <SelectTrigger className="w-full md:w-[180px] h-10 bg-background-elevated border-border/20">
            <SelectValue placeholder="Report Type" />
          </SelectTrigger>
          <SelectContent className="bg-background-secondary border-border/20 text-foreground">
            <SelectItem value="daily">Daily Sales</SelectItem>
            <SelectItem value="activity">Activity-wise</SelectItem>
          </SelectContent>
        </Select>

        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" className="h-10 bg-background-elevated border-border/20 w-full md:w-auto">
              <CalendarIcon className="mr-2 h-4 w-4 text-primary" />
              {format(dateFrom, "MMM dd")} — {format(dateTo, "MMM dd, yyyy")}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0 bg-background-secondary border-border/20" align="start">
            <Calendar
              mode="range"
              selected={{ from: dateFrom, to: dateTo }}
              onSelect={(range: any) => {
                if (range?.from) setDateFrom(range.from);
                if (range?.to) setDateTo(range.to);
              }}
              numberOfMonths={2}
            />
          </PopoverContent>
        </Popover>
      </div>

      {/* KPI Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-background-secondary border-border/10">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="font-display text-sm uppercase tracking-widest text-muted-foreground font-semibold">Total Revenue</CardTitle>
            <TrendingUp className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="font-stat text-3xl text-foreground font-bold">₹{totalRevenue.toLocaleString("en-IN")}</div>
          </CardContent>
        </Card>
        <Card className="bg-background-secondary border-border/10">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="font-display text-sm uppercase tracking-widest text-muted-foreground font-semibold">Bookings</CardTitle>
            <BarChart3 className="h-4 w-4 text-secondary" />
          </CardHeader>
          <CardContent>
            <div className="font-stat text-3xl text-foreground font-bold">{totalBookings}</div>
          </CardContent>
        </Card>
        <Card className="bg-background-secondary border-border/10">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="font-display text-sm uppercase tracking-widest text-muted-foreground font-semibold">{reportType === "daily" ? "Total Players" : "Avg Players/Booking"}</CardTitle>
            <UsersIcon className="h-4 w-4 text-foreground" />
          </CardHeader>
          <CardContent>
            <div className="font-stat text-3xl text-foreground font-bold">{Math.round(totalPlayers)}</div>
          </CardContent>
        </Card>
      </div>

      {/* Chart (for daily view) */}
      {reportType === "daily" && (
        <Card className="bg-background-secondary border-border/10">
          <CardHeader>
            <CardTitle className="font-display uppercase tracking-widest text-base">Revenue Trend</CardTitle>
          </CardHeader>
          <CardContent className="pl-2">
            <RevenueChart data={report} />
          </CardContent>
        </Card>
      )}

      {/* Data Table */}
      <div className="border border-border/10 rounded-xl overflow-hidden bg-background-secondary relative">
        {isLoading && (
          <div className="absolute inset-0 bg-background/50 backdrop-blur-sm z-10 flex items-center justify-center">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        )}
        <Table>
          <TableHeader className="bg-background-elevated">
            <TableRow className="border-border/10 hover:bg-transparent">
              {reportType === "daily" ? (
                <>
                  <TableHead className="font-body uppercase text-xs tracking-widest text-muted-foreground py-4">Date</TableHead>
                  <TableHead className="text-center font-body uppercase text-xs tracking-widest text-muted-foreground py-4">Bookings</TableHead>
                  <TableHead className="text-center font-body uppercase text-xs tracking-widest text-muted-foreground py-4">Players</TableHead>
                  <TableHead className="text-right font-body uppercase text-xs tracking-widest text-muted-foreground py-4">Revenue</TableHead>
                </>
              ) : (
                <>
                  <TableHead className="font-body uppercase text-xs tracking-widest text-muted-foreground py-4">Activity</TableHead>
                  <TableHead className="text-center font-body uppercase text-xs tracking-widest text-muted-foreground py-4">Bookings</TableHead>
                  <TableHead className="text-center font-body uppercase text-xs tracking-widest text-muted-foreground py-4">Avg Players</TableHead>
                  <TableHead className="text-right font-body uppercase text-xs tracking-widest text-muted-foreground py-4">Revenue</TableHead>
                </>
              )}
            </TableRow>
          </TableHeader>
          <TableBody>
            {report.length > 0 ? (
              report.map((row: any, idx: number) => (
                <TableRow key={idx} className="border-border/10 hover:bg-background-elevated transition-colors">
                  <TableCell className="font-body font-medium text-foreground py-3">
                    {reportType === "daily" ? format(new Date(row.date), "MMM dd, yyyy") : row.activity}
                  </TableCell>
                  <TableCell className="text-center font-mono text-foreground py-3">{row.bookings}</TableCell>
                  <TableCell className="text-center font-mono text-foreground py-3">{Math.round(row.players || row.avgPlayers || 0)}</TableCell>
                  <TableCell className="text-right font-mono text-secondary font-bold py-3">₹{(row.revenue || 0).toLocaleString("en-IN")}</TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={4} className="h-24 text-center font-body text-muted-foreground">
                  {isLoading ? "Loading report data..." : "No data for the selected period."}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
