import Link from "next/link";
import { SearchX, AlertTriangle, RotateCw } from "lucide-react";

export function Spinner({ label = "Loading…", className = "py-24" }) {
  return (
    <div className={`flex flex-col items-center justify-center gap-3 ${className}`} role="status">
      <span className="loading loading-spinner loading-lg text-primary" />
      <span className="text-sm text-base-content/60">{label}</span>
    </div>
  );
}

export function FullPageLoader() {
  return (
    <div className="grid min-h-[70vh] place-items-center">
      <div className="flex flex-col items-center gap-4">
        <span className="relative flex h-14 w-14">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary/30" />
          <span className="loading loading-ring loading-lg relative text-primary" />
        </span>
        <p className="font-display text-lg text-base-content/70">Setting the table…</p>
      </div>
    </div>
  );
}

export function CardSkeleton({ count = 6 }) {
  return Array.from({ length: count }).map((_, i) => (
    <div key={i} className="card-surface overflow-hidden">
      <div className="skeleton aspect-[4/3] w-full rounded-none" />
      <div className="space-y-3 p-5">
        <div className="skeleton h-4 w-24" />
        <div className="skeleton h-6 w-3/4" />
        <div className="skeleton h-4 w-full" />
        <div className="skeleton h-10 w-full" />
      </div>
    </div>
  ));
}

export function TableSkeleton({ rows = 5 }) {
  return (
    <div className="space-y-3 p-4">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="skeleton h-12 w-full" />
      ))}
    </div>
  );
}

export function EmptyState({ icon: Icon = SearchX, title = "Nothing here yet", text, action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-box border border-dashed border-base-300 bg-base-200/40 px-6 py-16 text-center">
      <span className="mb-4 grid h-14 w-14 place-items-center rounded-full bg-primary/10 text-primary">
        <Icon className="h-7 w-7" />
      </span>
      <h3 className="text-xl font-semibold">{title}</h3>
      {text && <p className="mt-1 max-w-md text-sm text-base-content/60">{text}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ErrorState({ message = "Something went wrong.", onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-box border border-error/20 bg-error/5 px-6 py-14 text-center">
      <AlertTriangle className="mb-3 h-9 w-9 text-error" />
      <h3 className="text-lg font-semibold">We couldn&apos;t load this</h3>
      <p className="mt-1 max-w-md text-sm text-base-content/70">{message}</p>
      <div className="mt-5 flex gap-2">
        {onRetry && (
          <button onClick={onRetry} className="btn btn-sm btn-primary">
            <RotateCw className="h-4 w-4" /> Try again
          </button>
        )}
        <Link href="/" className="btn btn-sm btn-ghost">
          Go home
        </Link>
      </div>
    </div>
  );
}
