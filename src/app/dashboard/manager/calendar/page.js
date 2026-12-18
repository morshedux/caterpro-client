"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useApi } from "@/lib/useApi";
import { PageHeader } from "@/components/dashboard/Widgets";
import { ErrorState } from "@/components/ui/States";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const COLOR = {
  confirmed: "bg-info/15 text-info border-info/30",
  preparation: "bg-accent/20 text-[#7a4f0c] border-accent/40",
  in_progress: "bg-secondary/15 text-secondary border-secondary/30",
  completed: "bg-success/15 text-success border-success/30",
};
const key = (d) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;

export default function EventCalendar() {
  const today = new Date();
  const [cursor, setCursor] = useState({ y: today.getFullYear(), m: today.getMonth() });
  const { data, error, loading, reload } = useApi("/manager/calendar", { year: cursor.y, month: cursor.m + 1 });

  const cells = useMemo(() => {
    const first = new Date(cursor.y, cursor.m, 1);
    const start = new Date(first);
    start.setDate(1 - first.getDay());
    return Array.from({ length: 42 }, (_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      return d;
    });
  }, [cursor]);

  const byDay = useMemo(() => {
    const map = {};
    (data || []).forEach((e) => {
      const k = key(new Date(e.eventDate));
      (map[k] ||= []).push(e);
    });
    return map;
  }, [data]);

  const move = (n) => setCursor(({ y, m }) => {
    const d = new Date(y, m + n, 1);
    return { y: d.getFullYear(), m: d.getMonth() };
  });

  if (error) return <ErrorState message={error} onRetry={reload} />;
  return (
    <>
      <PageHeader
        title="Event calendar"
        text="All confirmed events at a glance."
        action={
          <div className="flex items-center gap-2">
            <button className="btn btn-sm btn-square btn-outline" onClick={() => move(-1)} aria-label="Previous month"><ChevronLeft className="h-4 w-4" /></button>
            <p className="w-40 text-center font-semibold">{new Date(cursor.y, cursor.m).toLocaleString("en", { month: "long", year: "numeric" })}</p>
            <button className="btn btn-sm btn-square btn-outline" onClick={() => move(1)} aria-label="Next month"><ChevronRight className="h-4 w-4" /></button>
            <button className="btn btn-sm btn-ghost" onClick={() => setCursor({ y: today.getFullYear(), m: today.getMonth() })}>Today</button>
          </div>
        }
      />
      <div className="mb-3 flex flex-wrap gap-3 text-xs">
        {Object.entries(COLOR).map(([s, c]) => (
          <span key={s} className={`rounded-full border px-2.5 py-1 capitalize ${c}`}>{s.replace("_", " ")}</span>
        ))}
      </div>
      <div className="card-surface overflow-x-auto">
        <div className={`grid min-w-[720px] grid-cols-7 ${loading ? "opacity-60" : ""}`}>
          {DAYS.map((d) => (
            <div key={d} className="border-b border-base-300 bg-base-200/60 py-2 text-center text-xs font-semibold uppercase text-base-content/60">{d}</div>
          ))}
          {cells.map((d, i) => {
            const inMonth = d.getMonth() === cursor.m;
            const isToday = key(d) === key(today);
            const events = byDay[key(d)] || [];
            return (
              <div key={i} className={`min-h-28 border-b border-r border-base-200 p-1.5 ${inMonth ? "bg-white" : "bg-base-200/30"}`}>
                <p className={`mb-1 grid h-6 w-6 place-items-center rounded-full text-xs ${isToday ? "bg-primary font-bold text-primary-content" : inMonth ? "" : "text-base-content/35"}`}>
                  {d.getDate()}
                </p>
                <div className="space-y-1">
                  {events.map((e) => (
                    <Link
                      key={e._id}
                      href={`/dashboard/manager/bookings/${e._id}`}
                      className={`block truncate rounded-md border px-1.5 py-1 text-[11px] font-medium ${COLOR[e.status]}`}
                      title={`${e.packageSnapshot?.name} · ${e.customerName} · ${e.guestCount} guests`}
                    >
                      {e.eventTime} {e.customerName}
                    </Link>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}
