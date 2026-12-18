"use client";
import Link from "next/link";
import { motion } from "motion/react";
import { Heart, Star, Users } from "lucide-react";
import { categoryLabel, formatBDT } from "@/lib/utils";
import { useWishlist } from "./Providers";

export default function PackageCard({ pkg, index = 0, href }) {
  const { has, toggle } = useWishlist();
  const saved = has(pkg._id);
  const link = href || `/packages/${pkg._id}`;
  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.4, delay: (index % 3) * 0.06 }}
      className="group card-surface flex h-full flex-col overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-lift"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-base-200">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={pkg.image}
          alt={pkg.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <span className="badge absolute left-3 top-3 border-0 bg-white/95 font-medium text-base-content shadow-sm">
          {categoryLabel(pkg.category)}
        </span>
        <button
          onClick={() => toggle(pkg._id)}
          aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
          className="btn btn-circle btn-sm absolute right-3 top-3 border-0 bg-white/95 shadow-sm hover:bg-white"
        >
          <Heart className={`h-4 w-4 ${saved ? "fill-primary text-primary" : "text-base-content/70"}`} />
        </button>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="mb-1.5 flex items-center gap-1 text-xs text-base-content/60">
          <Star className="h-3.5 w-3.5 fill-accent text-accent" />
          <span className="font-semibold text-base-content">{pkg.rating ? pkg.rating.toFixed(1) : "New"}</span>
          {pkg.reviewCount > 0 && <span>({pkg.reviewCount})</span>}
          {pkg.managerName && <span className="truncate">· {pkg.managerName}</span>}
        </div>
        <h3 className="line-clamp-1 text-xl font-semibold">{pkg.name}</h3>
        <p className="mt-1.5 line-clamp-2 min-h-[2.5rem] text-sm text-base-content/65">{pkg.description}</p>
        <div className="mt-4 flex items-end justify-between border-t border-base-300/70 pt-4">
          <div>
            <p className="text-xs text-base-content/55">per person</p>
            <p className="font-display text-2xl font-semibold text-primary">{formatBDT(pkg.pricePerPerson)}</p>
          </div>
          <p className="flex items-center gap-1.5 text-sm text-base-content/70">
            <Users className="h-4 w-4" /> Min {pkg.minGuests} guests
          </p>
        </div>
        <Link href={link} className="btn btn-primary btn-outline mt-4 w-full group-hover:btn-active">
          View Details
        </Link>
      </div>
    </motion.article>
  );
}
