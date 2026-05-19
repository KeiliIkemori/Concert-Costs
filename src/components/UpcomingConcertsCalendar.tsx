"use client";

import { useMemo, useState } from "react";
import type { UpcomingConcert } from "@/lib/types";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function dateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function parseDateKey(key: string): Date {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function isSameDay(a: Date, b: Date): boolean {
  return dateKey(a) === dateKey(b);
}

type CalendarCell = {
  date: Date;
  inMonth: boolean;
  key: string;
};

function buildMonthGrid(year: number, month: number): CalendarCell[] {
  const first = new Date(year, month, 1);
  const last = new Date(year, month + 1, 0);
  const cells: CalendarCell[] = [];

  const startPad = first.getDay();
  for (let i = startPad - 1; i >= 0; i--) {
    const d = new Date(year, month, -i);
    cells.push({ date: d, inMonth: false, key: dateKey(d) });
  }

  for (let day = 1; day <= last.getDate(); day++) {
    const d = new Date(year, month, day);
    cells.push({ date: d, inMonth: true, key: dateKey(d) });
  }

  while (cells.length % 7 !== 0) {
    const nextDay = cells.length - startPad - last.getDate() + 1;
    const d = new Date(year, month + 1, nextDay);
    cells.push({ date: d, inMonth: false, key: dateKey(d) });
  }

  return cells;
}

export function UpcomingConcertsCalendar({
  items,
  selectedDate,
  onSelectDate,
}: {
  items: UpcomingConcert[];
  selectedDate: string | null;
  onSelectDate: (key: string | null) => void;
}) {
  const dated = useMemo(
    () => items.filter((i) => i.concert_date),
    [items]
  );

  const byDate = useMemo(() => {
    const map = new Map<string, UpcomingConcert[]>();
    for (const item of dated) {
      const key = item.concert_date!.slice(0, 10);
      const list = map.get(key) ?? [];
      list.push(item);
      map.set(key, list);
    }
    return map;
  }, [dated]);

  const initialMonth = useMemo(() => {
    if (selectedDate) return parseDateKey(selectedDate);
    const first = dated[0]?.concert_date;
    if (first) return parseDateKey(first.slice(0, 10));
    return new Date();
  }, [dated, selectedDate]);

  const [viewYear, setViewYear] = useState(initialMonth.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialMonth.getMonth());

  const cells = useMemo(
    () => buildMonthGrid(viewYear, viewMonth),
    [viewYear, viewMonth]
  );

  const monthLabel = new Date(viewYear, viewMonth, 1).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  const today = new Date();

  function prevMonth() {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  }

  function nextMonth() {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  }

  function goToday() {
    const now = new Date();
    setViewYear(now.getFullYear());
    setViewMonth(now.getMonth());
    onSelectDate(dateKey(now));
  }

  return (
    <section className="card bg-base-100 shadow-md border border-base-300">
      <div className="card-body gap-4 p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="card-title text-lg">Concert calendar</h2>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn btn-ghost btn-sm" onClick={goToday}>
              Today
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm btn-square"
              onClick={prevMonth}
              aria-label="Previous month"
            >
              ‹
            </button>
            <span className="btn btn-ghost btn-sm pointer-events-none min-w-[10rem]">
              {monthLabel}
            </span>
            <button
              type="button"
              className="btn btn-ghost btn-sm btn-square"
              onClick={nextMonth}
              aria-label="Next month"
            >
              ›
            </button>
          </div>
        </div>

        {dated.length === 0 ? (
          <p className="text-sm text-base-content/60">
            Add dates to your upcoming shows to see them on the calendar.
          </p>
        ) : (
          <>
            <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold text-base-content/60">
              {WEEKDAYS.map((d) => (
                <div key={d} className="py-1">
                  <span className="hidden sm:inline">{d}</span>
                  <span className="sm:hidden">{d.charAt(0)}</span>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1">
              {cells.map((cell) => {
                const shows = byDate.get(cell.key) ?? [];
                const hasShows = shows.length > 0;
                const isSelected = selectedDate === cell.key;
                const isToday = isSameDay(cell.date, today);

                return (
                  <button
                    key={`${cell.key}-${cell.inMonth}`}
                    type="button"
                    onClick={() => onSelectDate(isSelected ? null : cell.key)}
                    className={[
                      "min-h-[4.5rem] sm:min-h-[5.5rem] rounded-lg border p-1 text-left transition-colors",
                      cell.inMonth ? "bg-base-200/50" : "bg-base-200/20 opacity-50",
                      hasShows && cell.inMonth
                        ? "border-accent/50 hover:border-accent"
                        : "border-transparent",
                      isSelected ? "ring-2 ring-primary border-primary" : "",
                      isToday && !isSelected ? "ring-1 ring-base-content/20" : "",
                    ].join(" ")}
                  >
                    <span
                      className={[
                        "text-xs font-medium",
                        isToday ? "text-primary" : "text-base-content/70",
                      ].join(" ")}
                    >
                      {cell.date.getDate()}
                    </span>
                    <div className="mt-0.5 space-y-0.5 overflow-hidden">
                      {shows.slice(0, 2).map((show) => (
                        <p
                          key={show.id}
                          className="truncate rounded px-0.5 text-[10px] sm:text-xs font-medium bg-accent/20 leading-tight"
                          title={show.artist}
                        >
                          {show.artist}
                        </p>
                      ))}
                      {shows.length > 2 && (
                        <p className="text-[10px] text-base-content/50">
                          +{shows.length - 2} more
                        </p>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {selectedDate && byDate.has(selectedDate) && (
              <div className="rounded-lg bg-accent/10 border border-accent/30 p-3 text-sm">
                <p className="font-semibold mb-1">
                  {parseDateKey(selectedDate).toLocaleDateString("en-US", {
                    weekday: "long",
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  })}
                </p>
                <ul className="list-disc list-inside space-y-0.5 text-base-content/80">
                  {byDate.get(selectedDate)!.map((s) => (
                    <li key={s.id}>
                      {s.artist}
                      {s.concert_name?.trim() ? ` — ${s.concert_name}` : ""}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}


