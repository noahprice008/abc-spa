import { useId } from "react";
import { PRODUCT_NAME, SPA_NAME } from "@/lib/brand";
import { cn } from "@/lib/utils";

/** The Aurelle monogram. Inline SVG so it is sharp at any size and costs no request. */
export function LogoMark({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} role="img" aria-label={SPA_NAME}>
      <rect width="64" height="64" rx="16" fill="var(--primary)" />
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18.5 48 L32 14.5 L45.5 48" stroke="var(--background)" strokeWidth="4.2" />
        <circle cx="32" cy="37" r="3.6" fill="var(--champagne)" />
      </g>
    </svg>
  );
}

/** The SpaFlow mark: a calendar page filled with calm water. Same drawing as public/logo.svg. */
export function ProductMark({ className = "h-10 w-10" }: { className?: string }) {
  const id = useId();
  return (
    <svg viewBox="0 0 64 64" className={className} role="img" aria-label={PRODUCT_NAME}>
      <defs>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#37C2EE" />
          <stop offset="1" stopColor="#0A5FC0" />
        </linearGradient>
        <clipPath id={`${id}c`}>
          <rect x="6" y="10" width="52" height="48" rx="13" />
        </clipPath>
      </defs>
      <rect x="6" y="10" width="52" height="48" rx="13" fill={`url(#${id}g)`} />
      <g clipPath={`url(#${id}c)`}>
        <path d="M2 44C16 32 24 34 32 41C40 48 48 48 62 35V64H2Z" fill="#083E86" />
        <path
          d="M2 44C16 32 24 34 32 41C40 48 48 48 62 35"
          fill="none"
          stroke="#fff"
          strokeWidth="4.4"
        />
      </g>
      <path d="M21 5v11M43 5v11" stroke="#083E86" strokeWidth="5.5" strokeLinecap="round" />
    </svg>
  );
}

/** The full logo: the mark, the two-tone name and "by ELEVEX" in the language of the page. */
export function ProductLogo({ by, className }: { by: string; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <ProductMark className="h-10 w-10 shrink-0" />
      <span className="leading-none">
        <span
          dir="ltr"
          className="block whitespace-nowrap text-2xl font-semibold leading-none tracking-[-0.02em] text-[#0B2447]"
        >
          Spa<span className="text-primary">Flow</span>
        </span>
        <span className="mt-1 block text-xs font-medium leading-none text-muted-foreground">
          {by}
        </span>
      </span>
    </span>
  );
}
