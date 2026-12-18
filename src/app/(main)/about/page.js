import Link from "next/link";
import { ArrowRight, HeartHandshake, Scale, ShieldCheck, Sparkles } from "lucide-react";
import { IMG } from "@/lib/images";

export const metadata = { title: "About Us" };

const values = [
  { icon: Scale, title: "Fair & transparent", text: "Fixed per-person pricing, calculated by our system and never renegotiated at the door." },
  { icon: ShieldCheck, title: "Trust first", text: "Every caterer is reviewed by our team, and you pay only after the food is served." },
  { icon: HeartHandshake, title: "Good for caterers", text: "Small kitchens get the same tools and visibility as the big names." },
  { icon: Sparkles, title: "Delightfully simple", text: "Booking a caterer should feel as easy as ordering dinner." },
];

export default function AboutPage() {
  return (
    <>
      <section className="container-x grid items-center gap-12 py-16 lg:grid-cols-2 lg:py-24">
        <div>
          <span className="eyebrow">About CaterPro</span>
          <h1 className="mt-3 text-4xl font-semibold leading-tight sm:text-5xl">We make booking great food the easiest part of any celebration</h1>
          <p className="mt-5 text-lg leading-relaxed text-base-content/70">
            Planning an event in Bangladesh used to mean dozens of calls, handwritten quotations and nervous advance payments.
            CaterPro brings customers and professional caterers onto one transparent platform, from the first search to the final payment.
          </p>
          <Link href="/packages" className="btn btn-primary mt-8">
            Explore packages <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={IMG.weddingHall} alt="Wedding hall" className="aspect-[3/4] w-full rounded-[1.75rem] object-cover" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={IMG.thali} alt="Traditional thali" className="mt-12 aspect-[3/4] w-full rounded-[1.75rem] object-cover" />
        </div>
      </section>

      <section className="bg-secondary text-secondary-content">
        <div className="container-x grid gap-8 py-14 text-center sm:grid-cols-3">
          {[
            ["2024", "Founded in Dhaka"],
            ["64", "Districts we aim to serve"],
            ["0 ৳", "Advance payment required"],
          ].map(([n, l]) => (
            <div key={l}>
              <p className="font-display text-5xl font-semibold text-accent">{n}</p>
              <p className="mt-2 text-secondary-content/75">{l}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container-x py-20">
        <div className="mx-auto max-w-2xl text-center">
          <span className="eyebrow">What we believe</span>
          <h2 className="mt-2 text-3xl font-semibold sm:text-4xl">Our values</h2>
        </div>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {values.map((v) => (
            <div key={v.title} className="card-surface h-full p-6 transition hover:-translate-y-1 hover:shadow-lift">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-primary/10 text-primary">
                <v.icon className="h-6 w-6" />
              </span>
              <h3 className="mt-4 font-sans text-lg font-semibold">{v.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-base-content/65">{v.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container-x pb-24">
        <div className="grid items-center gap-10 rounded-[2rem] bg-base-200/70 p-8 sm:p-12 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <h2 className="text-3xl font-semibold">Our story</h2>
            <p className="mt-4 leading-relaxed text-base-content/70">
              CaterPro started after a family wedding where three caterers quoted three different prices for the same menu. We
              realised hosts needed clarity and caterers needed a better way to run their business. Today, customers compare complete
              menus side by side, caterers manage every event from a dashboard, and payments only happen once the job is done.
            </p>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={IMG.chef} alt="Chef cooking" className="aspect-[4/3] w-full rounded-[1.5rem] object-cover" />
        </div>
      </section>
    </>
  );
}
