"use client";
import { Suspense } from "react";
import PackageBrowser from "@/components/PackageBrowser";
import { PageHeader } from "@/components/dashboard/Widgets";
import { Spinner } from "@/components/ui/States";

export default function CustomerPackages() {
  return (
    <>
      <PageHeader title="Explore catering packages" text="Open a package to see its full menu and submit a booking request." />
      <Suspense fallback={<Spinner />}>
        <PackageBrowser />
      </Suspense>
    </>
  );
}
