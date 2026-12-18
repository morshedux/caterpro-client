"use client";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, BadgeCheck, CalendarCheck2, Star } from "lucide-react";
import { IMG } from "@/lib/images";

const fade = (d = 0) => ({
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, delay: d, ease: [0.22, 1, 0.36, 1] },
});

export default function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="bg-grain absolute inset-0 -z-10 opacity-60" />
      <div className="container-x grid items-center gap-12 pb-20 pt-10 lg:grid-cols-[1.05fr_1fr] lg:pb-28 lg:pt-16">
        <div>
          <motion.span {...fade(0)} className="eyebrow rounded-full bg-primary/10 px-3 py-1.5">
            <BadgeCheck className="h-4 w-4" /> Verified caterers · Pay after the event
          </motion.span>
          <motion.h1 {...fade(0.08)} className="mt-6 text-[2.6rem] font-semibold leading-[1.05] sm:text-6xl lg:text-[4.2rem]">
            Food your guests <br className="hidden sm:block" />
            will <em className="relative not-italic text-primary">
              remember
              <svg viewBox="0 0 200 12" className="absolute -bottom-2 left-0 w-full text-accent" preserveAspectRatio="none">
                <path d="M2 9c40-6 120-8 196-3" stroke="currentColor" strokeWidth="4" fill="none" strokeLinecap="round" />
              </svg>
            </em>
            .
          </motion.h1>
          <motion.p {...fade(0.16)} className="mt-6 max-w-xl text-lg leading-relaxed text-base-content/70">
            Compare fixed-price catering packages from trusted caterers, see every dish before you book, and track your event from
            confirmation to the last dessert. All in one place.
          </motion.p>
          <motion.div {...fade(0.24)} className="mt-8 flex flex-wrap gap-3">
            <Link href="/packages" className="btn btn-primary btn-lg px-7 shadow-lift">
              Explore Catering Services <ArrowRight className="h-5 w-5" />
            </Link>
            <Link href="/become-partner" className="btn btn-lg btn-outline border-base-content/20 px-7 hover:border-secondary hover:bg-secondary hover:text-secondary-content">
              Become a Catering Partner
            </Link>
          </motion.div>
          <motion.div {...fade(0.32)} className="mt-10 flex items-center gap-5">
            <div className="flex -space-x-3">
              {[IMG.curry, IMG.polao, IMG.dessert, IMG.spread].map((src) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={src} src={src.replace("w=1200", "w=96")} alt="" className="h-10 w-10 rounded-full border-2 border-base-100 object-cover" />
              ))}
            </div>
            <div className="text-sm">
              <div className="flex items-center gap-0.5 text-accent">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-current" />
                ))}
              </div>
              <p className="text-base-content/65">Loved by hosts across Dhaka & Chattogram</p>
            </div>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="relative"
        >
          <div className="grid grid-cols-5 grid-rows-6 gap-3 sm:gap-4" style={{ height: "min(560px, 110vw)" }}>
            <div className="col-span-3 row-span-6 overflow-hidden rounded-[2rem]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={IMG.heroBuffet} alt="Catering buffet" className="h-full w-full object-cover" />
            </div>
            <div className="col-span-2 row-span-3 overflow-hidden rounded-[2rem]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={IMG.weddingTable} alt="Wedding reception table" className="h-full w-full object-cover" />
            </div>
            <div className="col-span-2 row-span-3 overflow-hidden rounded-[2rem]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={IMG.biryani} alt="Kacchi biryani" className="h-full w-full object-cover" />
            </div>
          </div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="absolute -bottom-6 left-4 flex items-center gap-3 rounded-2xl border border-base-300 bg-white p-4 shadow-lift sm:left-8"
          >
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-success/10 text-success">
              <CalendarCheck2 className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-semibold">Booking confirmed</p>
              <p className="text-xs text-base-content/60">Wedding · 250 guests · No advance</p>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
