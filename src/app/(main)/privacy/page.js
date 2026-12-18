export const metadata = { title: "Privacy Policy" };

const sections = [
  ["Information we collect", "Your name, email address, profile photo and phone number when you register or sign in with Google, plus the event details you submit with a booking (date, venue, guest count and instructions)."],
  ["How we use it", "To create and manage your account, process booking requests, notify you about booking status and payments, and show caterers the details they need to serve your event."],
  ["Payments", "Card payments are processed by Stripe. CaterPro never sees or stores your full card details. We only keep a transaction ID, the amount and the payment status."],
  ["Sharing", "Your booking details are shared only with the caterer you book. We do not sell your personal information."],
  ["Cookies", "We use essential cookies to keep you signed in securely. No advertising cookies are used."],
  ["Your choices", "You can update your profile at any time from your dashboard, or contact us at hello@caterpro.app to delete your account."],
];

export default function PrivacyPage() {
  return (
    <section className="container-x max-w-3xl py-16">
      <span className="eyebrow">Legal</span>
      <h1 className="mt-2 text-4xl font-semibold">Privacy Policy</h1>
      <p className="mt-3 text-base-content/65">Last updated: December 2026</p>
      <div className="mt-10 space-y-8">
        {sections.map(([title, text]) => (
          <div key={title}>
            <h2 className="text-2xl font-semibold">{title}</h2>
            <p className="mt-2 leading-relaxed text-base-content/75">{text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
