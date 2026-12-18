"use client";
import Link from "next/link";
import { useState } from "react";
import toast from "react-hot-toast";
import {
  AlertOctagon, ArrowLeft, CalendarDays, Check, Clock, CreditCard, Download, Flag, MapPin, MessageSquareWarning,
  Phone, ShieldCheck, Star, Users, XCircle,
} from "lucide-react";
import { api } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import { formatBDT, formatDate, formatDateTime } from "@/lib/utils";
import { downloadBookingPdf } from "@/lib/pdf";
import { StatusBadge, PaymentBadge } from "../ui/Badges";
import { ErrorState, Spinner } from "../ui/States";
import { useConfirm } from "../ui/ConfirmDialog";
import { MenuGrid } from "../PackageDetails";

const FLOW = [
  { key: "pending", label: "Requested" },
  { key: "confirmed", label: "Confirmed" },
  { key: "preparation", label: "Preparation" },
  { key: "in_progress", label: "In Progress" },
  { key: "completed", label: "Completed" },
  { key: "paid", label: "Paid" },
];
const NEXT = { confirmed: "preparation", preparation: "in_progress", in_progress: "completed" };
const NEXT_LABEL = { preparation: "Start preparation", in_progress: "Mark in progress", completed: "Mark as completed" };

function Progress({ b }) {
  if (["rejected", "cancelled"].includes(b.status))
    return (
      <div className="alert alert-error alert-soft">
        <XCircle className="h-5 w-5" />
        <span>
          This booking was <b>{b.status}</b>
          {b.cancelReason || b.managerNote ? `: ${b.cancelReason || b.managerNote}` : "."}
        </span>
      </div>
    );
  const idx = b.paymentStatus === "paid" ? 5 : FLOW.findIndex((s) => s.key === b.status);
  return (
    <ol className="grid grid-cols-3 gap-y-4 sm:grid-cols-6">
      {FLOW.map((s, i) => {
        const done = i <= idx;
        return (
          <li key={s.key} className="relative flex flex-col items-center text-center">
            {i > 0 && <span className={`absolute right-1/2 top-4 h-0.5 w-full -translate-y-1/2 ${i <= idx ? "bg-primary" : "bg-base-300"}`} />}
            <span
              className={`relative z-10 grid h-8 w-8 place-items-center rounded-full border-2 text-xs font-bold ${
                done ? "border-primary bg-primary text-primary-content" : "border-base-300 bg-white text-base-content/40"
              } ${i === idx ? "ring-4 ring-primary/20" : ""}`}
            >
              {done ? <Check className="h-4 w-4" /> : i + 1}
            </span>
            <span className={`mt-2 text-xs font-medium ${done ? "text-base-content" : "text-base-content/45"}`}>{s.label}</span>
          </li>
        );
      })}
    </ol>
  );
}

function ReviewForm({ id, onDone }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    if (comment.trim().length < 10) return toast.error("Please write at least 10 characters");
    setLoading(true);
    try {
      const r = await api(`/bookings/${id}/review`, { method: "POST", auth: true, body: { rating, comment } });
      toast.success(r.message);
      onDone();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };
  return (
    <form onSubmit={submit} className="card-surface space-y-3 p-5">
      <h3 className="font-sans font-semibold">How was the catering?</h3>
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((n) => (
          <button type="button" key={n} onClick={() => setRating(n)} aria-label={`${n} stars`}>
            <Star className={`h-7 w-7 ${n <= rating ? "fill-accent text-accent" : "text-base-300"}`} />
          </button>
        ))}
      </div>
      <textarea className="textarea w-full" rows={3} placeholder="Food quality, service, punctuality…" value={comment} onChange={(e) => setComment(e.target.value)} />
      <button className="btn btn-primary btn-sm" disabled={loading}>
        {loading && <span className="loading loading-spinner loading-xs" />} Submit review
      </button>
    </form>
  );
}

export default function BookingDetail({ id, role, backHref }) {
  const { data: b, error, loading, reload } = useApi(`/bookings/${id}`);
  const confirm = useConfirm();
  const [busy, setBusy] = useState("");

  const run = async (key, fn, success) => {
    setBusy(key);
    try {
      const r = await fn();
      toast.success(success || r?.message || "Done");
      await reload();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy("");
    }
  };

  if (loading && !b) return <Spinner label="Loading booking…" />;
  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (!b) return null;

  const pkg = b.packageSnapshot;
  const canPay = role === "customer" && b.status === "completed" && b.paymentStatus === "unpaid";
  const awaiting = b.status === "completed" && b.paymentStatus === "unpaid";

  const pay = async () => {
    setBusy("pay");
    try {
      const { url } = await api("/payments/checkout", { method: "POST", auth: true, body: { bookingId: b._id } });
      toast.loading("Redirecting to secure checkout…");
      window.location.href = url;
    } catch (err) {
      toast.error(err.message);
      setBusy("");
    }
  };

  const cancel = async () => {
    const reason = await confirm({
      title: "Cancel this booking request?",
      text: "The caterer will be notified. This can't be undone.",
      confirmText: "Yes, cancel request",
      input: { label: "Reason (optional)", placeholder: "Plans changed…" },
    });
    if (reason) run("cancel", () => api(`/bookings/${b._id}/cancel`, { method: "PATCH", auth: true, body: { reason: reason === true ? "" : reason } }));
  };

  const respond = async (action) => {
    const note = await confirm({
      title: action === "accept" ? "Accept this booking?" : "Reject this booking?",
      text:
        action === "accept"
          ? `You commit to cater ${b.guestCount} guests on ${formatDate(b.eventDate)} for ${formatBDT(b.totalAmount)}.`
          : "The customer will be notified that you can't take this event.",
      confirmText: action === "accept" ? "Accept booking" : "Reject booking",
      tone: action === "accept" ? "primary" : "error",
      input: { label: action === "accept" ? "Note to customer (optional)" : "Reason (optional)" },
    });
    if (note) run(action, () => api(`/bookings/${b._id}/respond`, { method: "PATCH", auth: true, body: { action, note: note === true ? "" : note } }));
  };

  const progress = async () => {
    const next = NEXT[b.status];
    const ok = await confirm({
      title: `${NEXT_LABEL[next]}?`,
      text: next === "completed" ? "The customer will be able to pay the full amount once you mark the event as completed." : "The customer will be notified of the progress.",
      confirmText: NEXT_LABEL[next],
      tone: "primary",
    });
    if (ok) run("progress", () => api(`/bookings/${b._id}/progress`, { method: "PATCH", auth: true, body: { status: next } }));
  };

  const report = async () => {
    const reason = await confirm({
      title: "Report an issue",
      text: "Our admin team will review this booking.",
      confirmText: "Send report",
      tone: "primary",
      input: { label: "What went wrong?", required: true },
    });
    if (reason && reason !== true) run("report", () => api(`/bookings/${b._id}/report`, { method: "POST", auth: true, body: { reason } }));
  };

  const moderate = async (action) => {
    const labels = { flag: "Flag as suspicious", unflag: "Remove flag", cancel: "Cancel booking", resolve_issue: "Resolve issue" };
    const note = await confirm({
      title: `${labels[action]}?`,
      confirmText: labels[action],
      tone: action === "cancel" || action === "flag" ? "error" : "primary",
      input: { label: "Admin note" },
    });
    if (note) run(action, () => api(`/admin/bookings/${b._id}/moderate`, { method: "PATCH", auth: true, body: { action, note: note === true ? "" : note } }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href={backHref} className="btn btn-ghost btn-sm">
          <ArrowLeft className="h-4 w-4" /> Back
        </Link>
        <div className="flex flex-wrap gap-2">
          {!["pending", "rejected", "cancelled"].includes(b.status) && (
            <button onClick={() => downloadBookingPdf(b)} className="btn btn-outline btn-sm">
              <Download className="h-4 w-4" /> {b.paymentStatus === "paid" ? "Receipt PDF" : "Quotation PDF"}
            </button>
          )}
          {role !== "admin" && !["rejected", "cancelled"].includes(b.status) && !b.issue && (
            <button onClick={report} className="btn btn-ghost btn-sm">
              <MessageSquareWarning className="h-4 w-4" /> Report issue
            </button>
          )}
        </div>
      </div>

      {b.flagged && (
        <div className="alert alert-error alert-soft">
          <Flag className="h-5 w-5" /> Flagged by admin{b.flagNote ? `: ${b.flagNote}` : ""}
        </div>
      )}
      {b.issue && (
        <div className={`alert alert-soft ${b.issue.status === "open" ? "alert-warning" : "alert-success"}`}>
          <AlertOctagon className="h-5 w-5" />
          <div>
            <p className="font-semibold">Issue {b.issue.status === "open" ? "reported" : "resolved"} by {b.issue.by}</p>
            <p className="text-sm">{b.issue.reason}</p>
            {b.issue.resolution && <p className="mt-1 text-sm">Resolution: {b.issue.resolution}</p>}
          </div>
        </div>
      )}

      <div className="card-surface overflow-hidden">
        <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={pkg.image} alt={pkg.name} className="aspect-[4/3] w-full rounded-box object-cover sm:w-44" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap gap-2">
              <StatusBadge status={b.status} />
              <PaymentBadge booking={b} />
            </div>
            <h2 className="mt-2 text-2xl font-semibold sm:text-3xl">{pkg.name}</h2>
            <p className="mt-1 text-sm text-base-content/60">
              Booking #{String(b._id).slice(-8).toUpperCase()} · requested {formatDateTime(b.createdAt)}
            </p>
          </div>
          <div className="text-left sm:text-right">
            <p className="text-sm text-base-content/60">Total amount</p>
            <p className="font-display text-3xl font-semibold text-primary">{formatBDT(b.totalAmount)}</p>
            <p className="text-xs text-base-content/55">
              {formatBDT(b.pricePerPerson)} × {b.guestCount} guests
            </p>
          </div>
        </div>
        <div className="border-t border-base-300/70 bg-base-200/30 p-5">
          <Progress b={b} />
        </div>
      </div>

      {/* Role actions */}
      {canPay && (
        <div className="card-surface flex flex-col items-start justify-between gap-4 border-success/30 bg-success/5 p-5 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-sans font-semibold">Your event is complete, and payment is now open</h3>
            <p className="text-sm text-base-content/65">Pay {formatBDT(b.totalAmount)} in one secure Stripe transaction. The amount is set by our server.</p>
          </div>
          <button onClick={pay} className="btn btn-success" disabled={busy === "pay"}>
            {busy === "pay" ? <span className="loading loading-spinner loading-sm" /> : <CreditCard className="h-4 w-4" />}
            {busy === "pay" ? "Preparing checkout…" : `Pay ${formatBDT(b.totalAmount)}`}
          </button>
        </div>
      )}
      {role === "customer" && b.status === "pending" && (
        <div className="card-surface flex flex-col items-start justify-between gap-3 p-5 sm:flex-row sm:items-center">
          <p className="flex items-center gap-2 text-sm"><Clock className="h-5 w-5 text-warning" /> Waiting for the caterer to respond. No payment is needed until the event is completed.</p>
          <button onClick={cancel} className="btn btn-outline btn-error btn-sm" disabled={!!busy}>Cancel request</button>
        </div>
      )}
      {role === "manager" && b.status === "pending" && (
        <div className="card-surface flex flex-col items-start justify-between gap-3 p-5 sm:flex-row sm:items-center">
          <p className="text-sm">Review the event details and respond. Pricing is fixed by your package and can&apos;t be changed.</p>
          <div className="flex gap-2">
            <button onClick={() => respond("reject")} className="btn btn-outline btn-error btn-sm" disabled={!!busy}>Reject</button>
            <button onClick={() => respond("accept")} className="btn btn-primary btn-sm" disabled={!!busy}>
              {busy === "accept" && <span className="loading loading-spinner loading-xs" />} Accept booking
            </button>
          </div>
        </div>
      )}
      {role === "manager" && NEXT[b.status] && (
        <div className="card-surface flex flex-col items-start justify-between gap-3 p-5 sm:flex-row sm:items-center">
          <p className="text-sm">Keep your customer updated as the event moves forward.</p>
          <button onClick={progress} className="btn btn-secondary btn-sm" disabled={!!busy}>
            {busy === "progress" && <span className="loading loading-spinner loading-xs" />} {NEXT_LABEL[NEXT[b.status]]}
          </button>
        </div>
      )}
      {role === "manager" && awaiting && (
        <div className="alert alert-warning alert-soft text-sm">
          <ShieldCheck className="h-5 w-5" /> Awaiting customer payment. Payment status updates automatically once Stripe confirms it.
        </div>
      )}
      {role === "admin" && (
        <div className="card-surface flex flex-wrap items-center gap-2 p-5">
          <p className="mr-auto text-sm font-semibold">Admin moderation</p>
          {b.issue?.status === "open" && <button onClick={() => moderate("resolve_issue")} className="btn btn-success btn-sm">Resolve issue</button>}
          {b.flagged ? (
            <button onClick={() => moderate("unflag")} className="btn btn-outline btn-sm">Remove flag</button>
          ) : (
            <button onClick={() => moderate("flag")} className="btn btn-outline btn-warning btn-sm"><Flag className="h-4 w-4" /> Flag</button>
          )}
          {!["completed", "cancelled", "rejected"].includes(b.status) && (
            <button onClick={() => moderate("cancel")} className="btn btn-outline btn-error btn-sm">Force cancel</button>
          )}
        </div>
      )}
      {role === "customer" && b.paymentStatus === "paid" && !b.review && <ReviewForm id={b._id} onDone={reload} />}

      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <div className="space-y-6">
          <div className="card-surface p-5">
            <h3 className="mb-4 font-sans font-semibold">Event details</h3>
            <dl className="grid gap-4 text-sm sm:grid-cols-2">
              <div className="flex gap-3"><CalendarDays className="h-5 w-5 text-primary" /><div><dt className="text-base-content/55">Date & time</dt><dd className="font-medium">{formatDate(b.eventDate, { weekday: "short" })} · {b.eventTime}</dd></div></div>
              <div className="flex gap-3"><Users className="h-5 w-5 text-primary" /><div><dt className="text-base-content/55">Guests</dt><dd className="font-medium">{b.guestCount} ({b.eventType})</dd></div></div>
              <div className="flex gap-3 sm:col-span-2"><MapPin className="h-5 w-5 text-primary" /><div><dt className="text-base-content/55">Venue</dt><dd className="font-medium">{b.location}</dd></div></div>
              <div className="flex gap-3"><Phone className="h-5 w-5 text-primary" /><div><dt className="text-base-content/55">Contact</dt><dd className="font-medium">{b.contactPhone}</dd></div></div>
            </dl>
            <div className="mt-5 rounded-box bg-base-200/60 p-4 text-sm">
              <p className="font-medium">Special instructions</p>
              <p className="mt-1 whitespace-pre-line text-base-content/70">{b.specialInstructions || "None provided."}</p>
            </div>
            {b.managerNote && (
              <div className="mt-3 rounded-box bg-info/5 p-4 text-sm">
                <p className="font-medium">Caterer&apos;s note</p>
                <p className="mt-1 text-base-content/70">{b.managerNote}</p>
              </div>
            )}
          </div>
          <div className="card-surface p-5">
            <h3 className="mb-4 font-sans font-semibold">Included menu ({pkg.menuItems?.length} items)</h3>
            <MenuGrid items={pkg.menuItems} />
          </div>
        </div>

        <div className="space-y-6">
          <div className="card-surface p-5">
            <h3 className="mb-4 font-sans font-semibold">{role === "manager" ? "Customer" : "Caterer"}</h3>
            {role === "manager" || role === "admin" ? (
              <div className="text-sm">
                <p className="font-semibold">{b.customerName}</p>
                <p className="text-base-content/60">{b.customerEmail}</p>
              </div>
            ) : null}
            {role !== "manager" && (
              <div className={`text-sm ${role === "admin" ? "mt-4 border-t border-base-300 pt-4" : ""}`}>
                {role === "admin" && <p className="mb-1 text-xs uppercase text-base-content/50">Caterer</p>}
                <p className="font-semibold">{b.manager?.business?.name || b.managerName}</p>
                <p className="text-base-content/60">{b.manager?.business?.phone || b.manager?.email}</p>
              </div>
            )}
          </div>

          <div className="card-surface p-5">
            <h3 className="mb-4 font-sans font-semibold">Payment</h3>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-base-content/60">Price per person</dt><dd>{formatBDT(b.pricePerPerson)}</dd></div>
              <div className="flex justify-between"><dt className="text-base-content/60">Guests</dt><dd>× {b.guestCount}</dd></div>
              <div className="flex justify-between border-t border-base-300 pt-2 font-semibold"><dt>Total</dt><dd>{formatBDT(b.totalAmount)}</dd></div>
              <div className="flex justify-between"><dt className="text-base-content/60">Status</dt><dd><PaymentBadge booking={b} /></dd></div>
              {b.paidAt && <div className="flex justify-between"><dt className="text-base-content/60">Paid on</dt><dd>{formatDateTime(b.paidAt)}</dd></div>}
            </dl>
            {b.transactions?.length > 0 && (
              <div className="mt-4 border-t border-base-300 pt-4">
                <p className="mb-2 text-xs font-semibold uppercase text-base-content/50">Transactions</p>
                <ul className="space-y-2">
                  {b.transactions.map((t) => (
                    <li key={t._id} className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-mono">{t.transactionId}</span>
                      <PaymentBadge status={t.status} className="badge-sm" />
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="card-surface p-5">
            <h3 className="mb-4 font-sans font-semibold">Activity</h3>
            <ul className="timeline timeline-vertical timeline-compact -ml-2">
              {[...(b.timeline || [])].reverse().map((t, i, arr) => (
                <li key={i}>
                  {i > 0 && <hr className="bg-base-300" />}
                  <div className="timeline-middle"><span className="block h-2.5 w-2.5 rounded-full bg-primary" /></div>
                  <div className="timeline-end mb-4 ml-2">
                    <p className="text-sm font-medium capitalize">{t.status.replace("_", " ")}</p>
                    {t.note && <p className="text-xs text-base-content/60">{t.note}</p>}
                    <p className="text-[11px] text-base-content/45">{formatDateTime(t.at)}</p>
                  </div>
                  {i < arr.length - 1 && <hr className="bg-base-300" />}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
