"use client";
import { useState } from "react";
import { Hourglass, Receipt, Wallet } from "lucide-react";
import { useApi } from "@/lib/useApi";
import { formatBDT, formatDate } from "@/lib/utils";
import { ChartCard, PageHeader, RevenueChart, StatCard } from "@/components/dashboard/Widgets";
import TransactionsTable from "@/components/dashboard/TransactionsTable";
import { FilterTabs } from "@/components/dashboard/BookingTable";
import Pagination from "@/components/ui/Pagination";
import { ErrorState } from "@/components/ui/States";

export default function ManagerPayments() {
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const stats = useApi("/stats/manager");
  const tx = useApi("/payments/history", { status, page });
  const c = stats.data?.cards || {};
  return (
    <div className="space-y-6">
      <PageHeader title="Payments & revenue" text="Payments are recorded only after Stripe verification. You can't mark bookings as paid manually." />
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard icon={Wallet} label="Total received" value={formatBDT(c.revenue)} tone="success" loading={stats.loading} />
        <StatCard icon={Hourglass} label="Pending payments" value={formatBDT(c.pendingAmount)} hint={`${c.awaitingPayment || 0} completed bookings`} tone="warning" loading={stats.loading} />
        <StatCard icon={Receipt} label="Successful transactions" value={c.successfulTransactions} tone="info" loading={stats.loading} />
      </div>
      <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <ChartCard title="Monthly revenue"><RevenueChart data={stats.data?.monthly} /></ChartCard>
        <ChartCard title="Completed bookings awaiting payment">
          {!stats.data?.awaiting?.length ? (
            <p className="py-16 text-center text-sm text-base-content/50">Nothing pending 🎉</p>
          ) : (
            <ul className="divide-y divide-base-200 text-sm">
              {stats.data.awaiting.map((b) => (
                <li key={b._id} className="py-2.5">
                  <div className="flex justify-between gap-2"><span className="truncate font-medium">{b.customerName}</span><b>{formatBDT(b.totalAmount)}</b></div>
                  <p className="truncate text-xs text-base-content/55">{b.packageSnapshot?.name} · completed {formatDate(b.completedAt)}</p>
                </li>
              ))}
            </ul>
          )}
        </ChartCard>
      </div>
      <div>
        <h3 className="mb-3 font-sans font-semibold">Payment records</h3>
        <FilterTabs value={status} onChange={(v) => { setStatus(v); setPage(1); }} options={[["all", "All"], ["paid", "Paid"], ["pending", "Pending"], ["failed", "Failed"], ["refunded", "Refunded"]]} />
        {tx.error ? <ErrorState message={tx.error} onRetry={tx.reload} /> : <TransactionsTable items={tx.data?.items} loading={tx.loading} who="manager" />}
        <Pagination page={page} totalPages={tx.data?.totalPages} onChange={setPage} />
      </div>
    </div>
  );
}
