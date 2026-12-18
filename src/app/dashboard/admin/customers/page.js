"use client";
import Link from "next/link";
import { useState } from "react";
import toast from "react-hot-toast";
import { Search, Users, X } from "lucide-react";
import { useApi } from "@/lib/useApi";
import { api } from "@/lib/api";
import { formatBDT, formatDate } from "@/lib/utils";
import { PageHeader } from "@/components/dashboard/Widgets";
import { Avatar } from "@/components/layout/Navbar";
import { StatusBadge } from "@/components/ui/Badges";
import Pagination from "@/components/ui/Pagination";
import { EmptyState, ErrorState, Spinner, TableSkeleton } from "@/components/ui/States";
import { useConfirm } from "@/components/ui/ConfirmDialog";

function CustomerDrawer({ id, onClose }) {
  const { data, loading, error } = useApi(`/admin/users/${id}`);
  return (
    <div className="fixed inset-0 z-50">
      <button className="absolute inset-0 bg-neutral/50" onClick={onClose} aria-label="Close" />
      <aside className="absolute inset-y-0 right-0 w-full max-w-lg overflow-y-auto bg-base-100 p-6 shadow-2xl">
        <div className="mb-6 flex items-center justify-between">
          <h3 className="text-xl font-semibold">Customer information</h3>
          <button className="btn btn-ghost btn-sm btn-square" onClick={onClose} aria-label="Close"><X className="h-5 w-5" /></button>
        </div>
        {loading ? <Spinner /> : error ? <p className="text-error">{error}</p> : data && (
          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <Avatar user={data} size="h-16 w-16" />
              <div>
                <p className="text-lg font-semibold">{data.name}</p>
                <p className="text-sm text-base-content/60">{data.email}</p>
                <span className="badge badge-sm badge-soft badge-primary mt-1 capitalize">{data.role}</span>
              </div>
            </div>
            <dl className="grid grid-cols-2 gap-3 text-sm">
              <div><dt className="text-base-content/55">Phone</dt><dd>{data.phone || "—"}</dd></div>
              <div><dt className="text-base-content/55">Joined</dt><dd>{formatDate(data.createdAt)}</dd></div>
              <div className="col-span-2"><dt className="text-base-content/55">Address</dt><dd>{data.address || "—"}</dd></div>
            </dl>
            <div>
              <h4 className="mb-2 font-sans font-semibold">Bookings ({data.bookings.length})</h4>
              {!data.bookings.length ? <p className="text-sm text-base-content/55">No bookings yet.</p> : (
                <ul className="divide-y divide-base-200 text-sm">
                  {data.bookings.map((b) => (
                    <li key={b._id}>
                      <Link href={`/dashboard/admin/bookings/${b._id}`} className="flex items-center gap-2 py-2 hover:opacity-80">
                        <span className="flex-1 truncate">{b.packageSnapshot?.name}</span>
                        <span className="text-xs">{formatBDT(b.totalAmount)}</span>
                        <StatusBadge status={b.status} className="badge-xs" />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}

export default function AdminCustomers() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const { data, error, loading, reload } = useApi("/admin/customers", { search, page });
  const [detail, setDetail] = useState(null);
  const confirm = useConfirm();

  const changeRole = async (u, role) => {
    if (!role) return;
    const ok = await confirm({
      title: `Make ${u.name} ${role === "admin" ? "an Admin" : "a Catering Manager"}?`,
      text: role === "admin" ? "Admins have full control over the platform." : "They will get a manager dashboard to publish packages.",
      confirmText: "Change role",
      tone: role === "admin" ? "error" : "primary",
    });
    if (!ok) return;
    try {
      const r = await api(`/admin/users/${u._id}/role`, { method: "PATCH", auth: true, body: { role } });
      toast.success(r.message);
      reload();
    } catch (e) {
      toast.error(e.message);
    }
  };

  return (
    <>
      <PageHeader title="Customers" text="All registered customers. Search, inspect and promote accounts." />
      <label className="input mb-5 w-full sm:max-w-sm">
        <Search className="h-4 w-4 opacity-50" />
        <input type="search" placeholder="Search by name or email" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
      </label>
      {error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : loading && !data ? (
        <div className="card-surface"><TableSkeleton /></div>
      ) : !data?.items?.length ? (
        <EmptyState icon={Users} title="No customers found" />
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Customer</th><th>Phone</th><th>Bookings</th><th className="text-right">Total spent</th><th>Joined</th><th>Change role</th><th /></tr></thead>
            <tbody>
              {data.items.map((u) => (
                <tr key={u._id} className="hover:bg-base-200/40">
                  <td>
                    <div className="flex items-center gap-3">
                      <Avatar user={u} size="h-9 w-9" />
                      <div className="min-w-0"><p className="font-medium">{u.name}</p><p className="max-w-[220px] truncate text-xs text-base-content/55">{u.email}</p></div>
                    </div>
                  </td>
                  <td className="text-sm">{u.phone || "—"}</td>
                  <td>{u.bookingCount}</td>
                  <td className="whitespace-nowrap text-right font-semibold">{formatBDT(u.totalSpent)}</td>
                  <td className="whitespace-nowrap text-sm">{formatDate(u.createdAt)}</td>
                  <td>
                    <select className="select select-sm w-36" value="" onChange={(e) => changeRole(u, e.target.value)} aria-label="Change role">
                      <option value="">Customer</option>
                      <option value="manager">→ Manager</option>
                      <option value="admin">→ Admin</option>
                    </select>
                  </td>
                  <td className="text-right"><button className="btn btn-ghost btn-xs text-primary" onClick={() => setDetail(u._id)}>View</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pagination page={page} totalPages={data?.totalPages} onChange={setPage} />
      {detail && <CustomerDrawer id={detail} onClose={() => setDetail(null)} />}
    </>
  );
}
