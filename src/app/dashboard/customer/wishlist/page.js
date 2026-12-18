"use client";
import Link from "next/link";
import { useEffect } from "react";
import { Heart } from "lucide-react";
import { useApi } from "@/lib/useApi";
import { useWishlist } from "@/components/Providers";
import PackageCard from "@/components/PackageCard";
import { PageHeader } from "@/components/dashboard/Widgets";
import { CardSkeleton, EmptyState, ErrorState } from "@/components/ui/States";

export default function Wishlist() {
  const { ids } = useWishlist();
  const { data, setData, error, loading, reload } = useApi("/wishlist");

  // keep the grid in sync when hearts are toggled
  useEffect(() => {
    if (data) setData((d) => d.filter((p) => ids.includes(p._id)));
  }, [ids]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <PageHeader title="Wishlist" text="Packages you saved for later." />
      {error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : loading && !data ? (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3"><CardSkeleton count={3} /></div>
      ) : !data?.length ? (
        <EmptyState icon={Heart} title="Your wishlist is empty" text="Tap the heart on any package to save it here." action={<Link href="/dashboard/customer/packages" className="btn btn-primary btn-sm">Explore packages</Link>} />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {data.map((p, i) => <PackageCard key={p._id} pkg={p} index={i} />)}
        </div>
      )}
    </>
  );
}
