"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { LayoutDashboard, LogOut, Menu, UserRound, X } from "lucide-react";
import toast from "react-hot-toast";
import Logo from "../ui/Logo";
import { signOut, useSession } from "@/lib/auth-client";
import { clearToken } from "@/lib/api";
import { dashboardHome } from "@/lib/utils";

const links = [
  { href: "/", label: "Home" },
  { href: "/packages", label: "Catering Services" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
];

export function Avatar({ user, size = "h-9 w-9" }) {
  const initials = (user?.name || "U")
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  return user?.image ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={user.image} alt={user.name} referrerPolicy="no-referrer" className={`${size} rounded-full object-cover ring-2 ring-primary/20`} />
  ) : (
    <span className={`${size} grid place-items-center rounded-full bg-secondary text-sm font-semibold text-secondary-content ring-2 ring-primary/20`}>
      {initials}
    </span>
  );
}

export function useLogout() {
  const router = useRouter();
  return async () => {
    await signOut();
    clearToken();
    toast.success("You have been logged out");
    router.push("/");
    router.refresh();
  };
}

export default function Navbar() {
  const pathname = usePathname();
  const { data: session, isPending } = useSession();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const logout = useLogout();
  const user = session?.user;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => setOpen(false), [pathname]);

  const isActive = (href) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 ${
        scrolled ? "border-b border-base-300/70 bg-base-100/90 shadow-soft backdrop-blur-md" : "bg-base-100"
      }`}
    >
      <nav className="container-x flex h-[72px] items-center justify-between gap-4">
        <Logo />

        <ul className="hidden items-center gap-1 lg:flex">
          {links.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                className={`relative rounded-full px-4 py-2 text-[15px] font-medium transition-colors ${
                  isActive(l.href) ? "text-primary" : "text-base-content/75 hover:text-base-content"
                }`}
              >
                {l.label}
                {isActive(l.href) && (
                  <motion.span layoutId="nav-dot" className="absolute inset-x-4 -bottom-0.5 h-0.5 rounded-full bg-primary" />
                )}
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          {isPending ? (
            <span className="skeleton h-9 w-24 rounded-full" />
          ) : user ? (
            <>
              <Link href={dashboardHome(user.role)} className="btn btn-ghost btn-sm hidden md:inline-flex">
                <LayoutDashboard className="h-4 w-4" /> Dashboard
              </Link>
              <div className="dropdown dropdown-end">
                <button tabIndex={0} className="btn btn-ghost btn-circle" aria-label="Account menu">
                  <Avatar user={user} />
                </button>
                <ul tabIndex={0} className="menu dropdown-content z-50 mt-3 w-64 rounded-box border border-base-300 bg-white p-2 shadow-lift">
                  <li className="pointer-events-none px-3 py-2">
                    <div className="flex flex-col items-start gap-0 p-0">
                      <span className="font-semibold">{user.name}</span>
                      <span className="truncate text-xs text-base-content/60">{user.email}</span>
                      <span className="badge badge-sm badge-soft badge-primary mt-1.5 capitalize">{user.role}</span>
                    </div>
                  </li>
                  <div className="divider my-0" />
                  <li>
                    <Link href={dashboardHome(user.role)}>
                      <LayoutDashboard className="h-4 w-4" /> Dashboard
                    </Link>
                  </li>
                  <li>
                    <Link href={`${dashboardHome(user.role)}/profile`}>
                      <UserRound className="h-4 w-4" /> My Profile
                    </Link>
                  </li>
                  <li>
                    <button onClick={logout} className="text-error">
                      <LogOut className="h-4 w-4" /> Logout
                    </button>
                  </li>
                </ul>
              </div>
            </>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link href="/login" className="btn btn-ghost btn-sm">
                Login
              </Link>
              <Link href="/register" className="btn btn-primary btn-sm px-5">
                Register
              </Link>
            </div>
          )}
          <button className="btn btn-ghost btn-square lg:hidden" onClick={() => setOpen((o) => !o)} aria-label="Toggle menu">
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-base-300 bg-base-100 lg:hidden"
          >
            <ul className="container-x flex flex-col gap-1 py-4">
              {links.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className={`block rounded-field px-4 py-3 font-medium ${isActive(l.href) ? "bg-primary/10 text-primary" : "hover:bg-base-200"}`}
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
              {user ? (
                <li>
                  <Link href={dashboardHome(user.role)} className="block rounded-field px-4 py-3 font-medium hover:bg-base-200">
                    Dashboard
                  </Link>
                </li>
              ) : (
                <li className="mt-2 grid grid-cols-2 gap-2">
                  <Link href="/login" className="btn btn-outline">
                    Login
                  </Link>
                  <Link href="/register" className="btn btn-primary">
                    Register
                  </Link>
                </li>
              )}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
