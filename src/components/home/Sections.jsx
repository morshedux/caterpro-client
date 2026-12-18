"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import {
  ArrowRight, BadgeCheck, CalendarHeart, ClipboardList, CreditCard, LayoutDashboard, PartyPopper,
  Quote, Search, ShieldCheck, SlidersHorizontal, Star, Store, Tags, UtensilsCrossed,
} from "lucide-react";
import SectionHeading from "../ui/SectionHeading";
import PackageCard from "../PackageCard";
import { CardSkeleton, EmptyState, ErrorState } from "../ui/States";
import { api } from "@/lib/api";
import { IMG } from "@/lib/images";

const inView = (d = 0) => ({
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-60px" },
  transition: { duration: 0.5, delay: d },
});

/* ---------- Live numbers strip ---------- */
export function StatsStrip() {
  const [s, setS] = useState(null);
  useEffect(() => {
    api("/stats/public").then(setS).catch(() => setS({}));
  }, []);
  const items = [
    { label: "Catering partners", value: s?.managers },
    { label: "Packages to compare", value: s?.packages },
    { label: "Events served", value: s?.events },
    { label: "Guests fed", value: s?.guests },
  ];
  return (
    <section className="border-y border-base-300/70 bg-white">
      <div className="container-x grid grid-cols-2 divide-base-300/70 py-8 md:grid-cols-4 md:divide-x">
        {items.map((i) => (
          <div key={i.label} className="px-4 py-3 text-center">
            <p className="font-display text-3xl font-semibold text-secondary sm:text-4xl">
              {s ? (i.value || 0).toLocaleString() : <span className="skeleton inline-block h-9 w-16" />}
              {s && "+"}
            </p>
            <p className="mt-1 text-sm text-base-content/60">{i.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ---------- Featured packages (dynamic) ---------- */
export function FeaturedPackages() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState("");
  const load = () => {
    setError("");
    setItems(null);
    api("/packages/featured").then(setItems).catch((e) => setError(e.message));
  };
  useEffect(load, []);
  return (
    <section className="container-x py-20 lg:py-24">
      <SectionHeading
        align="left"
        eyebrow="Featured packages"
        title="Crowd favourites, ready to book"
        text="Fixed per-person pricing and a complete menu on every package, so there's no haggling and no surprises."
        action={
          <Link href="/packages" className="btn btn-outline btn-primary">
            View all packages <ArrowRight className="h-4 w-4" />
          </Link>
        }
      />
      {error ? (
        <ErrorState message={error} onRetry={load} />
      ) : !items ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <CardSkeleton count={3} />
        </div>
      ) : items.length === 0 ? (
        <EmptyState icon={UtensilsCrossed} title="No packages yet" text="Our caterers are cooking up new packages. Check back soon!" />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((p, i) => (
            <PackageCard key={p._id} pkg={p} index={i} />
          ))}
        </div>
      )}
    </section>
  );
}

/* ---------- How it works ---------- */
const steps = [
  { icon: Search, title: "Explore packages", text: "Browse by occasion, budget and guest count. Every dish is listed up front." },
  { icon: ClipboardList, title: "Submit your event", text: "Share the date, venue and guests. We calculate the total instantly." },
  { icon: BadgeCheck, title: "Get it confirmed", text: "Your caterer accepts the request. No advance payment needed." },
  { icon: PartyPopper, title: "Enjoy your event", text: "Track preparation live, then pay securely once you're served." },
];

export function HowItWorks() {
  return (
    <section className="bg-secondary text-secondary-content">
      <div className="container-x py-20 lg:py-24">
        <div className="mb-12 max-w-2xl">
          <span className="eyebrow text-accent">How CaterPro works</span>
          <h2 className="mt-2 text-3xl font-semibold sm:text-4xl">From first bite to final bill in four steps</h2>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <motion.div
              key={s.title}
              {...inView(i * 0.08)}
              className="group relative rounded-box border border-secondary-content/10 bg-secondary-content/[0.04] p-6 transition hover:bg-secondary-content/[0.08]"
            >
              <span className="font-display text-5xl font-semibold text-secondary-content/10">0{i + 1}</span>
              <span className="absolute right-6 top-6 grid h-12 w-12 place-items-center rounded-2xl bg-accent text-accent-content transition-transform group-hover:-rotate-6 group-hover:scale-110">
                <s.icon className="h-6 w-6" />
              </span>
              <h3 className="mt-4 text-xl font-semibold">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-secondary-content/70">{s.text}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- Categories ---------- */
export function Categories() {
  const [cats, setCats] = useState(null);
  useEffect(() => {
    api("/categories").then(setCats).catch(() => setCats([]));
  }, []);
  return (
    <section className="container-x py-20 lg:py-24">
      <SectionHeading
        eyebrow="Popular categories"
        title="Catering for every kind of gathering"
        text="Weddings and boardrooms, birthdays and backyard picnics. Pick an occasion to see packages designed for it."
      />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
        {!cats
          ? Array.from({ length: 5 }).map((_, i) => <div key={i} className="skeleton aspect-[3/4] rounded-box" />)
          : cats.slice(0, 5).map((c, i) => (
              <motion.div key={c._id} {...inView(i * 0.06)}>
                <Link
                  href={`/packages?category=${c.slug}`}
                  className="group relative block aspect-[3/4] overflow-hidden rounded-box shadow-soft"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={c.image} alt={c.name} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
                  <div className="absolute inset-0 bg-gradient-to-t from-neutral/90 via-neutral/30 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-5 text-neutral-content">
                    <h3 className="text-xl font-semibold">{c.name}</h3>
                    <p className="mt-1 line-clamp-2 text-xs text-neutral-content/75">{c.description}</p>
                    <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-accent">
                      {c.packageCount} package{c.packageCount === 1 ? "" : "s"}
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </span>
                  </div>
                </Link>
              </motion.div>
            ))}
      </div>
    </section>
  );
}

/* ---------- Why choose ---------- */
const reasons = [
  { icon: ShieldCheck, title: "Verified Catering Partners", text: "Every caterer is reviewed and approved by our team before they can list a package." },
  { icon: SlidersHorizontal, title: "Flexible Catering Packages", text: "From 30-guest family lunches to 1,000-guest weddings, filtered to your budget." },
  { icon: Tags, title: "Transparent Pricing", text: "One fixed price per person. Your total is calculated automatically, never negotiated." },
  { icon: LayoutDashboard, title: "Easy Booking Management", text: "Track every request, confirmation and event stage from a single dashboard." },
  { icon: CreditCard, title: "Secure Online Payments", text: "Pay in full only after your event, through a verified Stripe checkout." },
];

export function WhyChoose() {
  return (
    <section className="bg-base-200/60">
      <div className="container-x grid items-center gap-14 py-20 lg:grid-cols-2 lg:py-24">
        <motion.div {...inView()} className="relative">
          <div className="overflow-hidden rounded-[2rem]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={IMG.banquet} alt="Banquet table set for an event" className="aspect-[4/5] w-full object-cover" />
          </div>
          <div className="absolute -right-3 top-10 rounded-2xl bg-white p-4 shadow-lift sm:-right-6">
            <p className="flex items-center gap-1 font-display text-3xl font-semibold text-primary">
              4.8 <Star className="h-6 w-6 fill-accent text-accent" />
            </p>
            <p className="text-xs text-base-content/60">Average event rating</p>
          </div>
          <div className="absolute -bottom-5 left-6 flex items-center gap-3 rounded-2xl bg-neutral p-4 text-neutral-content shadow-lift">
            <CalendarHeart className="h-8 w-8 text-accent" />
            <div>
              <p className="text-sm font-semibold">Pay after service</p>
              <p className="text-xs text-neutral-content/65">Zero advance, zero risk</p>
            </div>
          </div>
        </motion.div>
        <div>
          <SectionHeading
            align="left"
            eyebrow="Why choose CaterPro"
            title="Catering without the phone calls, follow-ups and guesswork"
          />
          <ul className="space-y-5">
            {reasons.map((r, i) => (
              <motion.li key={r.title} {...inView(i * 0.06)} className="flex gap-4">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-primary/10 text-primary">
                  <r.icon className="h-6 w-6" />
                </span>
                <div>
                  <h3 className="font-sans text-lg font-semibold">{r.title}</h3>
                  <p className="text-sm leading-relaxed text-base-content/65">{r.text}</p>
                </div>
              </motion.li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* ---------- Testimonials (dynamic) ---------- */
export function Testimonials() {
  const [items, setItems] = useState(null);
  useEffect(() => {
    api("/testimonials").then(setItems).catch(() => setItems([]));
  }, []);
  if (items && items.length === 0) return null;
  return (
    <section className="container-x py-20 lg:py-24">
      <SectionHeading eyebrow="Testimonials" title="Hosts who stopped worrying about the food" />
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {!items
          ? Array.from({ length: 3 }).map((_, i) => <div key={i} className="skeleton h-56 rounded-box" />)
          : items.slice(0, 6).map((t, i) => (
              <motion.figure key={t._id} {...inView(i * 0.06)} className="card-surface flex h-full flex-col p-6">
                <Quote className="h-8 w-8 text-accent" />
                <div className="mt-3 flex gap-0.5">
                  {Array.from({ length: 5 }).map((_, k) => (
                    <Star key={k} className={`h-4 w-4 ${k < t.rating ? "fill-accent text-accent" : "text-base-300"}`} />
                  ))}
                </div>
                <blockquote className="mt-3 flex-1 text-[15px] leading-relaxed text-base-content/80">“{t.comment}”</blockquote>
                <figcaption className="mt-5 flex items-center gap-3 border-t border-base-300/70 pt-4">
                  {t.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={t.image} alt={t.name} className="h-10 w-10 rounded-full object-cover" />
                  ) : (
                    <span className="grid h-10 w-10 place-items-center rounded-full bg-secondary font-semibold text-secondary-content">
                      {t.name?.[0]}
                    </span>
                  )}
                  <div>
                    <p className="font-semibold">{t.name}</p>
                    <p className="text-xs text-base-content/60">
                      {t.eventType} · {t.packageName}
                    </p>
                  </div>
                </figcaption>
              </motion.figure>
            ))}
      </div>
    </section>
  );
}

/* ---------- Partner CTA ---------- */
export function PartnerCTA() {
  return (
    <section className="container-x pb-24">
      <motion.div
        {...inView()}
        className="relative overflow-hidden rounded-[2rem] bg-neutral px-6 py-14 text-neutral-content sm:px-12 lg:px-16"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={IMG.chef} alt="" className="absolute inset-y-0 right-0 hidden h-full w-1/2 object-cover opacity-50 lg:block" />
        <div className="absolute inset-y-0 right-0 hidden w-1/2 bg-gradient-to-r from-neutral to-transparent lg:block" />
        <div className="relative max-w-xl">
          <span className="eyebrow text-accent">
            <Store className="h-4 w-4" /> For catering businesses
          </span>
          <h2 className="mt-3 text-3xl font-semibold sm:text-4xl">Fill your calendar with events, not phone calls</h2>
          <p className="mt-4 text-neutral-content/70">
            List your packages, receive ready-to-confirm booking requests, manage event progress and get paid online. Join
            CaterPro&apos;s network of verified caterers.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/become-partner" className="btn btn-accent btn-lg px-7">
              Become a Catering Partner <ArrowRight className="h-5 w-5" />
            </Link>
            <Link href="/about" className="btn btn-lg btn-ghost text-neutral-content hover:bg-neutral-content/10">
              Learn more
            </Link>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
