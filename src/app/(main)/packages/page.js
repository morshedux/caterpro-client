import { Suspense } from "react";
import PackageBrowser from "@/components/PackageBrowser";
import { Spinner } from "@/components/ui/States";

export const metadata = { title: "Catering Packages" };

export default function PackagesPage() {
  return (
    <>
      <section className="bg-grain border-b border-base-300/70 bg-base-200/50">
        <div className="container-x py-14">
          <span className="eyebrow">Catering services</span>
          <h1 className="mt-2 text-4xl font-semibold sm:text-5xl">Find the right package for your event</h1>
          <p className="mt-3 max-w-2xl text-base-content/65">
            Compare fixed-price packages from verified caterers. Open any package to see its full menu before you book.
          </p>
        </div>
      </section>
      <section className="container-x py-10">
        <Suspense fallback={<Spinner />}>
          <PackageBrowser />
        </Suspense>
      </section>
    </>
  );
}
