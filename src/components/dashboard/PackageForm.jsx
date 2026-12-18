"use client";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { ChevronDown, ChevronUp, Plus, Trash2, X } from "lucide-react";
import { api } from "@/lib/api";
import { FOOD_CATEGORIES, formatBDT } from "@/lib/utils";
import ImageInput from "../ui/ImageInput";

const blankItem = () => ({ key: Math.random().toString(36).slice(2), name: "", description: "", foodCategory: "Main Course", image: "" });

/**
 * Create / edit a catering package. Menu items are created and edited inside
 * the package (no separate menu route), as the brief requires.
 */
export default function PackageForm({ initial, onClose, onSaved, admin = false }) {
  const editing = Boolean(initial?._id);
  const [cats, setCats] = useState([]);
  const [f, setF] = useState(() => ({
    name: initial?.name || "",
    description: initial?.description || "",
    category: initial?.category || "",
    image: initial?.image || "",
    gallery: (initial?.gallery || []).join("\n"),
    pricePerPerson: initial?.pricePerPerson ?? "",
    minGuests: initial?.minGuests ?? 50,
    additionalInfo: initial?.additionalInfo || "",
    serviceIncludes: (initial?.serviceIncludes || []).join("\n"),
    visibility: initial?.visibility || "public",
  }));
  const [items, setItems] = useState(() =>
    initial?.menuItems?.length ? initial.menuItems.map((m) => ({ ...m, key: m._id })) : [blankItem(), blankItem(), blankItem()]
  );
  const [openItem, setOpenItem] = useState(null);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api("/categories").then(setCats).catch(() => {});
  }, []);

  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));
  const setItem = (key, patch) => setItems((list) => list.map((m) => (m.key === key ? { ...m, ...patch } : m)));

  const validate = () => {
    const e = {};
    if (f.name.trim().length < 4) e.name = "At least 4 characters";
    if (f.description.trim().length < 30) e.description = "At least 30 characters";
    if (!f.category) e.category = "Choose a category";
    if (!/^https?:\/\/.+/.test(f.image)) e.image = "A package image URL is required";
    const price = Number(f.pricePerPerson);
    if (!Number.isInteger(price) || price < 50 || price > 20000) e.pricePerPerson = "Whole number between 50 and 20,000";
    const min = Number(f.minGuests);
    if (!Number.isInteger(min) || min < 10 || min > 2000) e.minGuests = "Between 10 and 2,000";
    const bad = items.findIndex((m) => m.name.trim().length < 2 || m.description.trim().length < 5 || (m.image && !/^https?:\/\//.test(m.image)));
    if (items.length < 3) e.menu = "Add at least 3 menu items";
    else if (bad !== -1) {
      e.menu = `Menu item #${bad + 1} needs a name (2+ chars) and description (5+ chars)`;
      setOpenItem(items[bad].key);
    }
    setErrors(e);
    return !Object.keys(e).length;
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!validate()) return toast.error("Please complete the highlighted fields");
    setSaving(true);
    const body = {
      ...f,
      pricePerPerson: Number(f.pricePerPerson),
      minGuests: Number(f.minGuests),
      gallery: f.gallery.split("\n").map((s) => s.trim()).filter(Boolean).slice(0, 6),
      serviceIncludes: f.serviceIncludes.split("\n").map((s) => s.trim()).filter(Boolean).slice(0, 12),
      menuItems: items.map(({ key, ...m }) => ({ ...m, _id: m._id || undefined, name: m.name.trim(), description: m.description.trim() })),
    };
    try {
      const saved = await api(editing ? `/packages/${initial._id}` : "/packages", { method: editing ? "PATCH" : "POST", auth: true, body });
      toast.success(editing ? "Package updated" : "Package published!");
      onSaved?.(saved);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const Err = ({ k }) => (errors[k] ? <p className="mt-1 text-xs text-error">{errors[k]}</p> : null);

  return (
    <div className="modal modal-open" role="dialog" aria-modal="true">
      <div className="modal-box flex max-h-[92vh] w-11/12 max-w-4xl flex-col p-0">
        <div className="flex items-center justify-between border-b border-base-300 px-6 py-4">
          <div>
            <h3 className="text-xl font-semibold">{editing ? "Edit package" : "Create a catering package"}</h3>
            <p className="text-xs text-base-content/60">Fixed price per person · menu items are saved inside the package</p>
          </div>
          <button className="btn btn-ghost btn-sm btn-square" onClick={onClose} aria-label="Close"><X className="h-5 w-5" /></button>
        </div>

        <form onSubmit={submit} className="flex-1 space-y-6 overflow-y-auto px-6 py-5" noValidate>
          <section className="grid gap-4 sm:grid-cols-2">
            <label className="block sm:col-span-2">
              <span className="mb-1 block text-sm font-medium">Package name *</span>
              <input className={`input w-full ${errors.name ? "input-error" : ""}`} value={f.name} onChange={set("name")} placeholder="e.g. Royal Kacchi Wedding Feast" />
              <Err k="name" />
            </label>
            <label className="block sm:col-span-2">
              <span className="mb-1 block text-sm font-medium">Description *</span>
              <textarea rows={3} className={`textarea w-full ${errors.description ? "textarea-error" : ""}`} value={f.description} onChange={set("description")} placeholder="What makes this package special, serving style, ideal events…" />
              <Err k="description" />
            </label>
            <label className="block">
              <span className="mb-1 block text-sm font-medium">Catering category *</span>
              <select className={`select w-full ${errors.category ? "select-error" : ""}`} value={f.category} onChange={set("category")}>
                <option value="">Select category</option>
                {cats.map((c) => <option key={c._id} value={c.slug}>{c.name}</option>)}
              </select>
              <Err k="category" />
            </label>
            <label className="block">
              <span className="mb-1 block text-sm font-medium">Visibility</span>
              <select className="select w-full" value={f.visibility} onChange={set("visibility")}>
                <option value="public">Public (bookable)</option>
                <option value="hidden">Hidden (draft)</option>
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-sm font-medium">Price per person (BDT) *</span>
              <input type="number" min="50" className={`input w-full ${errors.pricePerPerson ? "input-error" : ""}`} value={f.pricePerPerson} onChange={set("pricePerPerson")} />
              <Err k="pricePerPerson" />
            </label>
            <label className="block">
              <span className="mb-1 block text-sm font-medium">Minimum guests *</span>
              <input type="number" min="10" className={`input w-full ${errors.minGuests ? "input-error" : ""}`} value={f.minGuests} onChange={set("minGuests")} />
              <Err k="minGuests" />
            </label>
            {Number(f.pricePerPerson) > 0 && Number(f.minGuests) > 0 && (
              <p className="text-xs text-base-content/60 sm:col-span-2">
                Starting total for customers: <b>{formatBDT(f.pricePerPerson * f.minGuests)}</b> ({f.minGuests} guests)
              </p>
            )}
            <div className="sm:col-span-2">
              <ImageInput label="Package cover image" required value={f.image} onChange={(v) => setF((s) => ({ ...s, image: v }))} error={errors.image} />
            </div>
            <label className="block">
              <span className="mb-1 block text-sm font-medium">Gallery image URLs</span>
              <textarea rows={3} className="textarea w-full font-mono text-xs" value={f.gallery} onChange={set("gallery")} placeholder="One URL per line (max 6)" />
            </label>
            <label className="block">
              <span className="mb-1 block text-sm font-medium">Service includes</span>
              <textarea rows={3} className="textarea w-full" value={f.serviceIncludes} onChange={set("serviceIncludes")} placeholder={"One per line, e.g.\nUniformed waiters\nChafing dishes & crockery"} />
            </label>
            <label className="block sm:col-span-2">
              <span className="mb-1 block text-sm font-medium">Additional information</span>
              <textarea rows={2} className="textarea w-full" value={f.additionalInfo} onChange={set("additionalInfo")} placeholder="Setup time, service area, transport charges included, etc." />
            </label>
          </section>

          <section>
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h4 className="font-sans font-semibold">Menu items ({items.length})</h4>
                <p className="text-xs text-base-content/55">Each item belongs to this package only.</p>
              </div>
              <button
                type="button"
                className="btn btn-outline btn-primary btn-sm"
                onClick={() => {
                  const it = blankItem();
                  setItems((l) => [...l, it]);
                  setOpenItem(it.key);
                }}
                disabled={items.length >= 40}
              >
                <Plus className="h-4 w-4" /> Add item
              </button>
            </div>
            {errors.menu && <p className="mb-2 text-sm text-error">{errors.menu}</p>}
            <ul className="space-y-2">
              {items.map((m, i) => {
                const expanded = openItem === m.key;
                return (
                  <li key={m.key} className="rounded-box border border-base-300 bg-white">
                    <div className="flex items-center gap-3 px-3 py-2.5">
                      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-base-200 text-xs font-semibold">{i + 1}</span>
                      <button type="button" className="min-w-0 flex-1 text-left" onClick={() => setOpenItem(expanded ? null : m.key)}>
                        <p className="truncate text-sm font-medium">{m.name || <span className="text-base-content/40">Untitled item</span>}</p>
                        <p className="text-xs text-base-content/50">{m.foodCategory}</p>
                      </button>
                      <button type="button" className="btn btn-ghost btn-xs btn-square" onClick={() => setOpenItem(expanded ? null : m.key)} aria-label="Edit item">
                        {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                      </button>
                      <button type="button" className="btn btn-ghost btn-xs btn-square text-error" onClick={() => setItems((l) => l.filter((x) => x.key !== m.key))} aria-label="Remove item">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    {expanded && (
                      <div className="grid gap-3 border-t border-base-200 p-3 sm:grid-cols-2">
                        <input className="input input-sm w-full" placeholder="Item name *" value={m.name} onChange={(e) => setItem(m.key, { name: e.target.value })} />
                        <select className="select select-sm w-full" value={m.foodCategory} onChange={(e) => setItem(m.key, { foodCategory: e.target.value })}>
                          {FOOD_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                        </select>
                        <textarea rows={2} className="textarea textarea-sm w-full sm:col-span-2" placeholder="Short description *" value={m.description} onChange={(e) => setItem(m.key, { description: e.target.value })} />
                        <div className="sm:col-span-2">
                          <ImageInput label="Item image (optional)" value={m.image} onChange={(v) => setItem(m.key, { image: v })} compact />
                        </div>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        </form>

        <div className="flex justify-end gap-2 border-t border-base-300 px-6 py-4">
          <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary px-6" onClick={submit} disabled={saving}>
            {saving && <span className="loading loading-spinner loading-sm" />}
            {editing ? "Save changes" : admin ? "Save" : "Publish package"}
          </button>
        </div>
      </div>
    </div>
  );
}
