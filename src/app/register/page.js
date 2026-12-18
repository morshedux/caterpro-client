import { Suspense } from "react";
import AuthShell from "@/components/auth/AuthShell";
import RegisterForm from "@/components/auth/RegisterForm";
import { Spinner } from "@/components/ui/States";
import { IMG } from "@/lib/images";

export const metadata = { title: "Create an account" };

export default function RegisterPage() {
  return (
    <AuthShell title="Create your account" subtitle="Book trusted caterers in minutes, with no advance payment." image={IMG.banquet}>
      <Suspense fallback={<Spinner />}>
        <RegisterForm />
      </Suspense>
    </AuthShell>
  );
}
