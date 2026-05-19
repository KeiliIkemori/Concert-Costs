"use client";

import { useMemo } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { Concert } from "@/lib/types";
import {
  COST_CATEGORIES,
  costPerHour,
  formatCurrency,
  funPointsPer100,
  totalCost,
} from "@/lib/concert-math";
import { EmptyState } from "./EmptyState";

const CHART_COLORS = [
  "#6366f1",
  "#8b5cf6",
  "#a855f7",
  "#d946ef",
  "#ec4899",
  "#f43f5e",
  "#f97316",
  "#eab308",
];

function truncateLabel(name: string, max = 18): string {
  return name.length > max ? `${name.slice(0, max)}…` : name;
}

export function DashboardView({ concerts }: { concerts: Concert[] }) {
  const stats = useMemo(() => {
    if (concerts.length === 0) return null;

    const enriched = concerts.map((c) => ({
      ...c,
      total: totalCost(c),
      cph: costPerHour(c),
      fun100: funPointsPer100(c),
    }));

    const totalSpent = enriched.reduce((s, c) => s + c.total, 0);
    const avgCost = totalSpent / enriched.length;
    const avgFun =
      enriched.reduce((s, c) => s + Number(c.fun_rating), 0) / enriched.length;
    const avgCph =
      enriched.reduce((s, c) => s + c.cph, 0) / enriched.length;

    const bestValue = [...enriched].sort((a, b) => b.fun100 - a.fun100)[0];
    const mostExpensive = [...enriched].sort((a, b) => b.total - a.total)[0];
    const highestFun = [...enriched].sort(
      (a, b) => Number(b.fun_rating) - Number(a.fun_rating)
    )[0];

    const categoryTotals = COST_CATEGORIES.map((cat) => ({
      name: cat.label,
      value: enriched.reduce((s, c) => s + Number(c[cat.key]), 0),
    })).filter((d) => d.value > 0);

    const byConcert = enriched.map((c) => ({
      name: truncateLabel(c.concert_name),
      fullName: c.concert_name,
      total: Math.round(c.total * 100) / 100,
      fun: Number(c.fun_rating),
      fun100: Math.round(c.fun100 * 100) / 100,
    }));

    return {
      count: enriched.length,
      totalSpent,
      avgCost,
      avgFun,
      avgCph,
      bestValue,
      mostExpensive,
      highestFun,
      categoryTotals,
      byConcert,
    };
  }, [concerts]);

  if (!stats) {
    return <EmptyState />;
  }

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total concerts" value={String(stats.count)} />
        <StatCard
          title="Total spent"
          value={formatCurrency(stats.totalSpent)}
        />
        <StatCard
          title="Avg cost / concert"
          value={formatCurrency(stats.avgCost)}
        />
        <StatCard
          title="Avg fun rating"
          value={`${stats.avgFun.toFixed(1)} / 10`}
        />
        <StatCard
          title="Avg cost / hour"
          value={formatCurrency(stats.avgCph)}
        />
        <StatCard
          title="Best value"
          value={stats.bestValue.concert_name}
          sub={`${stats.bestValue.fun100.toFixed(2)} Fun Points / $100`}
        />
        <StatCard
          title="Most expensive"
          value={stats.mostExpensive.concert_name}
          sub={formatCurrency(stats.mostExpensive.total)}
        />
        <StatCard
          title="Highest fun"
          value={stats.highestFun.concert_name}
          sub={`${stats.highestFun.fun_rating} / 10`}
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <ChartCard title="Spending by cost category">
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={stats.categoryTotals}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={90}
                label={({ name, percent }) =>
                  `${name} ${(percent * 100).toFixed(0)}%`
                }
              >
                {stats.categoryTotals.map((_, i) => (
                  <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(v: number) => formatCurrency(v)} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Total cost by concert">
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={stats.byConcert}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tickFormatter={(v) => `$${v}`} />
              <Tooltip
                formatter={(v: number) => formatCurrency(v)}
                labelFormatter={(_, payload) =>
                  payload?.[0]?.payload?.fullName ?? ""
                }
              />
              <Bar dataKey="total" fill="#6366f1" name="Total cost" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Fun rating by concert">
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={stats.byConcert}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis domain={[0, 10]} />
              <Tooltip
                labelFormatter={(_, payload) =>
                  payload?.[0]?.payload?.fullName ?? ""
                }
              />
              <Bar dataKey="fun" fill="#ec4899" name="Fun rating" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Fun Points per $100 by concert">
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={stats.byConcert}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis />
              <Tooltip
                formatter={(v: number) => v.toFixed(2)}
                labelFormatter={(_, payload) =>
                  payload?.[0]?.payload?.fullName ?? ""
                }
              />
              <Bar dataKey="fun100" fill="#10b981" name="Fun Points / $100" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </div>
  );
}

function StatCard({
  title,
  value,
  sub,
}: {
  title: string;
  value: string;
  sub?: string;
}) {
  return (
    <div className="stat bg-base-100 shadow-md rounded-box border border-base-300">
      <div className="stat-title text-xs">{title}</div>
      <div className="stat-value text-lg leading-tight">{value}</div>
      {sub && <div className="stat-desc">{sub}</div>}
    </div>
  );
}

function ChartCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="card bg-base-100 shadow-md border border-base-300">
      <div className="card-body">
        <h3 className="card-title text-base mb-2">{title}</h3>
        {children}
      </div>
    </div>
  );
}

