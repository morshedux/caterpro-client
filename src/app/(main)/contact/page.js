import ContactForm from "@/components/ContactForm";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { SocialIcon, SOCIAL_LINKS } from "@/components/ui/Social";

export const metadata = { title: "Contact" };

const info = [
  { icon: MapPin, title: "Visit us", text: "House 42, Road 11, Banani, Dhaka 1213" },
  { icon: Phone, title: "Call us", text: "+880 1711-000000" },
  { icon: Mail, title: "Email", text: "hello@caterpro.app" },
  { icon: Clock, title: "Support hours", text: "Sat – Thu, 9:00 AM – 9:00 PM" },
];

export default function ContactPage() {
  return (
    <>
      <section className="bg-grain border-b border-base-300/70 bg-base-200/50">
        <div className="container-x py-14">
          <span className="eyebrow">Contact</span>
          <h1 className="mt-2 text-4xl font-semibold sm:text-5xl">We&apos;d love to hear from you</h1>
          <p className="mt-3 max-w-2xl text-base-content/65">Questions about a booking, partnership or payment? Our team replies within one business day.</p>
        </div>
      </section>
      <section className="container-x grid gap-10 py-14 lg:grid-cols-[1fr_1.4fr]">
        <div className="space-y-4">
          {info.map((i) => (
            <div key={i.title} className="card-surface flex gap-4 p-5">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-primary/10 text-primary">
                <i.icon className="h-5 w-5" />
              </span>
              <div>
                <p className="font-semibold">{i.title}</p>
                <p className="text-sm text-base-content/65">{i.text}</p>
              </div>
            </div>
          ))}
          <div className="flex gap-2 pt-2">
            {SOCIAL_LINKS.map((s) => (
              <a key={s.name} href={s.href} target="_blank" rel="noreferrer" aria-label={s.label} className="btn btn-circle btn-outline btn-sm border-base-300">
                <SocialIcon name={s.name} />
              </a>
            ))}
          </div>
        </div>
        <ContactForm />
      </section>
    </>
  );
}
