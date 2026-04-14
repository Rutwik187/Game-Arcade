"use client";

import { format, parseISO } from "date-fns";
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";

interface RevenueDataPoint {
  date: string;
  revenue: number;
}

export default function RevenueChart({ data }: { data?: RevenueDataPoint[] }) {
  const chartData = (data || []).map((d) => ({
    name: (() => {
      try { return format(parseISO(d.date), "EEE"); } catch { return d.date; }
    })(),
    total: d.revenue || 0,
  }));

  if (chartData.length === 0) {
    return (
      <div className="h-[350px] w-full flex items-center justify-center text-muted-foreground font-body text-sm">
        No revenue data for this week yet.
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={350}>
      <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
             <stop offset="5%" stopColor="hsl(var(--secondary))" stopOpacity={0.3} />
             <stop offset="95%" stopColor="hsl(var(--secondary))" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border) / 0.1)" />
        <XAxis
          dataKey="name"
          stroke="hsl(var(--muted-foreground))"
          fontSize={12}
          tickLine={false}
          axisLine={false}
          fontFamily="var(--font-body)"
        />
        <YAxis
          stroke="hsl(var(--muted-foreground))"
          fontSize={12}
          tickLine={false}
          axisLine={false}
          tickFormatter={(value) => `₹${value}`}
          fontFamily="var(--font-mono)"
        />
        <Tooltip 
          contentStyle={{ backgroundColor: 'white', borderColor: 'hsl(var(--secondary) / 0.1)', borderRadius: '12px', color: 'hsl(var(--foreground))', fontFamily: 'var(--font-body)', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}
          itemStyle={{ color: 'hsl(var(--secondary))', fontWeight: 'bold' }}
          formatter={(value: any) => [`₹${Number(value).toLocaleString("en-IN")}`, "Revenue"]}
        />
        <Area
          type="monotone"
          dataKey="total"
          stroke="hsl(var(--secondary))"
          strokeWidth={4}
          fill="url(#colorTotal)"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
