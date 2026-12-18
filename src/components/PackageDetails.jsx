"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { motion } from "motion/react";
import { BadgeCheck, CalendarCheck, ChevronRight, Heart, Info, MapPin, Phone, Star, Users, UtensilsCrossed, X } from "lucide-react";
import { api } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { categoryLabel, formatBDT, formatDate, FOOD_CATEGORIES } from "@/lib/utils";
import { ErrorState, FullPageLoader } from "./ui/States";
import { useWishlist } from "./Providers";
import BookingForm from "./BookingForm";

export function MenuGrid({ items = [] }) {
  const groups = FOOD_CATEGORIES.map((c) => [c, items.filter((m) => m.foodCategory === c)]).filter(([, l]) => l.length);
  return (
    <div className="space-y-8">
      {groups.map(([cat, list]) => (
        <div key={cat}>
          <h4 className="mb-3 flex items-center gap-2 font-sans text-sm font-semibold uppercase tracking-wider text-base-content/60">
            {cat} <span className="badge badge-sm badge-ghost">{list.length}</span>
          </h4>
          <div className="grid gap-4 sm:grid-cols-2">
            {list.map((m) => (
              <div key={m._id || m.name} className="flex h-full gap-4 rounded-box border border-base-300/70 bg-white p-3">
                <div className="h-20 w-20 shrink-0 overflow-hidden rounded-field bg-base-200">
                  {m.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={m.image} alt={m.name} className="h-full w-full object-cover" />
                  ) : (
                    <div className="grid h-full w-full place-items-center text-primary/40">
                      <UtensilsCrossed className="h-7 w-7" />
                    </div>
                  )}
                </div>
                <div className="min-w-0">
                  <p className="font-semibold">{m.name}</p>
                  <p className="mt-0.5 line-clamp-2 text-sm text-base-content/65">{m.description}</p>
                  <span className="badge badge-xs badge-soft badge-secondary mt-1.5">{m.foodCategory}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export default function PackageDetails({ id }) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session } = useSession();
  const { has, toggle } = useWishlist();
  const [pkg, setPkg] = useState(null);
  const [error, setError] = useState("");
  const [booking, setBooking] = useState(false);
  const [activeImg, setActiveImg] = useState(0);

  const load = () => {
    setError("");
    api(`/packages/${id}`)
      .then(setPkg)
      .catch((e) => setError(e.status === 404 || e.status === 400 ? "This package doesn't exist or was removed." : e.message));
  };
  useEffect(load, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (error) return <div className="container-x py-16"><ErrorState message={error} onRetry={load} /></div>;
  if (!pkg) return <FullPageLoader />;

  const role = session?.user?.role;
  const images = [pkg.image, ...(pkg.gallery || [])].filter(Boolean);
  const unavailable = pkg.visibility !== "public";
  const biz = pkg.manager?.business;

  const onBook = () => {
    if (!session) return router.push(`/login?redirect=${encodeURIComponent(pathname)}`);
    setBooking(true);
  };

  return (
    <div className="container-x py-8 lg:py-12">
      <nav className="mb-6 flex items-center gap-1 text-sm text-base-content/60" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-primary">Home</Link>
        <ChevronRight className="h-4 w-4" />
        <Link href="/packages" className="hover:text-primary">Packages</Link>
        <ChevronRight className="h-4 w-4" />
        <span className="truncate text-base-content">{pkg.name}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-[1.5fr_1fr]">
        <div className="min-w-0">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="overflow-hidden rounded-[1.75rem] bg-base-200">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={images[activeImg]} alt={pkg.name} className="aspect-[16/10] w-full object-cover" />
          </motion.div>
          {images.length > 1 && (
            <div className="mt-3 grid grid-cols-5 gap-3">
              {images.map((src, i) => (
                <button
                  key={src + i}
                  onClick={() => setActiveImg(i)}
                  className={`overflow-hidden rounded-xl border-2 transition ${i === activeImg ? "border-primary" : "border-transparent opacity-70 hover:opacity-100"}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt="" className="aspect-square w-full object-cover" />
                </button>
              ))}
            </div>
          )}

          <div className="mt-8">
            <div className="flex flex-wrap items-center gap-2">
              <Link href={`/packages?category=${pkg.category}`} className="badge badge-soft badge-primary">
                {pkg.categoryInfo?.name || categoryLabel(pkg.category)}
              </Link>
              <span className="flex items-center gap-1 text-sm">
                <Star className="h-4 w-4 fill-accent text-accent" />
                <b>{pkg.rating ? pkg.rating.toFixed(1) : "New"}</b>
                <span className="text-base-content/55">({pkg.reviewCount || 0} reviews)</span>
              </span>
              <span className="text-sm text-base-content/55">· {pkg.completedEvents} events served</span>
            </div>
            <h1 className="mt-3 text-4xl font-semibold leading-tight sm:text-5xl">{pkg.name}</h1>
            <p className="mt-4 whitespace-pre-line text-[17px] leading-relaxed text-base-content/75">{pkg.description}</p>
          </div>

          {pkg.serviceIncludes?.length > 0 && (
            <div className="mt-8">
              <h2 className="text-2xl font-semibold">What&apos;s included</h2>
              <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                {pkg.serviceIncludes.map((s) => (
                  <li key={s} className="flex items-center gap-2 text-sm">
                    <BadgeCheck className="h-5 w-5 shrink-0 text-success" /> {s}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-10">
            <h2 className="text-2xl font-semibold">
              Full menu <span className="text-base text-base-content/50">({pkg.menuItems?.length} items)</span>
            </h2>
            <p className="mb-6 mt-1 text-sm text-base-content/60">Every dish below is served to all your guests.</p>
            <MenuGrid items={pkg.menuItems} />
          </div>

          {pkg.additionalInfo && (
            <div className="mt-10 rounded-box border border-info/20 bg-info/5 p-5">
              <h3 className="flex items-center gap-2 font-sans font-semibold">
                <Info className="h-5 w-5 text-info" /> Additional information
              </h3>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-base-content/75">{pkg.additionalInfo}</p>
            </div>
          )}

          {pkg.reviews?.length > 0 && (
            <div className="mt-10">
              <h2 className="mb-4 text-2xl font-semibold">Guest reviews</h2>
              <div className="space-y-4">
                {pkg.reviews.map((r) => (
                  <div key={r._id} className="card-surface p-5">
                    <div className="flex items-center justify-between">
                      <p className="font-semibold">{r.name}</p>
                      <span className="text-xs text-base-content/50">{formatDate(r.createdAt)}</span>
                    </div>
                    <div className="mt-1 flex gap-0.5">
                      {Array.from({ length: 5 }).map((_, k) => (
                        <Star key={k} className={`h-4 w-4 ${k < r.rating ? "fill-accent text-accent" : "text-base-300"}`} />
                      ))}
                    </div>
                    <p className="mt-2 text-sm text-base-content/75">{r.comment}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
          <div className="card-surface p-6">
            <p className="text-sm text-base-content/60">Price per person</p>
            <p className="font-display text-4xl font-semibold text-primary">{formatBDT(pkg.pricePerPerson)}</p>
            <ul className="mt-5 space-y-3 text-sm">
              <li className="flex justify-between">
                <span className="flex items-center gap-2 text-base-content/65"><Users className="h-4 w-4" /> Minimum guests</span>
                <b>{pkg.minGuests}</b>
              </li>
              <li className="flex justify-between">
                <span className="flex items-center gap-2 text-base-content/65"><UtensilsCrossed className="h-4 w-4" /> Menu items</span>
                <b>{pkg.menuItems?.length}</b>
              </li>
              <li className="flex justify-between">
                <span className="flex items-center gap-2 text-base-content/65"><CalendarCheck className="h-4 w-4" /> Starting total</span>
                <b>{formatBDT(pkg.pricePerPerson * pkg.minGuests)}</b>
              </li>
            </ul>
            {unavailable ? (
              <div className="alert alert-warning mt-6 text-sm">This package is currently unavailable for booking.</div>
            ) : role && role !== "customer" ? (
              <div className="alert mt-6 text-sm">Only customer accounts can book packages.</div>
            ) : (
              <button onClick={onBook} className="btn btn-primary btn-lg mt-6 w-full">
                Book This Package
              </button>
            )}
            <button onClick={() => toggle(pkg._id)} className="btn btn-ghost btn-sm mt-2 w-full">
              <Heart className={`h-4 w-4 ${has(pkg._id) ? "fill-primary text-primary" : ""}`} />
              {has(pkg._id) ? "Saved to wishlist" : "Save for later"}
            </button>
            <p className="mt-3 text-center text-xs text-base-content/55">No advance payment · Pay after your event</p>
          </div>

          <div className="card-surface p-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-base-content/50">Catered by</p>
            <div className="mt-3 flex items-center gap-3">
              {biz?.image || pkg.manager?.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={biz?.image || pkg.manager?.image} alt="" className="h-14 w-14 rounded-2xl object-cover" />
              ) : (
                <span className="grid h-14 w-14 place-items-center rounded-2xl bg-secondary font-display text-xl text-secondary-content">
                  {(biz?.name || pkg.managerName || "C")[0]}
                </span>
              )}
              <div className="min-w-0">
                <p className="flex items-center gap-1 font-semibold">
                  {biz?.name || pkg.managerName} <BadgeCheck className="h-4 w-4 text-info" />
                </p>
                <p className="text-sm text-base-content/60">Managed by {pkg.manager?.name}</p>
              </div>
            </div>
            {biz?.description && <p className="mt-4 text-sm leading-relaxed text-base-content/70">{biz.description}</p>}
            <ul className="mt-4 space-y-2 text-sm text-base-content/70">
              {biz?.address && (
                <li className="flex gap-2"><MapPin className="h-4 w-4 shrink-0 text-primary" /> {biz.address}</li>
              )}
              {biz?.phone && (
                <li className="flex gap-2"><Phone className="h-4 w-4 shrink-0 text-primary" /> {biz.phone}</li>
              )}
            </ul>
          </div>
        </aside>
      </div>

      {booking && (
        <div className="modal modal-open modal-bottom sm:modal-middle" role="dialog" aria-modal="true">
          <div className="modal-box max-w-2xl">
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <h3 className="text-2xl font-semibold">Book {pkg.name}</h3>
                <p className="text-sm text-base-content/60">Tell us about your event. The caterer will confirm availability.</p>
              </div>
              <button className="btn btn-ghost btn-sm btn-square" onClick={() => setBooking(false)} aria-label="Close">
                <X className="h-5 w-5" />
              </button>
            </div>
            <BookingForm pkg={pkg} onClose={() => setBooking(false)} />
          </div>
          <button className="modal-backdrop" onClick={() => setBooking(false)} aria-label="Close" />
        </div>
      )}
    </div>
  );
}
