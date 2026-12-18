"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Boxes, Search, Star, X } from "lucide-react";
import { useApi } from "@/lib/useApi";
import { api } from "@/lib/api";
import { categoryLabel, formatBDT } from "@/lib/utils";
import { PageHeader } from "@/components/dashboard/Widgets";
import PackageForm from "@/components/dashboard/PackageForm";
import { MenuGrid } from "@/components/PackageDetails";
import Pagination from "@/components/ui/Pagination";
import { EmptyState, ErrorState, TableSkeleton } from "@/components/ui/States";
import { useConfirm } from "@/components/ui/ConfirmDialog";

export default function AdminPackages() {
  const [q, setQ] = useState({ search: "", category: "all", visibility: "all", managerId: "all", page: 1 });
  const { data, error, loading, reload } = useApi("/admin/packages", q);
  const [cats, setCats] = useState([]);
  const [managers, setManagers] = useState([]);
  const [view, setView] = useState(null);
  const [editing, setEditing] = useState(null);
  const confirm = useConfirm();
  const set = (patch) => setQ((s) => ({ ...s, ...patch, page: patch.page || 1 }));

  useEffect(() => {
    api("/categories").then(setCats).catch(() => {});
    api("/admin/managers", { auth: true }).then(setManagers).catch(() => {});
  }, []);

  const patchVis = async (p, body, msg) => {
    if (body.visibility === "hidden") {
      const note = await confirm({ title: `Hide "${p.name}"?`, text: "Customers won't see or book it. The manager is notified.", confirmText: "Hide package", input: { label: "Reason (sent to manager)" } });
      if (!note) return;
      body.note = note === true ? "" : note;
    }
    try {
      await api(`/admin/packages/${p._id}/visibility`, { method: "PATCH", auth: true, body });
      toast.success(msg);
      reload();
    } catch (e) {
      toast.error(e.message);
    }
  };

  const remove = async (p) => {
    const ok = await confirm({ title: `Remove "${p.name}"?`, text: "Packages with booking history are archived to protect records.", confirmText: "Remove package" });
    if (!ok) return;
    try {
      const r = await api(`/packages/${p._id}`, { method: "DELETE", auth: true });
      toast.success(r.archived ? "Package archived" : "Package removed");
      reload();
    } catch (e) {
      toast.error(e.message);
    }
  };

  return (
    <>
      <PageHeader title="All catering packages" text="Moderate listings across the platform." />
      <div className="mb-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <label className="input w-full">
          <Search className="h-4 w-4 opacity-50" />
          <input type="search" placeholder="Search packages" value={q.search} onChange={(e) => set({ search: e.target.value })} />
        </label>
        <select className="select w-full" value={q.category} onChange={(e) => set({ category: e.target.value })}>
          <option value="all">All categories</option>
          {cats.map((c) => <option key={c._id} value={c.slug}>{c.name}</option>)}
        </select>
        <select className="select w-full" value={q.managerId} onChange={(e) => set({ managerId: e.target.value })}>
          <option value="all">All managers</option>
          {managers.map((m) => <option key={m._id} value={m._id}>{m.business?.name || m.name}</option>)}
        </select>
        <select className="select w-full" value={q.visibility} onChange={(e) => set({ visibility: e.target.value })}>
          <option value="all">Any visibility</option>
          <option value="public">Public</option>
          <option value="hidden">Hidden</option>
        </select>
      </div>
      {error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : loading && !data ? (
        <div className="card-surface"><TableSkeleton /></div>
      ) : !data?.items?.length ? (
        <EmptyState icon={Boxes} title="No packages found" />
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Package</th><th>Manager</th><th>Category</th><th className="text-right">Price</th><th>Visibility</th><th>Featured</th><th className="text-right">Actions</th></tr></thead>
            <tbody>
              {data.items.map((p) => (
                <tr key={p._id} className="hover:bg-base-200/40">
                  <td>
                    <div className="flex items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={p.image} alt="" className="h-10 w-14 rounded-md object-cover" />
                      <div className="min-w-0"><p className="max-w-[220px] truncate font-medium">{p.name}</p><p className="text-xs text-base-content/55">{p.menuItems?.length} menu items · min {p.minGuests}</p></div>
                    </div>
                  </td>
                  <td className="text-sm">{p.managerName}</td>
                  <td className="text-sm">{categoryLabel(p.category)}</td>
                  <td className="whitespace-nowrap text-right font-semibold">{formatBDT(p.pricePerPerson)}</td>
                  <td>
                    <input
                      type="checkbox"
                      className="toggle toggle-sm toggle-success"
                      checked={p.visibility === "public"}
                      onChange={() => patchVis(p, { visibility: p.visibility === "public" ? "hidden" : "public" }, "Visibility updated")}
                      aria-label="Visible to customers"
                    />
                  </td>
                  <td>
                    <button onClick={() => patchVis(p, { featured: !p.featured }, p.featured ? "Removed from featured" : "Featured on home page")} aria-label="Toggle featured">
                      <Star className={`h-5 w-5 ${p.featured ? "fill-accent text-accent" : "text-base-300"}`} />
                    </button>
                  </td>
                  <td className="text-right">
                    <div className="flex justify-end gap-1">
                      <button className="btn btn-ghost btn-xs text-primary" onClick={() => setView(p)}>View</button>
                      <button className="btn btn-ghost btn-xs" onClick={() => setEditing(p)}>Edit</button>
                      <button className="btn btn-ghost btn-xs text-error" onClick={() => remove(p)}>Remove</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pagination page={q.page} totalPages={data?.totalPages} onChange={(page) => set({ page })} />

      {view && (
        <div className="modal modal-open" role="dialog" aria-modal="true">
          <div className="modal-box w-11/12 max-w-3xl">
            <div className="mb-4 flex items-start justify-between gap-4">
              <div>
                <h3 className="text-xl font-semibold">{view.name}</h3>
                <p className="text-sm text-base-content/60">{view.managerName} · {formatBDT(view.pricePerPerson)}/person · min {view.minGuests} guests</p>
              </div>
              <button className="btn btn-ghost btn-sm btn-square" onClick={() => setView(null)} aria-label="Close"><X className="h-5 w-5" /></button>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={view.image} alt="" className="mb-4 aspect-[16/7] w-full rounded-box object-cover" />
            <p className="mb-6 text-sm text-base-content/75">{view.description}</p>
            <MenuGrid items={view.menuItems} />
            <div className="modal-action"><Link href={`/packages/${view._id}`} className="btn btn-outline btn-sm">Open public page</Link></div>
          </div>
          <button className="modal-backdrop" onClick={() => setView(null)} aria-label="Close" />
        </div>
      )}
      {editing && <PackageForm admin initial={editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); reload(); }} />}
    </>
  );
}
