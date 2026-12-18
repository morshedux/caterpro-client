"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { Bell, CheckCheck } from "lucide-react";
import { api } from "@/lib/api";
import { timeAgo } from "@/lib/utils";

const DOT = { success: "bg-success", error: "bg-error", payment: "bg-accent", booking: "bg-primary", info: "bg-info" };

/** Polls notifications; new unread ones also pop as toasts (booking accepted/rejected, payment…) */
export default function Notifications() {
  const [data, setData] = useState({ items: [], unread: 0 });
  const seen = useRef(null);

  const load = useCallback(async () => {
    try {
      const res = await api("/notifications", { auth: true });
      if (seen.current) {
        res.items
          .filter((n) => !n.read && !seen.current.has(n._id))
          .slice(0, 3)
          .forEach((n) => (n.type === "error" ? toast.error(n.message) : toast.success(n.message, { duration: 6000 })));
      }
      seen.current = new Set(res.items.map((n) => n._id));
      setData(res);
    } catch {}
  }, []);

  useEffect(() => {
    load();
    const t = setInterval(load, 30000);
    return () => clearInterval(t);
  }, [load]);

  const markRead = async () => {
    setData((d) => ({ items: d.items.map((n) => ({ ...n, read: true })), unread: 0 }));
    api("/notifications/read", { method: "PATCH", auth: true }).catch(() => {});
  };

  return (
    <div className="dropdown dropdown-end">
      <button tabIndex={0} className="btn btn-ghost btn-circle relative" aria-label="Notifications">
        <Bell className="h-5 w-5" />
        {data.unread > 0 && (
          <span className="badge badge-xs badge-primary absolute right-1.5 top-1.5 h-4 min-w-4 px-1 text-[10px]">{data.unread > 9 ? "9+" : data.unread}</span>
        )}
      </button>
      <div tabIndex={0} className="dropdown-content z-50 mt-3 w-[min(22rem,calc(100vw-2rem))] rounded-box border border-base-300 bg-white shadow-lift">
        <div className="flex items-center justify-between border-b border-base-300 px-4 py-3">
          <p className="font-semibold">Notifications</p>
          {data.unread > 0 && (
            <button onClick={markRead} className="btn btn-ghost btn-xs text-primary">
              <CheckCheck className="h-3.5 w-3.5" /> Mark all read
            </button>
          )}
        </div>
        <ul className="max-h-96 overflow-y-auto">
          {data.items.length === 0 ? (
            <li className="px-4 py-10 text-center text-sm text-base-content/55">You&apos;re all caught up 🎉</li>
          ) : (
            data.items.map((n) => (
              <li key={n._id} className={`border-b border-base-200 last:border-0 ${n.read ? "" : "bg-primary/[0.04]"}`}>
                <Link href={n.link || "#"} className="flex gap-3 px-4 py-3 hover:bg-base-200/60">
                  <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${DOT[n.type] || "bg-info"}`} />
                  <div>
                    <p className="text-sm leading-snug">{n.message}</p>
                    <p className="mt-1 text-xs text-base-content/50">{timeAgo(n.createdAt)}</p>
                  </div>
                </Link>
              </li>
            ))
          )}
        </ul>
      </div>
    </div>
  );
}
