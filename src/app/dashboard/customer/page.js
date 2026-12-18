"use client";
import Link from "next/link";
import { CalendarCheck2, CheckCircle2, ClipboardList, Hourglass, Search, Wallet } from "lucide-react";
import { useApi } from "@/lib/useApi";
import { useSession } from "@/lib/auth-client";
import { formatBDT } from "@/lib/utils";
import { ChartCard, StatCard, StatusPie } from "@/components/dashboard/Widgets";
import BookingTable from "@/components/dashboard/BookingTable";
import { ErrorState } from "@/components/ui/States";

export default function CustomerOverview() {
  const { data: session } = useSession();
  const { data, error, loading, reload } = useApi("/stats/customer");
  if (error) return <ErrorState message={error} onRetry={reload} />;
  const c = data?.cards || {};
  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-box bg-neutral p-6 text-neutral-content sm:p-8">
        <div className="bg-grain absolute inset-0 opacity-20" />
        <div className="relative flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm text-accent">Welcome back</p>
            <h2 className="text-2xl font-semibold sm:text-3xl">{session?.user?.name?.split(" ")[0]}, planning another event?</h2>
            {c.awaitingPayment > 0 && (
              <p className="mt-2 text-sm text-neutral-content/75">
                You have <b className="text-accent">{c.awaitingPayment}</b> completed event{c.awaitingPayment > 1 ? "s" : ""} awaiting payment.
              </p>
            )}
          </div>
          <Link href="/dashboard/customer/packages" className="btn btn-accent">
            <Search className="h-4 w-4" /> Explore packages
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5">
        <StatCard icon={ClipboardList} label="Total bookings" value={c.total} loading={loading} />
        <StatCard icon={Hourglass} label="Pending requests" value={c.pending} tone="warning" loading={loading} />
        <StatCard icon={CalendarCheck2} label="Confirmed bookings" value={c.confirmed} tone="info" loading={loading} />
        <StatCard icon={CheckCircle2} label="Completed events" value={c.completed} tone="success" loading={loading} />
        <StatCard icon={Wallet} label="Total amount paid" value={formatBDT(c.totalPaid)} hint={`${c.payments || 0} payments`} tone="secondary" loading={loading} />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <div>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-sans text-base font-semibold">Recent bookings</h3>
            <Link href="/dashboard/customer/bookings" className="text-sm font-semibold text-primary hover:underline">View all</Link>
          </div>
          <BookingTable
            items={data?.recent}
            loading={loading}
            base="/dashboard/customer/bookings"
            columns={["package", "date", "amount", "status", "payment"]}
            emptyText="You haven't booked any catering yet. Explore packages to get started!"
          />
        </div>
        <ChartCard title="Booking status" subtitle="All your requests">
          <StatusPie data={data?.distribution} />
        </ChartCard>
      </div>
    </div>
  );
}
