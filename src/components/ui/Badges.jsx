import { STATUS_META, PAYMENT_META, paymentState } from "@/lib/utils";

export function StatusBadge({ status, className = "" }) {
  const m = STATUS_META[status] || { label: status, cls: "badge-ghost" };
  return <span className={`badge badge-soft ${m.cls} whitespace-nowrap font-medium ${className}`}>{m.label}</span>;
}

/** Pass a booking (derives "Awaiting Payment") or a raw transaction status */
export function PaymentBadge({ booking, status, className = "" }) {
  const key = booking ? paymentState(booking) : status;
  const m = PAYMENT_META[key] || { label: key, cls: "badge-ghost" };
  return <span className={`badge badge-soft ${m.cls} whitespace-nowrap font-medium ${className}`}>{m.label}</span>;
}
