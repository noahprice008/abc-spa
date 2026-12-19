import { ArrowRight, Sparkles } from "lucide-react";
import { useCopy } from "@/lib/funnel";
import { cn } from "@/lib/utils";
import { track } from "@/lib/tracking";

/** A small, quiet teaser. The real prices arrive by email after the intake. */
export function PriceSticker({
  className,
  tone = "light",
}: {
  className?: string;
  tone?: "light" | "dark";
}) {
  const c = useCopy();
  return (
    <a
      href="#prices"
      onClick={() => track("intake_cta", { from: "price_chip" })}
      className={cn(
        "group inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-medium tracking-wide transition-colors",
        tone === "light"
          ? "border-[color:var(--gold)]/40 bg-[color:var(--champagne)]/25 text-[color:var(--teal-deep)] hover:bg-[color:var(--champagne)]/50"
          : "border-white/25 bg-white/10 text-white hover:bg-white/20",
        className,
      )}
    >
      <Sparkles
        className={cn(
          "h-3.5 w-3.5",
          tone === "light" ? "text-[color:var(--gold)]" : "text-[color:var(--champagne)]",
        )}
        aria-hidden="true"
      />
      {c.teaser}
      <ArrowRight
        className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
        aria-hidden="true"
      />
    </a>
  );
}
