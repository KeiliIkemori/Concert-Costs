"use client";

import dynamic from "next/dynamic";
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
import { useConcerts } from "@/hooks/useConcerts";
import { useUpcomingConcerts } from "@/hooks/useUpcomingConcerts";
import { DEFAULT_GENRE } from "@/lib/genres";
import type { MapPin } from "./ConcertMap";

const ConcertMap = dynamic(() => import("./ConcertMap"), {
  ssr: false,
  loading: () => (
    <div className="h-64 flex items-center justify-center bg-base-200 rounded-xl">
      <span className="loading loading-spinner loading-lg" />
    </div>
  ),
});

const GENRE_COLORS = [
  "#6366f1",
  "#8b5cf6",
  "#ec4899",
  "#f97316",
  "#22c55e",
  "#14b8a6",
  "#eab308",
  "#ef4444",
  "#3b82f6",
  "#a855f7",
  "#64748b",
  "#f43f5e",
  "#84cc16",
  "#06b6d4",
  "#78716c",
];

export function ConcertStatsPage() {
  const { concerts, loading: loadingConcerts, error: errConcerts } = useConcerts();
  const { items: upcoming, loading: loadingUpcoming, error: errUpcoming } =
    useUpcomingConcerts();

  const loading = loadingConcerts || loadingUpcoming;
  const error = errConcerts || errUpcoming;

  const genreData = useMemo(() => {
    const counts = new Map<string, number>();
    for (const c of concerts) {
      const g = c.genre?.trim() || DEFAULT_GENRE;
      counts.set(g, (counts.get(g) ?? 0) + 1);
    }
    return Array.from(counts.entries())
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [concerts]);

  const artistData = useMemo(() => {
    const counts = new Map<string, number>();
    for (const c of concerts) {
      const a = c.artist.trim() || "Unknown";
      counts.set(a, (counts.get(a) ?? 0) + 1);
    }
    return Array.from(counts.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 15);
  }, [concerts]);

  const mapPins: MapPin[] = useMemo(() => {
    const attended: MapPin[] = concerts.map((c) => ({
      id: c.id,
      artist: c.artist,
      city: c.city,
      state: c.state,
      venue: c.venue,
      kind: "attended" as const,
    }));
    const up: MapPin[] = upcoming.map((u) => ({
      id: u.id,
      artist: u.artist,
      city: u.city,
      state: u.state,
      venue: u.venue,
      kind: "upcoming" as const,
    }));
    return [...attended, ...up];
  }, [concerts, upcoming]);

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <span className="loading loading-spinner loading-lg text-primary" />
      </div>
    );
  }

  if (error) {
    return (
      <div role="alert" className="alert alert-error">
        <span>{error}</span>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <section className="card bg-base-100 shadow-md border border-base-300">
        <div className="card-body">
          <h2 className="card-title text-lg">Concert map</h2>
          <p className="text-sm text-base-content/70 -mt-1">
            Pins are placed using each show&apos;s city and state.
          </p>
          <ConcertMap pins={mapPins} />
        </div>
      </section>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <section className="card bg-base-100 shadow-md border border-base-300">
          <div className="card-body">
            <h2 className="card-title text-lg">Concerts by genre</h2>
            {concerts.length === 0 ? (
              <p className="text-sm text-base-content/60">
                Add attended concerts with a genre to see this chart.
              </p>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={genreData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={95}
                    label={({ name, percent }) =>
                      `${name} ${(percent * 100).toFixed(0)}%`
                    }
                  >
                    {genreData.map((_, i) => (
                      <Cell
                        key={i}
                        fill={GENRE_COLORS[i % GENRE_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </section>

        <section className="card bg-base-100 shadow-md border border-base-300">
          <div className="card-body">
            <h2 className="card-title text-lg">Artists you&apos;ve seen</h2>
            {artistData.length === 0 ? (
              <p className="text-sm text-base-content/60">
                Log concerts in My Concerts to see artists here.
              </p>
            ) : (
              <ResponsiveContainer width="100%" height={320}>
                <BarChart data={artistData} margin={{ bottom: 72, left: 8, right: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                  <XAxis
                    dataKey="name"
                    angle={-40}
                    textAnchor="end"
                    height={80}
                    interval={0}
                    tick={{ fontSize: 10 }}
                  />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="count" name="Shows" fill="#6366f1" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

