"use client";
import { useState } from "react";
import toast from "react-hot-toast";
import { Pencil, Plus, Tags, Trash2, X } from "lucide-react";
import { useApi } from "@/lib/useApi";
import { api } from "@/lib/api";
import { PageHeader } from "@/components/dashboard/Widgets";
import ImageInput from "@/components/ui/ImageInput";
import { CardSkeleton, EmptyState, ErrorState } from "@/components/ui/States";
import { useConfirm } from "@/components/ui/ConfirmDialog";

function CategoryModal({ initial, onClose, onSaved }) {
  const [f, setF] = useState({ name: initial?.name || "", description: initial?.description || "", image: initial?.image || "" });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    const er = {};
    if (f.name.trim().length < 3) er.name = "At least 3 characters";
    if (f.description.trim().length < 10) er.description = "At least 10 characters";
    if (!/^https?:\/\//.test(f.image)) er.image = "Image URL required";
    setErrors(er);
    if (Object.keys(er).length) return;
    setLoading(true);
    try {
      await api(initial?._id ? `/categories/${initial._id}` : "/categories", { method: initial?._id ? "PATCH" : "POST", auth: true, body: f });
      toast.success(initial?._id ? "Category updated" : "Category created");
      onSaved();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="modal modal-open" role="dialog" aria-modal="true">
      <form onSubmit={submit} className="modal-box space-y-4" noValidate>
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-semibold">{initial?._id ? "Edit category" : "New category"}</h3>
          <button type="button" className="btn btn-ghost btn-sm btn-square" onClick={onClose} aria-label="Close"><X className="h-5 w-5" /></button>
        </div>
        <label className="block">
          <span className="mb-1 block text-sm font-medium">Name *</span>
          <input className={`input w-full ${errors.name ? "input-error" : ""}`} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="e.g. Wedding Catering" />
          {errors.name && <p className="mt-1 text-xs text-error">{errors.name}</p>}
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-medium">Description *</span>
          <textarea rows={3} className={`textarea w-full ${errors.description ? "textarea-error" : ""}`} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} />
          {errors.description && <p className="mt-1 text-xs text-error">{errors.description}</p>}
        </label>
        <ImageInput label="Category image" required value={f.image} onChange={(v) => setF({ ...f, image: v })} error={errors.image} />
        <div className="modal-action">
          <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" disabled={loading}>{loading && <span className="loading loading-spinner loading-sm" />} Save</button>
        </div>
      </form>
      <button className="modal-backdrop" onClick={onClose} aria-label="Close" />
    </div>
  );
}

export default function AdminCategories() {
  const { data, error, loading, reload } = useApi("/categories", null, { auth: false });
  const [editing, setEditing] = useState(null);
  const confirm = useConfirm();

  const remove = async (c) => {
    const ok = await confirm({ title: `Delete "${c.name}"?`, text: c.packageCount ? `${c.packageCount} package(s) use this category. Reassign them first.` : "This cannot be undone.", confirmText: "Delete" });
    if (!ok) return;
    try {
      await api(`/categories/${c._id}`, { method: "DELETE", auth: true });
      toast.success("Category deleted");
      reload();
    } catch (e) {
      toast.error(e.message);
    }
  };

  return (
    <>
      <PageHeader title="Catering categories" text="Occasions customers can browse by." action={<button className="btn btn-primary" onClick={() => setEditing({})}><Plus className="h-4 w-4" /> New category</button>} />
      {error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : loading && !data ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3"><CardSkeleton count={3} /></div>
      ) : !data?.length ? (
        <EmptyState icon={Tags} title="No categories" action={<button className="btn btn-primary btn-sm" onClick={() => setEditing({})}>Create one</button>} />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {data.map((c) => (
            <div key={c._id} className="card-surface flex h-full flex-col overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={c.image} alt={c.name} className="aspect-[16/9] w-full object-cover" />
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-lg font-semibold">{c.name}</h3>
                  <span className="badge badge-soft badge-primary">{c.packageCount} packages</span>
                </div>
                <p className="mt-1 flex-1 text-sm text-base-content/65">{c.description}</p>
                <div className="mt-4 flex justify-end gap-1">
                  <button className="btn btn-ghost btn-sm" onClick={() => setEditing(c)}><Pencil className="h-4 w-4" /> Edit</button>
                  <button className="btn btn-ghost btn-sm text-error" onClick={() => remove(c)}><Trash2 className="h-4 w-4" /> Delete</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      {editing && <CategoryModal initial={editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); reload(); }} />}
    </>
  );
}
