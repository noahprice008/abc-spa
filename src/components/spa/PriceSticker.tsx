import { Sparkles } from "lucide-react";
import { useCopy } from "@/lib/funnel";
import { cn } from "@/lib/utils";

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
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium tracking-wide",
        tone === "light"
          ? "border-[color:var(--gold)]/40 bg-[color:var(--champagne)]/25 text-[color:var(--teal-deep)]"
          : "border-white/25 bg-white/10 text-white",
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
    </span>
  );
}
