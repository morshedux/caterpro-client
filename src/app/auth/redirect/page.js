"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";
import { dashboardHome } from "@/lib/utils";
import { FullPageLoader } from "@/components/ui/States";

/** After login (email or Google) send each role to its own dashboard */
export default function AuthRedirect() {
  const router = useRouter();
  const { data, isPending } = useSession();
  useEffect(() => {
    if (isPending) return;
    router.replace(data?.user ? dashboardHome(data.user.role) : "/login");
  }, [data, isPending, router]);
  return <FullPageLoader />;
}
