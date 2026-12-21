import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { useCopy, useHomePath } from "@/lib/funnel";
import { track } from "@/lib/tracking";

/** A slim closing line at the end of every demo page, so "Get my price" is there when a guest reaches the bottom. */
export function DemoPriceNudge() {
  const c = useCopy();
  const home = useHomePath();
  return (
    <div className="border-t border-border bg-[color:var(--teal-soft)] px-4 py-5 pb-24 md:pb-5">
      <div className="mx-auto flex max-w-3xl flex-col items-center justify-center gap-3 text-center sm:flex-row sm:text-start">
        <p className="font-serif text-lg">{c.banner.nudge}</p>
        <Link
          to={home}
          hash="prices"
          onClick={() => track("intake_cta", { from: "demo_end" })}
          className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground hover:brightness-110"
        >
          {c.header.prices}
          <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
