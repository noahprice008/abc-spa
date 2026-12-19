import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { ExternalLink } from "@/components/spa/ExternalLink";
import { LogoMark } from "@/components/spa/Logo";
import { MAKER_NAME, MAKER_URL, SPA_NAME } from "@/lib/brand";
import { track } from "@/lib/tracking";

const linkClass =
  "text-sm text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline";

/** Footer for the landing page and the pages around the intake. */
export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-secondary/50">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div className="sm:col-span-2 lg:col-span-1">
          <div className="flex items-center gap-2.5">
            <LogoMark className="h-9 w-9" />
            <span className="font-serif text-xl">{SPA_NAME}</span>
          </div>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">
            A working demo of staff scheduling and online booking for spas and wellness centres.
          </p>
        </div>

        <nav aria-label="Try the demo">
          <h2 className="font-sans text-xs font-semibold uppercase tracking-[0.2em] text-foreground">
            Try the demo
          </h2>
          <ul className="mt-4 space-y-2.5">
            <li>
              <Link to="/therapist" className={linkClass}>
                As a therapist
              </Link>
            </li>
            <li>
              <Link to="/admin" className={linkClass}>
                As the manager
              </Link>
            </li>
            <li>
              <Link to="/customer" className={linkClass}>
                As a guest
              </Link>
            </li>
            <li>
              <Link to="/treatments" className={linkClass}>
                The demo treatment menu
              </Link>
            </li>
          </ul>
        </nav>

        <nav aria-label="Get your own">
          <h2 className="font-sans text-xs font-semibold uppercase tracking-[0.2em] text-foreground">
            Get your own
          </h2>
          <ul className="mt-4 space-y-2.5">
            <li>
              <Link
                to="/"
                hash="prices"
                onClick={() => track("intake_cta", { from: "footer" })}
                className={linkClass}
              >
                Get my prices
              </Link>
            </li>
            <li>
              <a href="/#plans" className={linkClass}>
                Calm, Glow and Bliss
              </a>
            </li>
            <li>
              <a href="/#faq" className={linkClass}>
                Common questions
              </a>
            </li>
          </ul>
        </nav>

        <div>
          <h2 className="font-sans text-xs font-semibold uppercase tracking-[0.2em] text-foreground">
            Built by
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            {MAKER_NAME} designs and builds your own copy around your team, treatments and brand.
          </p>
          <ExternalLink
            href={MAKER_URL}
            className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-primary underline-offset-4 hover:underline"
          >
            Visit {MAKER_NAME} <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </ExternalLink>
        </div>
      </div>
      <div className="border-t border-border">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-6 py-5 text-xs text-muted-foreground sm:flex-row sm:justify-between">
          <span>
            © {new Date().getFullYear()} {SPA_NAME} · A fictional spa used for demonstrations
          </span>
          <span>Prices are sent by email for your country. No obligation.</span>
        </div>
      </div>
    </footer>
  );
}
