"use client";
import { useState } from "react";
import toast from "react-hot-toast";
import { useApi } from "@/lib/useApi";
import { api } from "@/lib/api";
import BookingTable, { FilterTabs } from "@/components/dashboard/BookingTable";
import { PageHeader } from "@/components/dashboard/Widgets";
import Pagination from "@/components/ui/Pagination";
import { ErrorState } from "@/components/ui/States";
import { useConfirm } from "@/components/ui/ConfirmDialog";

const TABS = [
  ["all", "All"],
  ["pending", "Pending"],
  ["active", "Confirmed & ongoing"],
  ["awaiting_payment", "Awaiting payment"],
  ["completed", "Completed"],
  ["cancelled", "Cancelled"],
  ["rejected", "Rejected"],
];

export default function MyBookings() {
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const { data, error, loading, reload } = useApi("/bookings/my", { status, page });
  const confirm = useConfirm();

  const cancel = async (b) => {
    const ok = await confirm({ title: "Cancel this booking request?", text: `"${b.packageSnapshot.name}" will be cancelled and the caterer notified.`, confirmText: "Cancel request" });
    if (!ok) return;
    try {
      await api(`/bookings/${b._id}/cancel`, { method: "PATCH", auth: true, body: {} });
      toast.success("Booking cancelled");
      reload();
    } catch (e) {
      toast.error(e.message);
    }
  };

  return (
    <>
      <PageHeader title="My bookings" text="Track every request, confirmation and payment." />
      <FilterTabs value={status} onChange={(v) => { setStatus(v); setPage(1); }} options={TABS} />
      {error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : (
        <>
          <BookingTable
            items={data?.items}
            loading={loading}
            base="/dashboard/customer/bookings"
            columns={["package", "date", "guests", "amount", "status", "payment"]}
            actions={(b) =>
              b.status === "pending" ? (
                <button onClick={() => cancel(b)} className="btn btn-ghost btn-xs text-error">Cancel</button>
              ) : b.status === "completed" && b.paymentStatus === "unpaid" ? (
                <span className="badge badge-warning badge-sm">Pay now</span>
              ) : null
            }
          />
          <Pagination page={data?.page || 1} totalPages={data?.totalPages} onChange={setPage} />
        </>
      )}
    </>
  );
}
