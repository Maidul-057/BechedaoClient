import Link from "next/link";

export function Logo({ light }: { light?: boolean }) {
  return (
    <Link href="/" className="inline-flex items-center gap-2" aria-label="Bechedaw.com home">
      <svg viewBox="0 0 64 64" className="size-8 shrink-0" aria-hidden>
        <path
          d="M20 6h34a6 6 0 0 1 6 6v40a6 6 0 0 1-6 6H20a6 6 0 0 1-4.600-2.100L4.500 36a6 6 0 0 1 0-8L15.400 8.100A6 6 0 0 1 20 6z"
          className={light ? "fill-secondary" : "fill-primary"}
        />
        <circle cx="17" cy="32" r="4.500" className={light ? "fill-neutral" : "fill-base-100"} />
        <path
          d="M30 20h20M30 32h14M30 44h20"
          strokeWidth="6"
          strokeLinecap="round"
          className={light ? "stroke-neutral" : "stroke-secondary"}
        />
      </svg>
      <span className="font-display text-[1.45rem] leading-none font-bold tracking-tight">
        Bechedaw<span className={light ? "text-secondary" : "text-primary"}>.com</span>
      </span>
    </Link>
  );
}
