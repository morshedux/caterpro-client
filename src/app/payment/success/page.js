"use client";
import Link from "next/link";
import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { CheckCircle2, XCircle } from "lucide-react";
import Logo from "@/components/ui/Logo";
import { api } from "@/lib/api";
import { formatBDT } from "@/lib/utils";

function Verify() {
  const sp = useSearchParams();
  const sessionId = sp.get("session_id");
  const [state, setState] = useState({ status: "verifying" });
  const done = useRef(false);

  useEffect(() => {
    if (done.current) return;
    done.current = true;
    if (!sessionId) return setState({ status: "error", message: "Missing payment session." });
    api("/payments/verify", { auth: true, query: { session_id: sessionId } })
      .then((r) => {
        setState(r);
        if (r.status === "paid") toast.success("Payment successful!");
      })
      .catch((e) => setState({ status: "error", message: e.message }));
  }, [sessionId]);

  if (state.status === "verifying")
    return (
      <div className="text-center">
        <span className="loading loading-spinner loading-lg text-primary" />
        <h1 className="mt-5 text-2xl font-semibold">Verifying your payment…</h1>
        <p className="mt-2 text-base-content/60">We&apos;re confirming the transaction with Stripe. Please don&apos;t close this page.</p>
      </div>
    );

  const ok = state.status === "paid" || state.status === "duplicate";
  return (
    <div className="card-surface w-full max-w-md p-8 text-center">
      {ok ? <CheckCircle2 className="mx-auto h-16 w-16 text-success" /> : <XCircle className="mx-auto h-16 w-16 text-error" />}
      <h1 className="mt-4 text-3xl font-semibold">{ok ? "Payment successful" : "Payment not completed"}</h1>
      <p className="mt-2 text-base-content/65">
        {ok
          ? `Thank you! Your booking for "${state.packageName}" is fully paid.`
          : state.message || "The payment could not be verified. You have not been charged twice. Please try again."}
      </p>
      {ok && (
        <dl className="mt-6 space-y-2 rounded-box bg-base-200/70 p-4 text-left text-sm">
          <div className="flex justify-between"><dt className="text-base-content/60">Transaction ID</dt><dd className="font-mono font-semibold">{state.transactionId}</dd></div>
          <div className="flex justify-between"><dt className="text-base-content/60">Amount paid</dt><dd className="font-semibold">{formatBDT(state.amount)}</dd></div>
        </dl>
      )}
      <div className="mt-6 flex flex-col gap-2">
        {state.bookingId && (
          <Link href={`/dashboard/customer/bookings/${state.bookingId}`} className="btn btn-primary">
            {ok ? "View booking & leave a review" : "Back to booking"}
          </Link>
        )}
        <Link href="/dashboard/customer/payments" className="btn btn-ghost">Payment history</Link>
      </div>
    </div>
  );
}

export default function PaymentSuccess() {
  return (
    <div className="bg-grain flex min-h-screen flex-col">
      <div className="container-x py-6"><Logo /></div>
      <div className="flex flex-1 items-center justify-center px-4 pb-16">
        <Suspense fallback={<span className="loading loading-spinner loading-lg text-primary" />}>
          <Verify />
        </Suspense>
      </div>
    </div>
  );
}
