import PartnerApply from "@/components/PartnerApply";
import { IMG } from "@/lib/images";
import { BadgeCheck, CalendarRange, CreditCard, LineChart } from "lucide-react";

export const metadata = { title: "Become a Catering Partner" };

const perks = [
  { icon: CalendarRange, title: "Ready-to-confirm requests", text: "Customers send complete event details. You just accept or decline." },
  { icon: LineChart, title: "A real business dashboard", text: "Packages, events, revenue and analytics in one place." },
  { icon: CreditCard, title: "Online payments", text: "Customers pay in full through Stripe once you mark the event complete." },
  { icon: BadgeCheck, title: "Verified badge", text: "Approved partners get a trust badge on every package." },
];

export default function BecomePartnerPage() {
  return (
    <>
      <section className="relative overflow-hidden bg-neutral text-neutral-content">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={IMG.chef} alt="" className="absolute inset-0 h-full w-full object-cover opacity-30" />
        <div className="container-x relative py-20">
          <span className="eyebrow text-accent">Partner programme</span>
          <h1 className="mt-3 max-w-3xl text-4xl font-semibold leading-tight sm:text-5xl">Grow your catering business with CaterPro</h1>
          <p className="mt-4 max-w-2xl text-lg text-neutral-content/75">
            Apply in two minutes. Our team reviews every caterer to keep the marketplace trustworthy.
          </p>
        </div>
      </section>
      <section className="container-x grid gap-12 py-16 lg:grid-cols-[1fr_1.2fr]">
        <div>
          <h2 className="text-3xl font-semibold">Why caterers join</h2>
          <ul className="mt-8 space-y-6">
            {perks.map((p) => (
              <li key={p.title} className="flex gap-4">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-accent/15 text-primary">
                  <p.icon className="h-6 w-6" />
                </span>
                <div>
                  <h3 className="font-sans text-lg font-semibold">{p.title}</h3>
                  <p className="text-sm text-base-content/65">{p.text}</p>
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-10 rounded-box border border-base-300 bg-base-200/50 p-5 text-sm text-base-content/70">
            <b className="text-base-content">How approval works:</b> create a normal account, submit this application, and an admin
            reviews it. Once approved, your account is upgraded to a Catering Manager account.
          </div>
        </div>
        <PartnerApply />
      </section>
    </>
  );
}
