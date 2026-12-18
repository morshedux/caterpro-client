"use client";
import Link from "next/link";
import { Boxes, CalendarCheck2, CheckCircle2, ClipboardList, Hourglass, Receipt, Wallet } from "lucide-react";
import { useApi } from "@/lib/useApi";
import { formatBDT, formatDate } from "@/lib/utils";
import { BarsChart, ChartCard, PageHeader, RevenueChart, StatCard, StatusPie } from "@/components/dashboard/Widgets";
import { StatusBadge } from "@/components/ui/Badges";
import { ErrorState } from "@/components/ui/States";

export default function ManagerOverview() {
  const { data, error, loading, reload } = useApi("/stats/manager");
  if (error) return <ErrorState message={error} onRetry={reload} />;
  const c = data?.cards || {};
  return (
    <div className="space-y-6">
      <PageHeader
        title="Business overview"
        text="Live numbers from your bookings and payments."
        action={<Link href="/dashboard/manager/bookings" className="btn btn-primary">Review requests {c.pending ? `(${c.pending})` : ""}</Link>}
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard icon={Boxes} label="Total catering packages" value={c.packages} loading={loading} />
        <StatCard icon={ClipboardList} label="Total booking requests" value={c.totalRequests} hint={`${c.pending || 0} awaiting response`} tone="warning" loading={loading} />
        <StatCard icon={CalendarCheck2} label="Confirmed bookings" value={c.confirmed} hint="Confirmed, preparing or in progress" tone="info" loading={loading} />
        <StatCard icon={CheckCircle2} label="Completed events" value={c.completed} tone="success" loading={loading} />
        <StatCard icon={Wallet} label="Total revenue" value={formatBDT(c.revenue)} tone="secondary" loading={loading} />
        <StatCard icon={Hourglass} label="Completed, awaiting payment" value={c.awaitingPayment} hint={`${formatBDT(c.pendingAmount)} pending`} tone="accent" loading={loading} />
      </div>

      <div className="card-surface grid gap-4 p-5 sm:grid-cols-2">
        <h3 className="font-sans font-semibold sm:col-span-2">Payment & revenue overview</h3>
        <div className="rounded-box bg-success/5 p-4">
          <p className="text-sm text-base-content/60">Total revenue received</p>
          <p className="font-display text-3xl font-semibold text-success">{formatBDT(c.revenue)}</p>
        </div>
        <div className="rounded-box bg-info/5 p-4">
          <p className="flex items-center gap-1.5 text-sm text-base-content/60"><Receipt className="h-4 w-4" /> Successful transactions</p>
          <p className="font-display text-3xl font-semibold text-info">{c.successfulTransactions || 0}</p>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <ChartCard title="Monthly revenue" subtitle="Verified payments, last 6 months">
          <RevenueChart data={data?.monthly} />
        </ChartCard>
        <ChartCard title="Booking status distribution">
          <StatusPie data={data?.distribution} />
        </ChartCard>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <ChartCard title="Most popular packages" subtitle="By number of bookings">
          <BarsChart data={data?.popular} dataKey="bookings" color="#b4441e" />
        </ChartCard>
        <ChartCard title="Upcoming events">
          {!data?.upcoming?.length ? (
            <p className="py-16 text-center text-sm text-base-content/50">No upcoming events</p>
          ) : (
            <ul className="divide-y divide-base-200">
              {data.upcoming.map((e) => (
                <li key={e._id}>
                  <Link href={`/dashboard/manager/bookings/${e._id}`} className="flex items-center gap-3 py-3 hover:opacity-80">
                    <div className="w-14 shrink-0 rounded-field bg-primary/10 py-1.5 text-center text-primary">
                      <p className="text-[10px] font-semibold uppercase">{formatDate(e.eventDate, { day: undefined, year: undefined, month: "short" })}</p>
                      <p className="font-display text-xl font-semibold leading-none">{new Date(e.eventDate).getDate()}</p>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{e.packageSnapshot?.name}</p>
                      <p className="truncate text-xs text-base-content/55">{e.customerName} · {e.guestCount} guests · {e.location}</p>
                    </div>
                    <StatusBadge status={e.status} className="badge-sm" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </ChartCard>
      </div>

      {data?.awaiting?.length > 0 && (
        <ChartCard title="Completed bookings awaiting payment">
          <ul className="divide-y divide-base-200 text-sm">
            {data.awaiting.map((b) => (
              <li key={b._id} className="flex items-center justify-between gap-3 py-2.5">
                <span className="min-w-0 truncate">{b.customerName} · {b.packageSnapshot?.name}</span>
                <span className="whitespace-nowrap font-semibold">{formatBDT(b.totalAmount)}</span>
              </li>
            ))}
          </ul>
        </ChartCard>
      )}
    </div>
  );
}
