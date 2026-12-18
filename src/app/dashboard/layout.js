"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ExternalLink, LogOut, Menu, X } from "lucide-react";
import Logo from "@/components/ui/Logo";
import { Avatar, useLogout } from "@/components/layout/Navbar";
import Notifications from "@/components/dashboard/Notifications";
import { NAV } from "@/components/dashboard/nav";
import { FullPageLoader } from "@/components/ui/States";
import { useSession } from "@/lib/auth-client";
import { dashboardHome } from "@/lib/utils";

const ROLE_LABEL = { customer: "Customer", manager: "Catering Manager", admin: "Administrator" };

export default function DashboardLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [open, setOpen] = useState(false);
  const logout = useLogout();
  const user = session?.user;
  const role = user?.role || "customer";
  const area = pathname.split("/")[2]; // customer | manager | admin

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (isPending) return;
    if (!user) router.replace(`/login?redirect=${encodeURIComponent(pathname)}`);
    else if (pathname === "/dashboard") router.replace(dashboardHome(role));
    else if (area && area !== role) router.replace("/unauthorized");
  }, [isPending, user, role, area, pathname, router]);

  if (isPending || !user || (area && area !== role) || pathname === "/dashboard") return <FullPageLoader />;

  const nav = NAV[role] || [];
  const isActive = (item) => (item.exact ? pathname === item.href : pathname.startsWith(item.href));
  const current = [...nav].reverse().find(isActive);

  const sidebar = (
    <div className="flex h-full flex-col bg-neutral text-neutral-content">
      <div className="flex h-[72px] items-center px-6">
        <Logo light />
      </div>
      <div className="mx-4 mb-4 flex items-center gap-3 rounded-box bg-neutral-content/[0.06] p-3">
        <Avatar user={user} size="h-10 w-10" />
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{user.name}</p>
          <p className="text-xs text-accent">{ROLE_LABEL[role]}</p>
        </div>
      </div>
      <nav className="flex-1 overflow-y-auto px-3">
        <ul className="space-y-1">
          {nav.map((item) => {
            const active = isActive(item) && current?.href === item.href;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`flex items-center gap-3 rounded-field px-3 py-2.5 text-sm font-medium transition ${
                    active ? "bg-primary text-primary-content shadow-sm" : "text-neutral-content/70 hover:bg-neutral-content/[0.07] hover:text-neutral-content"
                  }`}
                >
                  <item.icon className="h-[18px] w-[18px]" /> {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="space-y-1 border-t border-neutral-content/10 p-3">
        <Link href="/" className="flex items-center gap-3 rounded-field px-3 py-2.5 text-sm text-neutral-content/70 hover:bg-neutral-content/[0.07]">
          <ExternalLink className="h-[18px] w-[18px]" /> Back to website
        </Link>
        <button onClick={logout} className="flex w-full items-center gap-3 rounded-field px-3 py-2.5 text-sm text-neutral-content/70 hover:bg-error/20 hover:text-white">
          <LogOut className="h-[18px] w-[18px]" /> Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-base-200/50">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 lg:block">{sidebar}</aside>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button className="absolute inset-0 bg-neutral/60" onClick={() => setOpen(false)} aria-label="Close menu" />
          <aside className="absolute inset-y-0 left-0 w-72 max-w-[85vw]">{sidebar}</aside>
          <button className="btn btn-circle btn-sm absolute left-[min(18.5rem,calc(85vw+0.5rem))] top-4" onClick={() => setOpen(false)} aria-label="Close">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
      <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
        <header className="sticky top-0 z-20 flex h-[72px] items-center gap-3 border-b border-base-300/70 bg-base-100/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <button className="btn btn-ghost btn-square lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu">
            <Menu className="h-5 w-5" />
          </button>
          <div className="min-w-0 flex-1">
            <p className="text-xs text-base-content/50">{ROLE_LABEL[role]} dashboard</p>
            <h1 className="truncate font-sans text-lg font-semibold">{current?.label || "Dashboard"}</h1>
          </div>
          <Notifications />
          <div className="dropdown dropdown-end">
            <button tabIndex={0} className="btn btn-ghost btn-circle" aria-label="Account">
              <Avatar user={user} />
            </button>
            <ul tabIndex={0} className="menu dropdown-content z-50 mt-3 w-56 rounded-box border border-base-300 bg-white p-2 shadow-lift">
              <li className="menu-title truncate">{user.email}</li>
              <li><Link href={`/dashboard/${role}/profile`}>Profile</Link></li>
              <li><Link href="/">Website</Link></li>
              <li><button onClick={logout} className="text-error">Logout</button></li>
            </ul>
          </div>
        </header>
        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
