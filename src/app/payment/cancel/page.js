"use client";
import Link from "next/link";
import { Suspense, useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { CircleSlash } from "lucide-react";
import Logo from "@/components/ui/Logo";
import { api } from "@/lib/api";

function Cancelled() {
  const sp = useSearchParams();
  const booking = sp.get("booking");
  const tx = sp.get("tx");
  const sent = useRef(false);
  useEffect(() => {
    if (sent.current || !tx) return;
    sent.current = true;
    api("/payments/cancel", { method: "POST", auth: true, body: { transactionId: tx } }).catch(() => {});
  }, [tx]);
  return (
    <div className="card-surface w-full max-w-md p-8 text-center">
      <CircleSlash className="mx-auto h-16 w-16 text-warning" />
      <h1 className="mt-4 text-3xl font-semibold">Payment cancelled</h1>
      <p className="mt-2 text-base-content/65">No money was taken. Your booking is still awaiting payment, and you can pay whenever you&apos;re ready.</p>
      <div className="mt-6 flex flex-col gap-2">
        {booking && <Link href={`/dashboard/customer/bookings/${booking}`} className="btn btn-primary">Back to booking</Link>}
        <Link href="/dashboard/customer" className="btn btn-ghost">Go to dashboard</Link>
      </div>
    </div>
  );
}

export default function PaymentCancel() {
  return (
    <div className="bg-grain flex min-h-screen flex-col">
      <div className="container-x py-6"><Logo /></div>
      <div className="flex flex-1 items-center justify-center px-4 pb-16">
        <Suspense fallback={null}>
          <Cancelled />
        </Suspense>
      </div>
    </div>
  );
}
