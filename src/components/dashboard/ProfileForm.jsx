"use client";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { BadgeCheck, Mail } from "lucide-react";
import { api } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { useApi } from "@/lib/useApi";
import { formatDate } from "@/lib/utils";
import ImageInput from "../ui/ImageInput";
import { ErrorState, Spinner } from "../ui/States";
import { Avatar } from "../layout/Navbar";
import { PageHeader } from "./Widgets";

const phoneOk = (p) => !p || /^(\+?88)?01[3-9]\d{8}$/.test(p.trim());

export default function ProfileForm({ business = false }) {
  const { data, error, loading, reload, setData } = useApi("/users/me");
  const [f, setF] = useState(null);
  const [biz, setBiz] = useState(null);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!data) return;
    setF({ name: data.name || "", image: data.image || "", phone: data.phone || "", address: data.address || "", bio: data.bio || "" });
    setBiz({
      name: data.business?.name || "",
      description: data.business?.description || "",
      phone: data.business?.phone || "",
      address: data.business?.address || "",
      image: data.business?.image || "",
    });
  }, [data]);

  if (loading && !data) return <Spinner />;
  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (!f) return null;

  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));
  const setB = (k) => (e) => setBiz((s) => ({ ...s, [k]: e.target.value }));

  const save = async (e) => {
    e.preventDefault();
    const er = {};
    if (f.name.trim().length < 3) er.name = "Name must be at least 3 characters";
    if (!phoneOk(f.phone)) er.phone = "Invalid Bangladeshi mobile number";
    if (f.image && !/^https?:\/\//.test(f.image)) er.image = "Must be an image URL";
    if (business) {
      if (biz.name.trim().length < 3) er.bname = "Business name is required";
      if (biz.description.trim().length < 20) er.bdesc = "At least 20 characters";
      if (!biz.phone || !phoneOk(biz.phone)) er.bphone = "Valid business phone required";
      if (biz.address.trim().length < 5) er.baddress = "Address is required";
    }
    setErrors(er);
    if (Object.keys(er).length) return toast.error("Please fix the highlighted fields");
    setSaving(true);
    try {
      const updated = await api("/users/me", { method: "PATCH", auth: true, body: business ? { ...f, business: biz } : f });
      setData(updated);
      await authClient.getSession({ query: { disableCookieCache: true } }).catch(() => {});
      toast.success("Profile updated");
      setTimeout(() => window.dispatchEvent(new Event("focus")), 50);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const Err = ({ k }) => (errors[k] ? <p className="mt-1 text-xs text-error">{errors[k]}</p> : null);

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader title="Profile" text="Manage your personal information." />
      <div className="card-surface mb-6 flex flex-col items-center gap-5 p-6 sm:flex-row">
        <Avatar user={{ ...data, image: f.image }} size="h-20 w-20" />
        <div className="text-center sm:text-left">
          <h3 className="text-2xl font-semibold">{data.name}</h3>
          <p className="flex items-center justify-center gap-1.5 text-sm text-base-content/60 sm:justify-start">
            <Mail className="h-4 w-4" /> {data.email}
          </p>
          <div className="mt-2 flex flex-wrap justify-center gap-2 sm:justify-start">
            <span className="badge badge-soft badge-primary capitalize">{data.role}</span>
            <span className="badge badge-soft badge-success"><BadgeCheck className="h-3.5 w-3.5" /> {data.status}</span>
            <span className="badge badge-ghost">Member since {formatDate(data.createdAt)}</span>
          </div>
        </div>
      </div>

      <form onSubmit={save} className="space-y-6" noValidate>
        {business && (
          <div className="card-surface space-y-4 p-6">
            <h3 className="font-sans text-lg font-semibold">Business information</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1 block text-sm font-medium">Business name *</span>
                <input className={`input w-full ${errors.bname ? "input-error" : ""}`} value={biz.name} onChange={setB("name")} />
                <Err k="bname" />
              </label>
              <label className="block">
                <span className="mb-1 block text-sm font-medium">Business phone *</span>
                <input className={`input w-full ${errors.bphone ? "input-error" : ""}`} value={biz.phone} onChange={setB("phone")} placeholder="01XXXXXXXXX" />
                <Err k="bphone" />
              </label>
            </div>
            <label className="block">
              <span className="mb-1 block text-sm font-medium">Business address *</span>
              <input className={`input w-full ${errors.baddress ? "input-error" : ""}`} value={biz.address} onChange={setB("address")} />
              <Err k="baddress" />
            </label>
            <label className="block">
              <span className="mb-1 block text-sm font-medium">Description *</span>
              <textarea rows={4} className={`textarea w-full ${errors.bdesc ? "textarea-error" : ""}`} value={biz.description} onChange={setB("description")} />
              <Err k="bdesc" />
            </label>
            <ImageInput label="Business image / logo" value={biz.image} onChange={(v) => setBiz((s) => ({ ...s, image: v }))} />
          </div>
        )}

        <div className="card-surface space-y-4 p-6">
          <h3 className="font-sans text-lg font-semibold">{business ? "Manager profile" : "Personal information"}</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-sm font-medium">Full name *</span>
              <input className={`input w-full ${errors.name ? "input-error" : ""}`} value={f.name} onChange={set("name")} />
              <Err k="name" />
            </label>
            <label className="block">
              <span className="mb-1 block text-sm font-medium">Email</span>
              <input className="input w-full" value={data.email} disabled />
            </label>
            <label className="block">
              <span className="mb-1 block text-sm font-medium">Phone</span>
              <input className={`input w-full ${errors.phone ? "input-error" : ""}`} value={f.phone} onChange={set("phone")} placeholder="01XXXXXXXXX" />
              <Err k="phone" />
            </label>
            <label className="block">
              <span className="mb-1 block text-sm font-medium">Address</span>
              <input className="input w-full" value={f.address} onChange={set("address")} />
            </label>
          </div>
          <label className="block">
            <span className="mb-1 block text-sm font-medium">Short bio</span>
            <textarea rows={3} className="textarea w-full" maxLength={400} value={f.bio} onChange={set("bio")} />
          </label>
          <ImageInput label="Profile photo" value={f.image} onChange={(v) => setF((s) => ({ ...s, image: v }))} error={errors.image} compact />
        </div>
        <div className="flex justify-end">
          <button className="btn btn-primary px-8" disabled={saving}>
            {saving && <span className="loading loading-spinner loading-sm" />} Save changes
          </button>
        </div>
      </form>
    </div>
  );
}
