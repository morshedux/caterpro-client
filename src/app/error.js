"use client";
import Link from "next/link";
import { AlertTriangle } from "lucide-react";

export default function GlobalError({ reset }) {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-6 text-center">
      <AlertTriangle className="h-14 w-14 text-error" />
      <h1 className="mt-4 text-3xl font-semibold">Something went wrong</h1>
      <p className="mt-2 max-w-md text-base-content/65">An unexpected error happened. Please try again. If it keeps happening, contact our support team.</p>
      <div className="mt-6 flex gap-3">
        <button onClick={reset} className="btn btn-primary">Try again</button>
        <Link href="/" className="btn btn-outline">Go home</Link>
      </div>
    </div>
  );
}
