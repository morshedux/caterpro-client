import { Fraunces, Plus_Jakarta_Sans } from "next/font/google";
import Providers from "@/components/Providers";
import "./globals.css";

const display = Fraunces({
  variable: "--font-display-serif",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const body = Plus_Jakarta_Sans({
  variable: "--font-body",
  subsets: ["latin"],
});

export const metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: {
    default: "CaterPro – Book trusted caterers for every occasion",
    template: "%s | CaterPro",
  },
  description:
    "CaterPro is a catering service management platform. Compare catering packages, book verified caterers for weddings, corporate and family events, and pay after your event.",
  keywords: ["catering", "Bangladesh", "wedding catering", "corporate catering", "event food"],
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-theme="caterpro" className={`${display.variable} ${body.variable} antialiased`}>
      <body className="flex min-h-screen flex-col">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
