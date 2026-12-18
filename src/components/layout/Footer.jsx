"use client";
import Link from "next/link";
import { useState } from "react";
import { Mail, MapPin, Phone, Send } from "lucide-react";
import toast from "react-hot-toast";
import Logo from "../ui/Logo";
import { SocialIcon, SOCIAL_LINKS } from "../ui/Social";
import { api } from "@/lib/api";

const cols = [
  {
    title: "Explore",
    links: [
      { href: "/", label: "Home" },
      { href: "/packages", label: "Catering Services" },
      { href: "/packages?category=wedding-catering", label: "Wedding Catering" },
      { href: "/packages?category=corporate-catering", label: "Corporate Catering" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/about", label: "About Us" },
      { href: "/contact", label: "Contact" },
      { href: "/register", label: "Become a Partner" },
      { href: "/login", label: "Customer Login" },
    ],
  },
];

export default function Footer() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const subscribe = async (e) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) return toast.error("Enter a valid email address");
    setLoading(true);
    try {
      const res = await api("/newsletter", { method: "POST", body: { email } });
      toast.success(res.message);
      setEmail("");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <footer className="mt-auto bg-neutral text-neutral-content">
      <div className="container-x grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.5fr]">
        <div>
          <Logo light />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-neutral-content/70">
            CaterPro connects you with verified caterers across Bangladesh. Compare packages, book in minutes and pay only after your event is served.
          </p>
          <div className="mt-6 flex gap-2">
            {SOCIAL_LINKS.map((s) => (
              <a
                key={s.name}
                href={s.href}
                target="_blank"
                rel="noreferrer"
                aria-label={s.label}
                className="grid h-9 w-9 place-items-center rounded-full border border-neutral-content/15 text-neutral-content/80 transition hover:border-accent hover:bg-accent hover:text-accent-content"
              >
                <SocialIcon name={s.name} />
              </a>
            ))}
          </div>
        </div>

        {cols.map((c) => (
          <div key={c.title}>
            <h4 className="mb-4 font-sans text-sm font-semibold uppercase tracking-widest text-accent">{c.title}</h4>
            <ul className="space-y-2.5 text-sm">
              {c.links.map((l) => (
                <li key={l.label}>
                  <Link href={l.href} className="text-neutral-content/75 transition hover:text-white">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}

        <div>
          <h4 className="mb-4 font-sans text-sm font-semibold uppercase tracking-widest text-accent">Stay in the loop</h4>
          <p className="mb-3 text-sm text-neutral-content/70">Seasonal menus and partner offers, once a month.</p>
          <form onSubmit={subscribe} className="flex gap-2">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@email.com"
              className="input input-sm h-10 flex-1 border-neutral-content/20 bg-neutral-content/5 text-neutral-content placeholder:text-neutral-content/40"
              aria-label="Email for newsletter"
            />
            <button className="btn btn-accent btn-sm h-10" disabled={loading} aria-label="Subscribe">
              {loading ? <span className="loading loading-spinner loading-xs" /> : <Send className="h-4 w-4" />}
            </button>
          </form>
          <ul className="mt-6 space-y-2.5 text-sm text-neutral-content/75">
            <li className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent" /> House 42, Road 11, Banani, Dhaka 1213
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 text-accent" /> +880 1711-000000
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="h-4 w-4 text-accent" /> hello@caterpro.app
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-neutral-content/10">
        <div className="container-x flex flex-col items-center justify-between gap-2 py-5 text-xs text-neutral-content/60 sm:flex-row">
          <p>© {new Date().getFullYear()} CaterPro. All rights reserved.</p>
          <p><a href="/privacy" className="hover:text-white">Privacy Policy</a> · Made for food lovers in Bangladesh</p>
        </div>
      </div>
    </footer>
  );
}
