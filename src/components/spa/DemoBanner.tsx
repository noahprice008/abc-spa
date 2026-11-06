import { ArrowUpRight, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { MAKER_NAME, MAKER_URL } from "@/lib/brand";
import { store } from "@/lib/spa-store";

/** Slim notice at the top of every page: this is a demo, not a real spa. */
export function DemoBanner() {
  return (
    <div className="bg-primary text-primary-foreground">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-center gap-x-4 gap-y-1 px-4 py-2 text-center text-xs sm:flex-row">
        <span>
          <strong className="font-semibold">Live demo by {MAKER_NAME}.</strong> Abc Spa is a
          fictional business, and every name, booking and review here is sample data.
        </span>
        <span className="flex items-center gap-4">
          <a
            href={MAKER_URL}
            target="_blank"
            rel="noopener"
            className="inline-flex items-center gap-0.5 font-semibold underline underline-offset-2"
          >
            Get a platform like this <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
          <button
            type="button"
            onClick={() => {
              store.reset();
              toast.success("Demo reset. Everything is back to the start.");
            }}
            className="inline-flex items-center gap-1 underline-offset-2 opacity-90 hover:underline hover:opacity-100"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" /> Reset demo
          </button>
        </span>
      </div>
    </div>
  );
}
