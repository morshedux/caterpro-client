"use client";
import { useState } from "react";
import toast from "react-hot-toast";
import { AlertCircle, Ban, Hourglass, RotateCcw, Search, Wallet } from "lucide-react";
import { useApi } from "@/lib/useApi";
import { api } from "@/lib/api";
import { formatBDT } from "@/lib/utils";
import { PageHeader, StatCard } from "@/components/dashboard/Widgets";
import TransactionsTable from "@/components/dashboard/TransactionsTable";
import { FilterTabs } from "@/components/dashboard/BookingTable";
import Pagination from "@/components/ui/Pagination";
import { ErrorState } from "@/components/ui/States";
import { useConfirm } from "@/components/ui/ConfirmDialog";

export default function AdminTransactions() {
  const [status, setStatus] = useState("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const stats = useApi("/stats/admin");
  const tx = useApi("/payments/history", { status, search, page });
  const confirm = useConfirm();
  const c = stats.data?.cards || {};

  const refund = async (t) => {
    const reason = await confirm({
      title: `Refund ${formatBDT(t.amount)}?`,
      text: `Transaction ${t.transactionId} will be refunded to ${t.customerName} through Stripe. This cannot be undone.`,
      confirmText: "Issue refund",
      input: { label: "Reason" },
    });
    if (!reason) return;
    try {
      const r = await api(`/payments/${t.transactionId}/refund`, { method: "POST", auth: true, body: { reason: reason === true ? "" : reason } });
      toast.success(r.message);
      tx.reload();
      stats.reload();
    } catch (e) {
      toast.error(e.message);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Transactions" text="Monitor every payment on the platform." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Wallet} label="Total platform revenue" value={formatBDT(c.revenue)} hint={`${c.successfulTransactions || 0} successful`} tone="success" loading={stats.loading} />
        <StatCard icon={Hourglass} label="Completed, awaiting payment" value={c.awaitingPayment} hint={formatBDT(c.awaitingAmount)} tone="warning" loading={stats.loading} />
        <StatCard icon={RotateCcw} label="Refunded" value={formatBDT(c.refunded)} tone="info" loading={stats.loading} />
        <StatCard icon={Ban} label="Failed / cancelled" value={c.failedTransactions} tone="error" loading={stats.loading} />
      </div>
      {stats.data?.awaiting?.length > 0 && (
        <div className="alert alert-warning alert-soft">
          <AlertCircle className="h-5 w-5" />
          <span>
            {stats.data.awaiting.length} completed booking(s) still have pending customer payments, e.g. {stats.data.awaiting[0].customerName} ({formatBDT(stats.data.awaiting[0].totalAmount)}).
          </span>
        </div>
      )}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <FilterTabs value={status} onChange={(v) => { setStatus(v); setPage(1); }} options={[["all", "All"], ["paid", "Successful"], ["pending", "Pending"], ["failed", "Failed"], ["refunded", "Refunded"]]} />
        <label className="input mb-5 w-full lg:w-72">
          <Search className="h-4 w-4 opacity-50" />
          <input type="search" placeholder="Transaction ID, customer, caterer…" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
        </label>
      </div>
      {tx.error ? (
        <ErrorState message={tx.error} onRetry={tx.reload} />
      ) : (
        <TransactionsTable
          items={tx.data?.items}
          loading={tx.loading}
          who="admin"
          extraActions={(t) => t.status === "paid" && <button className="btn btn-ghost btn-xs text-error" onClick={() => refund(t)}>Refund</button>}
        />
      )}
      <Pagination page={page} totalPages={tx.data?.totalPages} onChange={setPage} />
    </div>
  );
}
