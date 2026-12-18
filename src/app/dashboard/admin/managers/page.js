"use client";
import Link from "next/link";
import { useState } from "react";
import toast from "react-hot-toast";
import { ChefHat, Search, UserPlus, X } from "lucide-react";
import { useApi } from "@/lib/useApi";
import { api } from "@/lib/api";
import { formatBDT, formatDate } from "@/lib/utils";
import { FilterTabs } from "@/components/dashboard/BookingTable";
import { PageHeader } from "@/components/dashboard/Widgets";
import { Avatar } from "@/components/layout/Navbar";
import { StatusBadge } from "@/components/ui/Badges";
import { EmptyState, ErrorState, Spinner, TableSkeleton } from "@/components/ui/States";
import { useConfirm } from "@/components/ui/ConfirmDialog";

function AuthorizeModal({ onClose, onDone }) {
  const [f, setF] = useState({ email: "", businessName: "", phone: "", address: "" });
  const [loading, setLoading] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(f.email)) return toast.error("Enter a valid email");
    if (f.businessName.trim().length < 3) return toast.error("Business name is required");
    setLoading(true);
    try {
      const r = await api("/admin/managers/authorize", { method: "POST", auth: true, body: f });
      toast.success(r.message);
      onDone();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="modal modal-open" role="dialog" aria-modal="true">
      <form onSubmit={submit} className="modal-box space-y-4">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-xl font-semibold">Authorize a catering manager</h3>
            <p className="text-sm text-base-content/60">The caterer must already have a CaterPro account. Their role will be upgraded.</p>
          </div>
          <button type="button" className="btn btn-ghost btn-sm btn-square" onClick={onClose} aria-label="Close"><X className="h-5 w-5" /></button>
        </div>
        <input className="input w-full" type="email" placeholder="Account email *" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
        <input className="input w-full" placeholder="Business name *" value={f.businessName} onChange={(e) => setF({ ...f, businessName: e.target.value })} />
        <div className="grid gap-3 sm:grid-cols-2">
          <input className="input w-full" placeholder="Business phone" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} />
          <input className="input w-full" placeholder="Business address" value={f.address} onChange={(e) => setF({ ...f, address: e.target.value })} />
        </div>
        <div className="modal-action">
          <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" disabled={loading}>{loading && <span className="loading loading-spinner loading-sm" />} Authorize</button>
        </div>
      </form>
      <button className="modal-backdrop" onClick={onClose} aria-label="Close" />
    </div>
  );
}

function ManagerDrawer({ id, onClose }) {
  const { data, loading, error } = useApi(`/admin/managers/${id}`);
  return (
    <div className="fixed inset-0 z-50">
      <button className="absolute inset-0 bg-neutral/50" onClick={onClose} aria-label="Close" />
      <aside className="absolute inset-y-0 right-0 w-full max-w-xl overflow-y-auto bg-base-100 p-6 shadow-2xl">
        <div className="mb-6 flex items-center justify-between">
          <h3 className="text-xl font-semibold">Manager details</h3>
          <button className="btn btn-ghost btn-sm btn-square" onClick={onClose} aria-label="Close"><X className="h-5 w-5" /></button>
        </div>
        {loading ? <Spinner /> : error ? <p className="text-error">{error}</p> : data && (
          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <Avatar user={data} size="h-16 w-16" />
              <div>
                <p className="text-lg font-semibold">{data.business?.name || data.name}</p>
                <p className="text-sm text-base-content/60">{data.name} · {data.email}</p>
                <span className={`badge badge-sm mt-1 ${data.status === "inactive" ? "badge-error" : "badge-success"}`}>{data.status}</span>
              </div>
            </div>
            <dl className="grid grid-cols-2 gap-3 text-sm">
              <div><dt className="text-base-content/55">Phone</dt><dd>{data.business?.phone || data.phone || "—"}</dd></div>
              <div><dt className="text-base-content/55">Joined</dt><dd>{formatDate(data.createdAt)}</dd></div>
              <div className="col-span-2"><dt className="text-base-content/55">Address</dt><dd>{data.business?.address || "—"}</dd></div>
              <div className="col-span-2"><dt className="text-base-content/55">About</dt><dd>{data.business?.description || "—"}</dd></div>
            </dl>
            <div>
              <h4 className="mb-2 font-sans font-semibold">Packages ({data.packages.length})</h4>
              <ul className="space-y-2">
                {data.packages.map((p) => (
                  <li key={p._id} className="flex items-center gap-3 rounded-field border border-base-300 p-2 text-sm">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.image} alt="" className="h-10 w-10 rounded-md object-cover" />
                    <span className="flex-1 truncate">{p.name}</span>
                    <span className="font-semibold">{formatBDT(p.pricePerPerson)}</span>
                    <span className={`badge badge-xs ${p.visibility === "public" ? "badge-success" : "badge-ghost"}`}>{p.visibility}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="mb-2 font-sans font-semibold">Bookings ({data.bookings.length})</h4>
              <ul className="divide-y divide-base-200 text-sm">
                {data.bookings.map((b) => (
                  <li key={b._id}>
                    <Link href={`/dashboard/admin/bookings/${b._id}`} className="flex items-center gap-2 py-2 hover:opacity-80">
                      <span className="flex-1 truncate">{b.customerName} · {b.packageSnapshot?.name}</span>
                      <StatusBadge status={b.status} className="badge-xs" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}

export default function AdminManagers() {
  const [tab, setTab] = useState("managers");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const managers = useApi("/admin/managers", { search, status });
  const apps = useApi("/admin/applications", { status: "pending" });
  const [authorize, setAuthorize] = useState(false);
  const [detail, setDetail] = useState(null);
  const confirm = useConfirm();

  const setActive = async (m) => {
    const next = m.status === "inactive" ? "active" : "inactive";
    const ok = await confirm({
      title: `${next === "active" ? "Activate" : "Deactivate"} ${m.business?.name || m.name}?`,
      text: next === "inactive" ? "They won't be able to log in and their packages will be hidden from customers." : "Their account and packages will be restored.",
      confirmText: next === "active" ? "Activate" : "Deactivate",
      tone: next === "active" ? "primary" : "error",
    });
    if (!ok) return;
    try {
      const r = await api(`/admin/users/${m._id}/status`, { method: "PATCH", auth: true, body: { status: next } });
      toast.success(r.message);
      managers.reload();
    } catch (e) {
      toast.error(e.message);
    }
  };

  const review = async (a, action) => {
    const note = await confirm({
      title: `${action === "approve" ? "Approve" : "Reject"} ${a.business.name}?`,
      text: action === "approve" ? `${a.userName} will become a Catering Manager.` : "The applicant will be notified.",
      confirmText: action === "approve" ? "Approve" : "Reject",
      tone: action === "approve" ? "primary" : "error",
      input: { label: "Note (optional)" },
    });
    if (!note) return;
    try {
      const r = await api(`/admin/applications/${a._id}`, { method: "PATCH", auth: true, body: { action, note: note === true ? "" : note } });
      toast.success(r.message);
      apps.reload();
      managers.reload();
    } catch (e) {
      toast.error(e.message);
    }
  };

  const pendingCount = apps.data?.length || 0;

  return (
    <>
      <PageHeader
        title="Catering managers"
        text="Authorize caterers, review partner applications and control account access."
        action={<button className="btn btn-primary" onClick={() => setAuthorize(true)}><UserPlus className="h-4 w-4" /> Authorize manager</button>}
      />
      <FilterTabs value={tab} onChange={setTab} options={[["managers", "All managers"], ["applications", `Applications${pendingCount ? ` (${pendingCount})` : ""}`]]} />

      {tab === "managers" ? (
        <>
          <div className="mb-4 flex flex-col gap-3 sm:flex-row">
            <label className="input w-full sm:max-w-xs">
              <Search className="h-4 w-4 opacity-50" />
              <input type="search" placeholder="Name, email or business" value={search} onChange={(e) => setSearch(e.target.value)} />
            </label>
            <select className="select sm:w-44" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="all">All statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
          {managers.error ? (
            <ErrorState message={managers.error} onRetry={managers.reload} />
          ) : managers.loading && !managers.data ? (
            <div className="card-surface"><TableSkeleton /></div>
          ) : !managers.data?.length ? (
            <EmptyState icon={ChefHat} title="No managers found" />
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr><th>Manager</th><th>Business</th><th>Packages</th><th>Bookings</th><th className="text-right">Revenue</th><th>Status</th><th className="text-right">Actions</th></tr>
                </thead>
                <tbody>
                  {managers.data.map((m) => (
                    <tr key={m._id} className="hover:bg-base-200/40">
                      <td>
                        <div className="flex items-center gap-3">
                          <Avatar user={m} size="h-9 w-9" />
                          <div className="min-w-0"><p className="font-medium">{m.name}</p><p className="max-w-[200px] truncate text-xs text-base-content/55">{m.email}</p></div>
                        </div>
                      </td>
                      <td className="text-sm">{m.business?.name || "—"}</td>
                      <td>{m.packageCount}</td>
                      <td>{m.bookingCount}</td>
                      <td className="whitespace-nowrap text-right font-semibold">{formatBDT(m.revenue)}</td>
                      <td><span className={`badge badge-soft ${m.status === "inactive" ? "badge-error" : "badge-success"}`}>{m.status}</span></td>
                      <td className="text-right">
                        <div className="flex justify-end gap-1">
                          <button className="btn btn-ghost btn-xs text-primary" onClick={() => setDetail(m._id)}>View</button>
                          <button className={`btn btn-xs ${m.status === "inactive" ? "btn-success" : "btn-ghost text-error"}`} onClick={() => setActive(m)}>
                            {m.status === "inactive" ? "Activate" : "Deactivate"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      ) : apps.loading && !apps.data ? (
        <Spinner />
      ) : !apps.data?.length ? (
        <EmptyState icon={UserPlus} title="No pending applications" text="Partner applications submitted by customers appear here." />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {apps.data.map((a) => (
            <div key={a._id} className="card-surface p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-lg font-semibold">{a.business.name}</h3>
                  <p className="text-sm text-base-content/60">{a.userName} · {a.userEmail}</p>
                </div>
                <span className="text-xs text-base-content/50">{formatDate(a.createdAt)}</span>
              </div>
              <p className="mt-3 text-sm text-base-content/75">{a.business.description}</p>
              <p className="mt-2 text-xs text-base-content/60">{a.business.phone} · {a.business.address} · {a.business.experience || 0} yrs experience</p>
              <div className="mt-4 flex justify-end gap-2">
                <button className="btn btn-ghost btn-sm text-error" onClick={() => review(a, "reject")}>Reject</button>
                <button className="btn btn-primary btn-sm" onClick={() => review(a, "approve")}>Approve</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {authorize && <AuthorizeModal onClose={() => setAuthorize(false)} onDone={() => { setAuthorize(false); managers.reload(); }} />}
      {detail && <ManagerDrawer id={detail} onClose={() => setDetail(null)} />}
    </>
  );
}
