"use client";
import { useState } from "react";
import { Receipt, X } from "lucide-react";
import { formatBDT, formatDateTime } from "@/lib/utils";
import { api } from "@/lib/api";
import { PaymentBadge, StatusBadge } from "../ui/Badges";
import { EmptyState, TableSkeleton } from "../ui/States";

/** Payment records with a details drawer. who: "customer" | "manager" | "admin" */
export default function TransactionsTable({ items, loading, who, extraActions }) {
  const [detail, setDetail] = useState(null);
  const [loadingId, setLoadingId] = useState("");

  const open = async (t) => {
    setLoadingId(t.transactionId);
    try {
      setDetail(await api(`/payments/transaction/${t.transactionId}`, { auth: true }));
    } catch {
      setDetail(t);
    } finally {
      setLoadingId("");
    }
  };

  if (loading && !items) return <div className="card-surface"><TableSkeleton /></div>;
  if (!items?.length) return <EmptyState icon={Receipt} title="No transactions yet" text="Payments appear here after a completed event is paid." />;

  return (
    <>
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Transaction</th>
              {who !== "customer" && <th>Customer</th>}
              {who !== "manager" && <th>Caterer</th>}
              <th>Package</th>
              <th className="text-right">Amount</th>
              <th>Method</th>
              <th>Status</th>
              <th>Date</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {items.map((t) => (
              <tr key={t._id} className="hover:bg-base-200/40">
                <td className="font-mono text-xs">{t.transactionId}</td>
                {who !== "customer" && <td className="whitespace-nowrap text-sm">{t.customerName}</td>}
                {who !== "manager" && <td className="whitespace-nowrap text-sm">{t.managerName}</td>}
                <td className="max-w-[180px] truncate text-sm">{t.packageName}</td>
                <td className="whitespace-nowrap text-right font-semibold">{formatBDT(t.amount)}</td>
                <td className="whitespace-nowrap text-sm">{t.method}</td>
                <td><PaymentBadge status={t.status} /></td>
                <td className="whitespace-nowrap text-xs text-base-content/60">{formatDateTime(t.paidAt || t.createdAt)}</td>
                <td className="text-right">
                  <div className="flex justify-end gap-1">
                    {extraActions?.(t)}
                    <button onClick={() => open(t)} className="btn btn-ghost btn-xs text-primary" disabled={loadingId === t.transactionId}>
                      {loadingId === t.transactionId ? <span className="loading loading-spinner loading-xs" /> : "Details"}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {detail && (
        <div className="modal modal-open modal-bottom sm:modal-middle" role="dialog" aria-modal="true">
          <div className="modal-box">
            <div className="mb-4 flex items-start justify-between">
              <div>
                <h3 className="text-xl font-semibold">Transaction details</h3>
                <p className="font-mono text-xs text-base-content/60">{detail.transactionId}</p>
              </div>
              <button className="btn btn-ghost btn-sm btn-square" onClick={() => setDetail(null)} aria-label="Close"><X className="h-5 w-5" /></button>
            </div>
            <dl className="divide-y divide-base-200 text-sm">
              {[
                ["Status", <PaymentBadge key="s" status={detail.status} />],
                ["Amount", <b key="a">{formatBDT(detail.amount)} {detail.currency}</b>],
                ["Method", detail.method],
                ["Customer", `${detail.customerName} (${detail.customerEmail})`],
                ["Caterer", detail.managerName],
                ["Package", detail.packageName],
                ["Created", formatDateTime(detail.createdAt)],
                ["Paid at", formatDateTime(detail.paidAt)],
                ["Booking status", detail.booking ? <StatusBadge key="b" status={detail.booking.status} /> : "—"],
                ["Event date", detail.booking ? formatDateTime(detail.booking.eventDate) : "—"],
                ["Note", detail.note || "—"],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 py-2">
                  <dt className="text-base-content/60">{k}</dt>
                  <dd className="text-right">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
          <button className="modal-backdrop" onClick={() => setDetail(null)} aria-label="Close" />
        </div>
      )}
    </>
  );
}
