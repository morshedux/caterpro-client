"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { Eye, EyeOff, Lock, Mail } from "lucide-react";
import { signIn } from "@/lib/auth-client";
import GoogleButton from "./GoogleButton";

export default function LoginForm() {
  const router = useRouter();
  const sp = useSearchParams();
  const redirect = sp.get("redirect") || "";
  const safeRedirect = redirect.startsWith("/") && !redirect.startsWith("//") ? redirect : "";
  const [f, setF] = useState({ email: "", password: "" });
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (sp.get("error")) toast.error("Google sign-in failed or was cancelled");
  }, [sp]);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (!/^\S+@\S+\.\S+$/.test(f.email)) return setError("Enter a valid email address");
    if (!f.password) return setError("Enter your password");
    setLoading(true);
    const { error: err } = await signIn.email({ email: f.email.trim(), password: f.password });
    setLoading(false);
    if (err) {
      const msg =
        err.status === 401 || err.code === "INVALID_EMAIL_OR_PASSWORD"
          ? "Incorrect email or password. Please try again."
          : err.message || "Login failed";
      setError(msg);
      return toast.error(msg);
    }
    toast.success("Welcome back!");
    router.replace(safeRedirect || "/auth/redirect");
    router.refresh();
  };

  return (
    <>
      <GoogleButton label="Log in with Google" redirect={safeRedirect || "/auth/redirect"} />
      <div className="divider my-6 text-xs text-base-content/50">OR LOG IN WITH EMAIL</div>
      <form onSubmit={submit} className="space-y-4" noValidate>
        {error && <div className="alert alert-error alert-soft text-sm">{error}</div>}
        <label className="block">
          <span className="mb-1 block text-sm font-medium">Email</span>
          <label className="input w-full">
            <Mail className="h-4 w-4 opacity-50" />
            <input type="email" autoComplete="email" placeholder="you@email.com" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
          </label>
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-medium">Password</span>
          <label className="input w-full">
            <Lock className="h-4 w-4 opacity-50" />
            <input
              type={show ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Your password"
              value={f.password}
              onChange={(e) => setF({ ...f, password: e.target.value })}
            />
            <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? "Hide password" : "Show password"}>
              {show ? <EyeOff className="h-4 w-4 opacity-60" /> : <Eye className="h-4 w-4 opacity-60" />}
            </button>
          </label>
        </label>
        <button className="btn btn-primary w-full" disabled={loading}>
          {loading && <span className="loading loading-spinner loading-sm" />}
          {loading ? "Logging in…" : "Log in"}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-base-content/70">
        New to CaterPro?{" "}
        <Link href={`/register${redirect ? `?redirect=${encodeURIComponent(redirect)}` : ""}`} className="font-semibold text-primary hover:underline">
          Create an account
        </Link>
      </p>
    </>
  );
}
