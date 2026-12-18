import Link from "next/link";
import { Home, ShieldX } from "lucide-react";
import Logo from "@/components/ui/Logo";

export const metadata = { title: "Access denied" };

export default function Unauthorized() {
  return (
    <div className="bg-grain flex min-h-screen flex-col">
      <div className="container-x py-6">
        <Logo />
      </div>
      <div className="container-x flex flex-1 flex-col items-center justify-center py-16 text-center">
        <span className="grid h-20 w-20 place-items-center rounded-full bg-error/10 text-error">
          <ShieldX className="h-10 w-10" />
        </span>
        <h1 className="mt-6 text-3xl font-semibold sm:text-4xl">You don&apos;t have access to this page</h1>
        <p className="mt-3 max-w-md text-base-content/65">
          This area is reserved for a different account type. If you think this is a mistake, log in with the right account or contact support.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn btn-primary">
            <Home className="h-4 w-4" /> Back to homepage
          </Link>
          <Link href="/auth/redirect" className="btn btn-outline">
            Go to my dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
