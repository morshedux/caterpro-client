"use client";
import Link from "next/link";
import { useState } from "react";
import toast from "react-hot-toast";
import { CalendarDays, ChefHat, MapPin, Phone, Users } from "lucide-react";
import { useApi } from "@/lib/useApi";
import { api } from "@/lib/api";
import { formatBDT, formatDate } from "@/lib/utils";
import { FilterTabs } from "@/components/dashboard/BookingTable";
import { PageHeader } from "@/components/dashboard/Widgets";
import { PaymentBadge, StatusBadge } from "@/components/ui/Badges";
import { EmptyState, ErrorState, TableSkeleton } from "@/components/ui/States";
import { useConfirm } from "@/components/ui/ConfirmDialog";

const NEXT = { confirmed: "preparation", preparation: "in_progress", in_progress: "completed" };
const LABEL = { preparation: "Start preparation", in_progress: "Mark in progress", completed: "Mark completed" };

export default function ManagerEvents() {
  const [view, setView] = useState("upcoming");
  const { data, error, loading, reload } = useApi("/manager/events", { view });
  const confirm = useConfirm();
  const [busy, setBusy] = useState("");
  const counts = data?.counts || {};

  const advance = async (b) => {
    const next = NEXT[b.status];
    const ok = await confirm({
      title: `${LABEL[next]}?`,
      text: next === "completed" ? "This unlocks full payment for the customer. You cannot mark bookings as paid yourself." : `${b.customerName} will be notified.`,
      confirmText: LABEL[next],
      tone: "primary",
    });
    if (!ok) return;
    setBusy(b._id);
    try {
      await api(`/bookings/${b._id}/progress`, { method: "PATCH", auth: true, body: { status: next } });
      toast.success("Event status updated");
      reload();
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusy("");
    }
  };

  return (
    <>
      <PageHeader title="Confirmed events" text="Move each event through Confirmed → Preparation → In Progress → Completed." />
      <FilterTabs
        value={view}
        onChange={setView}
        options={[
          ["upcoming", `Upcoming (${counts.confirmed || 0})`],
          ["ongoing", `Ongoing (${(counts.preparation || 0) + (counts.in_progress || 0)})`],
          ["completed", `Completed (${counts.completed || 0})`],
          ["all", "All"],
        ]}
      />
      {error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : loading && !data ? (
        <div className="card-surface"><TableSkeleton /></div>
      ) : !data?.items?.length ? (
        <EmptyState icon={ChefHat} title="No events here" text="Accepted bookings appear here." />
      ) : (
        <div className="grid gap-4 xl:grid-cols-2">
          {data.items.map((b) => (
            <div key={b._id} className="card-surface flex flex-col p-5">
              <div className="flex items-start gap-4">
                <div className="w-16 shrink-0 rounded-box bg-primary/10 py-2 text-center text-primary">
                  <p className="text-[11px] font-semibold uppercase">{new Date(b.eventDate).toLocaleString("en", { month: "short" })}</p>
                  <p className="font-display text-2xl font-semibold leading-none">{new Date(b.eventDate).getDate()}</p>
                  <p className="text-[10px]">{b.eventTime}</p>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={b.status} className="badge-sm" />
                    {b.status === "completed" && <PaymentBadge booking={b} className="badge-sm" />}
                  </div>
                  <h3 className="mt-1 truncate text-lg font-semibold">{b.packageSnapshot?.name}</h3>
                  <p className="text-sm text-base-content/60">{b.eventType} for {b.customerName}</p>
                </div>
                <p className="whitespace-nowrap font-semibold text-primary">{formatBDT(b.totalAmount)}</p>
              </div>
              <ul className="mt-4 grid gap-2 text-sm text-base-content/70 sm:grid-cols-2">
                <li className="flex items-center gap-2"><CalendarDays className="h-4 w-4 text-primary" /> {formatDate(b.eventDate, { weekday: "short" })}</li>
                <li className="flex items-center gap-2"><Users className="h-4 w-4 text-primary" /> {b.guestCount} guests</li>
                <li className="flex items-center gap-2 sm:col-span-2"><MapPin className="h-4 w-4 shrink-0 text-primary" /> <span className="truncate">{b.location}</span></li>
                <li className="flex items-center gap-2"><Phone className="h-4 w-4 text-primary" /> {b.contactPhone}</li>
              </ul>
              <div className="mt-auto flex flex-wrap justify-end gap-2 pt-4">
                <Link href={`/dashboard/manager/bookings/${b._id}`} className="btn btn-ghost btn-sm">Details</Link>
                {NEXT[b.status] && (
                  <button onClick={() => advance(b)} disabled={busy === b._id} className="btn btn-secondary btn-sm">
                    {busy === b._id && <span className="loading loading-spinner loading-xs" />} {LABEL[NEXT[b.status]]}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
