"use client";
import Link from "next/link";
import { AlertOctagon, Boxes, CheckCircle2, ChefHat, ClipboardList, Hourglass, Users, Wallet } from "lucide-react";
import { useApi } from "@/lib/useApi";
import { formatBDT, formatDate } from "@/lib/utils";
import { BarsChart, ChartCard, PageHeader, RevenueChart, StatCard, StatusPie } from "@/components/dashboard/Widgets";
import { PaymentBadge, StatusBadge } from "@/components/ui/Badges";
import { ErrorState } from "@/components/ui/States";

export default function AdminOverview() {
  const { data, error, loading, reload } = useApi("/stats/admin");
  if (error) return <ErrorState message={error} onRetry={reload} />;
  const c = data?.cards || {};
  return (
    <div className="space-y-6">
      <PageHeader title="Platform overview" text="Platform-wide statistics, calculated with MongoDB aggregation pipelines." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard icon={Users} label="Registered customers" value={c.customers} loading={loading} />
        <StatCard icon={ChefHat} label="Catering managers" value={c.managers} tone="secondary" loading={loading} />
        <StatCard icon={Boxes} label="Catering packages" value={c.packages} tone="accent" loading={loading} />
        <StatCard icon={ClipboardList} label="Total bookings" value={c.bookings} tone="info" loading={loading} />
        <StatCard icon={CheckCircle2} label="Completed events" value={c.completedEvents} tone="success" loading={loading} />
        <StatCard icon={Wallet} label="Total revenue received" value={formatBDT(c.revenue)} hint={`${c.successfulTransactions || 0} successful transactions`} tone="primary" loading={loading} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Link href="/dashboard/admin/bookings?status=awaiting_payment" className="card-surface flex items-center gap-4 p-5 transition hover:shadow-lift">
          <Hourglass className="h-8 w-8 text-warning" />
          <div>
            <p className="font-semibold">{c.awaitingPayment || 0} completed bookings awaiting payment</p>
            <p className="text-sm text-base-content/60">{formatBDT(c.awaitingAmount)} outstanding</p>
          </div>
        </Link>
        <Link href="/dashboard/admin/bookings?issue=open" className="card-surface flex items-center gap-4 p-5 transition hover:shadow-lift">
          <AlertOctagon className="h-8 w-8 text-error" />
          <div>
            <p className="font-semibold">{c.openIssues || 0} reported booking issues</p>
            <p className="text-sm text-base-content/60">Review and resolve customer or caterer reports</p>
          </div>
        </Link>
      </div>
      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <ChartCard title="Monthly platform revenue" subtitle="Verified payments, last 6 months"><RevenueChart data={data?.monthly} /></ChartCard>
        <ChartCard title="Booking status distribution"><StatusPie data={data?.distribution} /></ChartCard>
      </div>
      <div className="grid gap-6 xl:grid-cols-2">
        <ChartCard title="Bookings per catering manager"><BarsChart data={data?.perManager} dataKey="bookings" color="#2f4a34" /></ChartCard>
        <ChartCard title="Most popular packages"><BarsChart data={data?.popular} dataKey="bookings" color="#b4441e" /></ChartCard>
      </div>
      <div className="grid gap-6 xl:grid-cols-2">
        <ChartCard title="Recent bookings">
          <ul className="divide-y divide-base-200 text-sm">
            {(data?.recent || []).map((b) => (
              <li key={b._id}>
                <Link href={`/dashboard/admin/bookings/${b._id}`} className="flex items-center gap-3 py-2.5 hover:opacity-80">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{b.packageSnapshot?.name}</p>
                    <p className="text-xs text-base-content/55">{b.customerName} · {formatDate(b.eventDate)}</p>
                  </div>
                  <StatusBadge status={b.status} className="badge-sm" />
                </Link>
              </li>
            ))}
          </ul>
        </ChartCard>
        <ChartCard title="Completed bookings awaiting payment">
          {!data?.awaiting?.length ? (
            <p className="py-14 text-center text-sm text-base-content/50">No outstanding payments</p>
          ) : (
            <ul className="divide-y divide-base-200 text-sm">
              {data.awaiting.map((b) => (
                <li key={b._id} className="flex items-center justify-between gap-3 py-2.5">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{b.customerName} → {b.managerName}</p>
                    <p className="truncate text-xs text-base-content/55">{b.packageSnapshot?.name}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">{formatBDT(b.totalAmount)}</p>
                    <PaymentBadge status="awaiting" className="badge-xs" />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </ChartCard>
      </div>
    </div>
  );
}
