"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { Check, Eye, EyeOff, Image as ImageIcon, Lock, Mail, Phone, User } from "lucide-react";
import { signUp } from "@/lib/auth-client";
import GoogleButton from "./GoogleButton";

const rules = [
  { test: (p) => p.length >= 8, label: "8+ characters" },
  { test: (p) => /[A-Z]/.test(p), label: "Uppercase letter" },
  { test: (p) => /[a-z]/.test(p), label: "Lowercase letter" },
  { test: (p) => /\d/.test(p), label: "Number" },
];

export default function RegisterForm() {
  const router = useRouter();
  const sp = useSearchParams();
  const redirect = sp.get("redirect") || "";
  const safeRedirect = redirect.startsWith("/") && !redirect.startsWith("//") ? redirect : "";
  const [f, setF] = useState({ name: "", email: "", phone: "", image: "", password: "", confirm: "" });
  const [errors, setErrors] = useState({});
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));

  const validate = () => {
    const e = {};
    if (f.name.trim().length < 3) e.name = "Name must be at least 3 characters";
    if (!/^\S+@\S+\.\S+$/.test(f.email)) e.email = "Enter a valid email address";
    if (f.phone && !/^(\+?88)?01[3-9]\d{8}$/.test(f.phone.trim())) e.phone = "Enter a valid Bangladeshi mobile number";
    if (f.image && !/^https?:\/\/.+/.test(f.image.trim())) e.image = "Photo must be a valid image URL";
    if (!rules.every((r) => r.test(f.password))) e.password = "Password doesn't meet all requirements";
    if (f.password !== f.confirm) e.confirm = "Passwords do not match";
    setErrors(e);
    return !Object.keys(e).length;
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    const { error } = await signUp.email({
      name: f.name.trim(),
      email: f.email.trim().toLowerCase(),
      password: f.password,
      image: f.image.trim() || undefined,
      phone: f.phone.trim(),
    });
    setLoading(false);
    if (error) {
      const msg =
        error.code === "USER_ALREADY_EXISTS" || error.status === 422
          ? "An account with this email already exists. Try logging in."
          : error.message || "Registration failed";
      if (msg.includes("already exists")) setErrors({ email: msg });
      return toast.error(msg);
    }
    toast.success("Account created! Welcome to CaterPro.");
    router.replace(safeRedirect || "/dashboard/customer");
    router.refresh();
  };

  const Err = ({ k }) => (errors[k] ? <p className="mt-1 text-xs text-error">{errors[k]}</p> : null);

  return (
    <>
      <GoogleButton label="Sign up with Google" redirect={safeRedirect || "/auth/redirect"} />
      <div className="divider my-6 text-xs text-base-content/50">OR SIGN UP WITH EMAIL</div>
      <form onSubmit={submit} className="space-y-4" noValidate>
        <label className="block">
          <span className="mb-1 block text-sm font-medium">Full name *</span>
          <label className={`input w-full ${errors.name ? "input-error" : ""}`}>
            <User className="h-4 w-4 opacity-50" />
            <input autoComplete="name" placeholder="Your full name" value={f.name} onChange={set("name")} />
          </label>
          <Err k="name" />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1 block text-sm font-medium">Email *</span>
            <label className={`input w-full ${errors.email ? "input-error" : ""}`}>
              <Mail className="h-4 w-4 opacity-50" />
              <input type="email" autoComplete="email" placeholder="you@email.com" value={f.email} onChange={set("email")} />
            </label>
            <Err k="email" />
          </label>
          <label className="block">
            <span className="mb-1 block text-sm font-medium">Phone</span>
            <label className={`input w-full ${errors.phone ? "input-error" : ""}`}>
              <Phone className="h-4 w-4 opacity-50" />
              <input autoComplete="tel" placeholder="01XXXXXXXXX" value={f.phone} onChange={set("phone")} />
            </label>
            <Err k="phone" />
          </label>
        </div>
        <label className="block">
          <span className="mb-1 block text-sm font-medium">Profile photo URL</span>
          <label className={`input w-full ${errors.image ? "input-error" : ""}`}>
            <ImageIcon className="h-4 w-4 opacity-50" />
            <input type="url" placeholder="https://… (optional)" value={f.image} onChange={set("image")} />
          </label>
          <Err k="image" />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-medium">Password *</span>
          <label className={`input w-full ${errors.password ? "input-error" : ""}`}>
            <Lock className="h-4 w-4 opacity-50" />
            <input type={show ? "text" : "password"} autoComplete="new-password" placeholder="Create a password" value={f.password} onChange={set("password")} />
            <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? "Hide password" : "Show password"}>
              {show ? <EyeOff className="h-4 w-4 opacity-60" /> : <Eye className="h-4 w-4 opacity-60" />}
            </button>
          </label>
          <ul className="mt-2 grid grid-cols-2 gap-1">
            {rules.map((r) => {
              const ok = r.test(f.password);
              return (
                <li key={r.label} className={`flex items-center gap-1.5 text-xs ${ok ? "text-success" : "text-base-content/50"}`}>
                  <Check className={`h-3.5 w-3.5 ${ok ? "" : "opacity-30"}`} /> {r.label}
                </li>
              );
            })}
          </ul>
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-medium">Confirm password *</span>
          <label className={`input w-full ${errors.confirm ? "input-error" : ""}`}>
            <Lock className="h-4 w-4 opacity-50" />
            <input type={show ? "text" : "password"} autoComplete="new-password" placeholder="Repeat password" value={f.confirm} onChange={set("confirm")} />
          </label>
          <Err k="confirm" />
        </label>
        <button className="btn btn-primary w-full" disabled={loading}>
          {loading && <span className="loading loading-spinner loading-sm" />}
          {loading ? "Creating account…" : "Create account"}
        </button>
        <p className="text-center text-xs text-base-content/55">
          New accounts are customer accounts. Caterers can apply to become partners after signing up.
        </p>
      </form>
      <p className="mt-6 text-center text-sm text-base-content/70">
        Already have an account?{" "}
        <Link href={`/login${redirect ? `?redirect=${encodeURIComponent(redirect)}` : ""}`} className="font-semibold text-primary hover:underline">
          Log in
        </Link>
      </p>
    </>
  );
}
