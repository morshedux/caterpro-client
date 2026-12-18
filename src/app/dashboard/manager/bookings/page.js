"use client";
import { useState } from "react";
import toast from "react-hot-toast";
import { Search } from "lucide-react";
import { useApi } from "@/lib/useApi";
import { api } from "@/lib/api";
import { formatBDT, formatDate } from "@/lib/utils";
import BookingTable, { FilterTabs } from "@/components/dashboard/BookingTable";
import { PageHeader } from "@/components/dashboard/Widgets";
import Pagination from "@/components/ui/Pagination";
import { ErrorState } from "@/components/ui/States";
import { useConfirm } from "@/components/ui/ConfirmDialog";

const TABS = [["pending", "New requests"], ["all", "All"], ["confirmed", "Confirmed"], ["completed", "Completed"], ["rejected", "Rejected"], ["cancelled", "Cancelled"]];

export default function ManagerBookings() {
  const [status, setStatus] = useState("pending");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const { data, error, loading, reload } = useApi("/manager/bookings", { status, search, page });
  const confirm = useConfirm();
  const [busy, setBusy] = useState("");

  const respond = async (b, action) => {
    const note = await confirm({
      title: action === "accept" ? "Accept this booking?" : "Reject this booking?",
      text: `${b.customerName} · ${b.guestCount} guests · ${formatDate(b.eventDate)} · ${formatBDT(b.totalAmount)}`,
      confirmText: action === "accept" ? "Accept" : "Reject",
      tone: action === "accept" ? "primary" : "error",
      input: { label: action === "accept" ? "Note to customer (optional)" : "Reason (optional)" },
    });
    if (!note) return;
    setBusy(b._id);
    try {
      const r = await api(`/bookings/${b._id}/respond`, { method: "PATCH", auth: true, body: { action, note: note === true ? "" : note } });
      toast.success(r.message);
      reload();
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusy("");
    }
  };

  return (
    <>
      <PageHeader title="Booking requests" text="Accept or reject requests based on your availability. Prices are fixed by your packages." />
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <FilterTabs value={status} onChange={(v) => { setStatus(v); setPage(1); }} options={TABS} />
        <label className="input mb-5 w-full lg:w-72">
          <Search className="h-4 w-4 opacity-50" />
          <input type="search" placeholder="Customer, package, location…" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
        </label>
      </div>
      {error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : (
        <>
          <BookingTable
            items={data?.items}
            loading={loading}
            base="/dashboard/manager/bookings"
            columns={["customer", "package", "date", "guests", "amount", "status"]}
            emptyText={status === "pending" ? "No new requests right now." : "No bookings in this view."}
            actions={(b) =>
              b.status === "pending" && (
                <>
                  <button disabled={busy === b._id} onClick={() => respond(b, "accept")} className="btn btn-primary btn-xs">Accept</button>
                  <button disabled={busy === b._id} onClick={() => respond(b, "reject")} className="btn btn-ghost btn-xs text-error">Reject</button>
                </>
              )
            }
          />
          <Pagination page={page} totalPages={data?.totalPages} onChange={setPage} />
        </>
      )}
    </>
  );
}
