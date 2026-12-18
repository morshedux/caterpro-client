"use client";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";
import { useApi } from "@/lib/useApi";
import { api } from "@/lib/api";
import BookingTable from "@/components/dashboard/BookingTable";
import { PageHeader } from "@/components/dashboard/Widgets";
import Pagination from "@/components/ui/Pagination";
import { ErrorState, Spinner } from "@/components/ui/States";

function AdminBookingsInner() {
  const sp = useSearchParams();
  const init = { search: "", managerId: "all", status: sp.get("status") || "all", paymentStatus: "all", from: "", to: "", issue: sp.get("issue") || "", page: 1 };
  const [q, setQ] = useState(init);
  const [managers, setManagers] = useState([]);
  const { data, error, loading, reload } = useApi("/admin/bookings", q);
  const set = (patch) => setQ((s) => ({ ...s, ...patch, page: patch.page || 1 }));

  useEffect(() => {
    api("/admin/managers", { auth: true }).then(setManagers).catch(() => {});
  }, []);

  const dirty = q.search || q.managerId !== "all" || q.status !== "all" || q.paymentStatus !== "all" || q.from || q.to || q.issue;

  return (
    <>
      <PageHeader title="All bookings" text="Search, filter and moderate bookings across the platform." />
      <div className="card-surface mb-5 grid gap-3 p-4 sm:grid-cols-2 xl:grid-cols-4">
        <label className="input w-full">
          <Search className="h-4 w-4 opacity-50" />
          <input type="search" placeholder="Customer name" value={q.search} onChange={(e) => set({ search: e.target.value })} />
        </label>
        <select className="select w-full" value={q.managerId} onChange={(e) => set({ managerId: e.target.value })} aria-label="Manager">
          <option value="all">All managers</option>
          {managers.map((m) => <option key={m._id} value={m._id}>{m.business?.name || m.name}</option>)}
        </select>
        <select className="select w-full" value={q.status} onChange={(e) => set({ status: e.target.value })} aria-label="Booking status">
          <option value="all">Any booking status</option>
          {["pending", "confirmed", "preparation", "in_progress", "completed", "rejected", "cancelled"].map((s) => (
            <option key={s} value={s}>{s.replace("_", " ")}</option>
          ))}
          <option value="awaiting_payment">Completed, awaiting payment</option>
        </select>
        <select className="select w-full" value={q.paymentStatus} onChange={(e) => set({ paymentStatus: e.target.value })} aria-label="Payment status">
          <option value="all">Any payment status</option>
          <option value="unpaid">Unpaid</option>
          <option value="paid">Paid</option>
          <option value="refunded">Refunded</option>
        </select>
        <label className="flex items-center gap-2 text-sm">
          <span className="w-12 text-base-content/60">From</span>
          <input type="date" className="input w-full" value={q.from} onChange={(e) => set({ from: e.target.value })} />
        </label>
        <label className="flex items-center gap-2 text-sm">
          <span className="w-12 text-base-content/60">To</span>
          <input type="date" className="input w-full" value={q.to} onChange={(e) => set({ to: e.target.value })} />
        </label>
        <select className="select w-full" value={q.issue} onChange={(e) => set({ issue: e.target.value })} aria-label="Issues">
          <option value="">All bookings</option>
          <option value="open">Reported issues (open)</option>
          <option value="flagged">Flagged as suspicious</option>
        </select>
        {dirty && (
          <button className="btn btn-ghost text-primary" onClick={() => setQ({ ...init, status: "all", issue: "" })}>
            <X className="h-4 w-4" /> Clear filters
          </button>
        )}
      </div>
      <p className="mb-3 text-sm text-base-content/60">{data ? `${data.total} booking${data.total === 1 ? "" : "s"}` : ""}</p>
      {error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : (
        <BookingTable
          items={data?.items}
          loading={loading}
          base="/dashboard/admin/bookings"
          columns={["customer", "manager", "package", "date", "amount", "status", "payment"]}
          actions={(b) => (
            <>
              {b.issue?.status === "open" && <span className="badge badge-error badge-xs">issue</span>}
              {b.flagged && <span className="badge badge-warning badge-xs">flagged</span>}
            </>
          )}
        />
      )}
      <Pagination page={q.page} totalPages={data?.totalPages} onChange={(page) => set({ page })} />
    </>
  );
}

export default function AdminBookings() {
  return (
    <Suspense fallback={<Spinner />}>
      <AdminBookingsInner />
    </Suspense>
  );
}
