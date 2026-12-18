"use client";
import Link from "next/link";
import { useState } from "react";
import toast from "react-hot-toast";
import { Boxes, Eye, EyeOff, Pencil, Plus, Search, Trash2, UtensilsCrossed, X } from "lucide-react";
import { useApi } from "@/lib/useApi";
import { api } from "@/lib/api";
import { categoryLabel, formatBDT } from "@/lib/utils";
import { PageHeader } from "@/components/dashboard/Widgets";
import PackageForm from "@/components/dashboard/PackageForm";
import { MenuGrid } from "@/components/PackageDetails";
import { CardSkeleton, EmptyState, ErrorState } from "@/components/ui/States";
import { useConfirm } from "@/components/ui/ConfirmDialog";

export default function ManagerPackages() {
  const [search, setSearch] = useState("");
  const { data, error, loading, reload } = useApi("/manager/packages", { search });
  const [editing, setEditing] = useState(null); // null | {} | pkg
  const [menuOf, setMenuOf] = useState(null);
  const confirm = useConfirm();

  const edit = async (p) => {
    try {
      setEditing(await api(`/packages/${p._id}`));
    } catch (e) {
      toast.error(e.message);
    }
  };
  const showMenu = async (p) => {
    try {
      setMenuOf(await api(`/packages/${p._id}`));
    } catch (e) {
      toast.error(e.message);
    }
  };

  const remove = async (p) => {
    const ok = await confirm({
      title: `Delete "${p.name}"?`,
      text:
        p.bookingCount > 0
          ? "This package has booking history. It will be archived (hidden) so past bookings keep their records."
          : "This package will be permanently deleted.",
      confirmText: "Delete package",
    });
    if (!ok) return;
    try {
      const r = await api(`/packages/${p._id}`, { method: "DELETE", auth: true });
      toast.success(r.archived ? "Package archived" : "Package deleted");
      reload();
    } catch (e) {
      toast.error(e.message);
    }
  };

  const toggleVisibility = async (p) => {
    try {
      await api(`/packages/${p._id}`, { method: "PATCH", auth: true, body: { visibility: p.visibility === "public" ? "hidden" : "public" } });
      toast.success(p.visibility === "public" ? "Package hidden from customers" : "Package is now public");
      reload();
    } catch (e) {
      toast.error(e.message);
    }
  };

  return (
    <>
      <PageHeader
        title="My catering packages"
        text="Create packages with their full menus. Prices are fixed per person."
        action={
          <button onClick={() => setEditing({})} className="btn btn-primary">
            <Plus className="h-4 w-4" /> New package
          </button>
        }
      />
      <label className="input mb-5 w-full sm:max-w-sm">
        <Search className="h-4 w-4 opacity-50" />
        <input type="search" placeholder="Search my packages…" value={search} onChange={(e) => setSearch(e.target.value)} />
      </label>

      {error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : loading && !data ? (
        <div className="grid gap-5 md:grid-cols-2 2xl:grid-cols-3"><CardSkeleton count={3} /></div>
      ) : !data?.length ? (
        <EmptyState
          icon={Boxes}
          title={search ? "No packages match" : "No packages yet"}
          text="Create your first package with its menu to start receiving booking requests."
          action={<button onClick={() => setEditing({})} className="btn btn-primary btn-sm"><Plus className="h-4 w-4" /> Create package</button>}
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 2xl:grid-cols-3">
          {data.map((p) => (
            <article key={p._id} className="card-surface flex h-full flex-col overflow-hidden">
              <div className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.image} alt={p.name} className="aspect-[16/9] w-full object-cover" />
                <span className={`badge absolute left-3 top-3 border-0 ${p.visibility === "public" ? "badge-success" : "badge-neutral"}`}>
                  {p.visibility === "public" ? "Available" : p.hiddenByAdmin ? "Hidden by admin" : "Hidden"}
                </span>
              </div>
              <div className="flex flex-1 flex-col p-5">
                <p className="text-xs text-base-content/55">{categoryLabel(p.category)}</p>
                <h3 className="line-clamp-1 text-lg font-semibold">{p.name}</h3>
                <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
                  <div className="rounded-field bg-base-200/70 p-2"><p className="font-semibold text-primary">{formatBDT(p.pricePerPerson)}</p><p className="text-base-content/55">per person</p></div>
                  <div className="rounded-field bg-base-200/70 p-2"><p className="font-semibold">{p.minGuests}</p><p className="text-base-content/55">min guests</p></div>
                  <div className="rounded-field bg-base-200/70 p-2"><p className="font-semibold">{p.menuItems?.length}</p><p className="text-base-content/55">menu items</p></div>
                </div>
                <p className="mt-3 text-xs text-base-content/60">
                  {p.bookingCount} booking{p.bookingCount === 1 ? "" : "s"} · {p.activeBookings} active
                </p>
                <div className="mt-auto flex flex-wrap gap-1 pt-4">
                  <button onClick={() => showMenu(p)} className="btn btn-ghost btn-xs"><UtensilsCrossed className="h-3.5 w-3.5" /> Menu</button>
                  <button onClick={() => edit(p)} className="btn btn-ghost btn-xs"><Pencil className="h-3.5 w-3.5" /> Edit</button>
                  <button onClick={() => toggleVisibility(p)} className="btn btn-ghost btn-xs" disabled={p.hiddenByAdmin}>
                    {p.visibility === "public" ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    {p.visibility === "public" ? "Hide" : "Publish"}
                  </button>
                  <button onClick={() => remove(p)} className="btn btn-ghost btn-xs text-error"><Trash2 className="h-3.5 w-3.5" /> Delete</button>
                  <Link href={`/packages/${p._id}`} className="btn btn-ghost btn-xs ml-auto text-primary">Preview</Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {editing && (
        <PackageForm
          initial={editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            reload();
          }}
        />
      )}

      {menuOf && (
        <div className="modal modal-open" role="dialog" aria-modal="true">
          <div className="modal-box w-11/12 max-w-3xl">
            <div className="mb-4 flex items-start justify-between">
              <h3 className="text-xl font-semibold">{menuOf.name}: menu</h3>
              <button className="btn btn-ghost btn-sm btn-square" onClick={() => setMenuOf(null)} aria-label="Close"><X className="h-5 w-5" /></button>
            </div>
            <MenuGrid items={menuOf.menuItems} />
          </div>
          <button className="modal-backdrop" onClick={() => setMenuOf(null)} aria-label="Close" />
        </div>
      )}
    </>
  );
}
