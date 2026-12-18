"use client";
import { useState } from "react";
import toast from "react-hot-toast";
import { Send } from "lucide-react";
import { api } from "@/lib/api";

export default function ContactForm() {
  const empty = { name: "", email: "", subject: "", message: "" };
  const [f, setF] = useState(empty);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    const er = {};
    if (f.name.trim().length < 2) er.name = "Please enter your name";
    if (!/^\S+@\S+\.\S+$/.test(f.email)) er.email = "Enter a valid email";
    if (f.subject.trim().length < 3) er.subject = "Add a short subject";
    if (f.message.trim().length < 15) er.message = "Message should be at least 15 characters";
    setErrors(er);
    if (Object.keys(er).length) return;
    setLoading(true);
    try {
      const res = await api("/contact", { method: "POST", body: f });
      toast.success(res.message);
      setF(empty);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const field = (k, label, props = {}) => (
    <label className="block">
      <span className="mb-1 block text-sm font-medium">{label}</span>
      <input className={`input w-full ${errors[k] ? "input-error" : ""}`} value={f[k]} onChange={set(k)} {...props} />
      {errors[k] && <p className="mt-1 text-xs text-error">{errors[k]}</p>}
    </label>
  );

  return (
    <form onSubmit={submit} className="card-surface space-y-4 p-6 sm:p-8" noValidate>
      <h2 className="text-2xl font-semibold">Send us a message</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        {field("name", "Your name", { placeholder: "Full name" })}
        {field("email", "Email", { type: "email", placeholder: "you@email.com" })}
      </div>
      {field("subject", "Subject", { placeholder: "How can we help?" })}
      <label className="block">
        <span className="mb-1 block text-sm font-medium">Message</span>
        <textarea rows={6} className={`textarea w-full ${errors.message ? "textarea-error" : ""}`} value={f.message} onChange={set("message")} placeholder="Tell us a little more…" />
        {errors.message && <p className="mt-1 text-xs text-error">{errors.message}</p>}
      </label>
      <button className="btn btn-primary" disabled={loading}>
        {loading ? <span className="loading loading-spinner loading-sm" /> : <Send className="h-4 w-4" />} Send message
      </button>
    </form>
  );
}
