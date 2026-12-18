"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { CheckCircle2, Clock, XCircle } from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import ImageInput from "./ui/ImageInput";
import { Spinner } from "./ui/States";

export default function PartnerApply() {
  const { data: session, isPending } = useSession();
  const [app, setApp] = useState(undefined);
  const [f, setF] = useState({ name: "", description: "", phone: "", address: "", image: "", experience: "" });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const role = session?.user?.role;

  useEffect(() => {
    if (!session) return setApp(null);
    api("/users/me/application", { auth: true }).then(setApp).catch(() => setApp(null));
  }, [session]);

  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    const er = {};
    if (f.name.trim().length < 3) er.name = "Business name is required";
    if (f.description.trim().length < 20) er.description = "Describe your business (20+ characters)";
    if (!/^(\+?88)?01[3-9]\d{8}$/.test(f.phone.trim())) er.phone = "Enter a valid Bangladeshi mobile number";
    if (f.address.trim().length < 5) er.address = "Business address is required";
    setErrors(er);
    if (Object.keys(er).length) return;
    setLoading(true);
    try {
      const res = await api("/users/apply-manager", { method: "POST", auth: true, body: { ...f, experience: Number(f.experience) || 0 } });
      toast.success(res.message);
      setApp({ status: "pending", createdAt: new Date(), business: f });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const box = "card-surface p-6 sm:p-8";
  if (isPending || app === undefined) return <div className={box}><Spinner className="py-10" /></div>;

  if (!session)
    return (
      <div className={`${box} text-center`}>
        <h3 className="text-2xl font-semibold">Start with a free account</h3>
        <p className="mt-2 text-base-content/65">Create a CaterPro account (or log in), then come back here to submit your business details.</p>
        <div className="mt-6 flex justify-center gap-3">
          <Link href="/register?redirect=/become-partner" className="btn btn-primary">Create account</Link>
          <Link href="/login?redirect=/become-partner" className="btn btn-outline">Log in</Link>
        </div>
      </div>
    );

  if (role === "manager" || role === "admin")
    return (
      <div className={`${box} text-center`}>
        <CheckCircle2 className="mx-auto h-12 w-12 text-success" />
        <h3 className="mt-3 text-2xl font-semibold">You&apos;re already a partner</h3>
        <Link href={role === "admin" ? "/dashboard/admin" : "/dashboard/manager"} className="btn btn-primary mt-6">Open dashboard</Link>
      </div>
    );

  if (app?.status === "pending")
    return (
      <div className={`${box} text-center`}>
        <Clock className="mx-auto h-12 w-12 text-warning" />
        <h3 className="mt-3 text-2xl font-semibold">Application under review</h3>
        <p className="mt-2 text-base-content/65">
          We received your application for <b>{app.business?.name}</b> on {formatDate(app.createdAt)}. You&apos;ll get a notification when an admin reviews it.
        </p>
      </div>
    );

  return (
    <form onSubmit={submit} className={`${box} space-y-4`} noValidate>
      {app?.status === "rejected" && (
        <div className="alert alert-error alert-soft text-sm">
          <XCircle className="h-5 w-5" /> Your previous application was not approved{app.note ? `: ${app.note}` : ""}. You can apply again.
        </div>
      )}
      <h3 className="text-2xl font-semibold">Partner application</h3>
      {[
        ["name", "Business name *", "e.g. Dhaka Feast Caterers"],
        ["phone", "Business phone *", "01XXXXXXXXX"],
        ["address", "Business address *", "Area, city"],
      ].map(([k, label, ph]) => (
        <label key={k} className="block">
          <span className="mb-1 block text-sm font-medium">{label}</span>
          <input className={`input w-full ${errors[k] ? "input-error" : ""}`} placeholder={ph} value={f[k]} onChange={set(k)} />
          {errors[k] && <p className="mt-1 text-xs text-error">{errors[k]}</p>}
        </label>
      ))}
      <label className="block">
        <span className="mb-1 block text-sm font-medium">About your business *</span>
        <textarea rows={4} className={`textarea w-full ${errors.description ? "textarea-error" : ""}`} placeholder="Cuisines, signature dishes, events you've served…" value={f.description} onChange={set("description")} />
        {errors.description && <p className="mt-1 text-xs text-error">{errors.description}</p>}
      </label>
      <label className="block">
        <span className="mb-1 block text-sm font-medium">Years of experience</span>
        <input type="number" min="0" max="80" className="input w-full" value={f.experience} onChange={set("experience")} />
      </label>
      <ImageInput label="Business logo / photo" value={f.image} onChange={(v) => setF((s) => ({ ...s, image: v }))} compact />
      <button className="btn btn-primary w-full" disabled={loading}>
        {loading && <span className="loading loading-spinner loading-sm" />} Submit application
      </button>
    </form>
  );
}
