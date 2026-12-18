"use client";
import { useState } from "react";
import toast from "react-hot-toast";
import { signIn } from "@/lib/auth-client";
import { GoogleIcon } from "../ui/Social";

export default function GoogleButton({ label = "Continue with Google", redirect = "/auth/redirect" }) {
  const [loading, setLoading] = useState(false);
  const go = async () => {
    setLoading(true);
    const { error } = await signIn.social({
      provider: "google",
      callbackURL: redirect,
      errorCallbackURL: "/login?error=google",
    });
    if (error) {
      toast.error(error.message || "Google sign-in is unavailable right now");
      setLoading(false);
    }
  };
  return (
    <button type="button" onClick={go} disabled={loading} className="btn btn-outline w-full border-base-300 bg-white hover:bg-base-200 hover:text-base-content">
      {loading ? <span className="loading loading-spinner loading-sm" /> : <GoogleIcon />}
      {label}
    </button>
  );
}
