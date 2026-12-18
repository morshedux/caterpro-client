import Link from "next/link";

/** CaterPro mark: a cloche (serving dome) drawn as a single monoline glyph */
export function LogoMark({ className = "h-9 w-9" }) {
  return (
    <span className={`grid place-items-center rounded-xl bg-primary text-primary-content ${className}`}>
      <svg viewBox="0 0 32 32" className="h-[62%] w-[62%]" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
        <path d="M5 22h22" />
        <path d="M7.5 22a8.5 8.5 0 0 1 17 0" />
        <path d="M16 11.5V9" />
        <circle cx="16" cy="7.6" r="1.4" fill="currentColor" stroke="none" />
        <path d="M11 17.5a5 5 0 0 1 3-2.6" opacity=".7" />
      </svg>
    </span>
  );
}

export default function Logo({ light = false, href = "/" }) {
  return (
    <Link href={href} className="group inline-flex items-center gap-2.5" aria-label="CaterPro home">
      <LogoMark />
      <span className={`font-display text-[1.45rem] font-semibold leading-none ${light ? "text-neutral-content" : "text-base-content"}`}>
        Cater<span className="text-primary">Pro</span>
      </span>
    </Link>
  );
}
