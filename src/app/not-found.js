import Link from "next/link";
import { Home, Search } from "lucide-react";
import Logo from "@/components/ui/Logo";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <div className="bg-grain flex min-h-screen flex-col">
      <div className="container-x py-6">
        <Logo />
      </div>
      <div className="container-x flex flex-1 flex-col items-center justify-center py-16 text-center">
        <p className="font-display text-[8rem] font-semibold leading-none text-primary/15 sm:text-[11rem]">404</p>
        <h1 className="-mt-6 text-3xl font-semibold sm:text-4xl">This plate is empty</h1>
        <p className="mt-3 max-w-md text-base-content/65">The page you&apos;re looking for was moved, removed, or never made it out of the kitchen.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn btn-primary">
            <Home className="h-4 w-4" /> Back to homepage
          </Link>
          <Link href="/packages" className="btn btn-outline">
            <Search className="h-4 w-4" /> Browse packages
          </Link>
        </div>
      </div>
    </div>
  );
}
