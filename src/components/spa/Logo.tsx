import { PRODUCT_NAME, SPA_NAME } from "@/lib/brand";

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

/** The SpaFlow mark: a calm wave over a soft dot, in the product colours. */
export function ProductMark({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} role="img" aria-label={PRODUCT_NAME}>
      <rect width="64" height="64" rx="16" fill="var(--primary)" />
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path
          d="M14 38 C21 26 27 26 32 33 C37 40 43 40 50 28"
          stroke="var(--background)"
          strokeWidth="4.2"
        />
        <circle cx="46" cy="18" r="3.6" fill="var(--champagne)" />
      </g>
    </svg>
  );
}
