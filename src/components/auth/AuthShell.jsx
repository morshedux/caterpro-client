import Logo from "../ui/Logo";
import { IMG } from "@/lib/images";

export default function AuthShell({ title, subtitle, children, image = IMG.weddingHall }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden overflow-hidden lg:block">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-neutral via-neutral/50 to-neutral/10" />
        <div className="absolute inset-x-0 bottom-0 p-12 text-neutral-content">
          <p className="font-display text-3xl font-semibold leading-snug">
            “Plan the celebration. <br /> We&apos;ll take care of the plates.”
          </p>
          <p className="mt-3 text-sm text-neutral-content/70">Verified caterers · Fixed pricing · Pay after your event</p>
        </div>
      </div>
      <div className="flex flex-col px-6 py-8 sm:px-12">
        <Logo />
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
          <h1 className="text-3xl font-semibold sm:text-4xl">{title}</h1>
          {subtitle && <p className="mt-2 text-base-content/65">{subtitle}</p>}
          <div className="mt-8">{children}</div>
        </div>
      </div>
    </div>
  );
}
