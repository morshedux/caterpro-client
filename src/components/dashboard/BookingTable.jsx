"use client";
import Link from "next/link";
import { ClipboardList } from "lucide-react";
import { formatBDT, formatDate } from "@/lib/utils";
import { PaymentBadge, StatusBadge } from "../ui/Badges";
import { EmptyState, TableSkeleton } from "../ui/States";

/**
 * Responsive bookings list: table on md+, stacked cards on phones.
 * columns: subset of ["customer", "manager", "package", "date", "guests", "amount", "status", "payment"]
 */
export default function BookingTable({ items, loading, base, columns, emptyText = "No bookings found.", actions }) {
  if (loading && !items) return <div className="card-surface"><TableSkeleton /></div>;
  if (!items?.length) return <EmptyState icon={ClipboardList} title="No bookings" text={emptyText} />;
  const has = (c) => columns.includes(c);
  return (
    <>
      <div className="table-wrap hidden md:block">
        <table className="table">
          <thead>
            <tr>
              {has("package") && <th>Package</th>}
              {has("customer") && <th>Customer</th>}
              {has("manager") && <th>Caterer</th>}
              {has("date") && <th>Event date</th>}
              {has("guests") && <th>Guests</th>}
              {has("amount") && <th className="text-right">Total</th>}
              {has("status") && <th>Status</th>}
              {has("payment") && <th>Payment</th>}
              <th className="text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            {items.map((b) => (
              <tr key={b._id} className={`hover:bg-base-200/40 ${loading ? "opacity-50" : ""}`}>
                {has("package") && (
                  <td>
                    <div className="flex items-center gap-3">
                      {b.packageSnapshot?.image && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={b.packageSnapshot.image} alt="" className="h-10 w-10 rounded-lg object-cover" />
                      )}
                      <div className="min-w-0">
                        <p className="max-w-[200px] truncate font-medium">{b.packageSnapshot?.name}</p>
                        <p className="text-xs text-base-content/50">{b.eventType}</p>
                      </div>
                    </div>
                  </td>
                )}
                {has("customer") && (
                  <td>
                    <p className="font-medium">{b.customerName}</p>
                    <p className="max-w-[180px] truncate text-xs text-base-content/50">{b.location}</p>
                  </td>
                )}
                {has("manager") && <td className="text-sm">{b.managerName}</td>}
                {has("date") && <td className="whitespace-nowrap text-sm">{formatDate(b.eventDate)}</td>}
                {has("guests") && <td className="text-sm">{b.guestCount}</td>}
                {has("amount") && <td className="whitespace-nowrap text-right font-semibold">{formatBDT(b.totalAmount)}</td>}
                {has("status") && <td><StatusBadge status={b.status} /></td>}
                {has("payment") && <td><PaymentBadge booking={b} /></td>}
                <td className="text-right">
                  <div className="flex justify-end gap-1">
                    {actions?.(b)}
                    <Link href={`${base}/${b._id}`} className="btn btn-ghost btn-xs text-primary">View</Link>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="space-y-3 md:hidden">
        {items.map((b) => (
          <div key={b._id} className="card-surface p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate font-semibold">{b.packageSnapshot?.name}</p>
                <p className="text-xs text-base-content/55">
                  {has("customer") ? b.customerName + " · " : ""}
                  {formatDate(b.eventDate)} · {b.guestCount} guests
                </p>
              </div>
              <p className="whitespace-nowrap font-semibold text-primary">{formatBDT(b.totalAmount)}</p>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <StatusBadge status={b.status} />
              <PaymentBadge booking={b} />
              <div className="ml-auto flex gap-1">
                {actions?.(b)}
                <Link href={`${base}/${b._id}`} className="btn btn-outline btn-primary btn-xs">View</Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

export function FilterTabs({ value, onChange, options }) {
  return (
    <div className="mb-5 flex gap-1 overflow-x-auto rounded-box border border-base-300/70 bg-white p-1">
      {options.map(([v, l]) => (
        <button
          key={v}
          onClick={() => onChange(v)}
          className={`whitespace-nowrap rounded-field px-3.5 py-2 text-sm font-medium transition ${
            value === v ? "bg-primary text-primary-content" : "text-base-content/65 hover:bg-base-200"
          }`}
        >
          {l}
        </button>
      ))}
    </div>
  );
}
