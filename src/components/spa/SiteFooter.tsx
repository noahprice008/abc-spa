import { Link } from "@tanstack/react-router";
import { ArrowUp, ArrowUpRight } from "lucide-react";
import { ExternalLink } from "@/components/spa/ExternalLink";
import { ProductMark } from "@/components/spa/Logo";
import { MAKER_URL, SPA_NAME } from "@/lib/brand";
import { useCopy, useHomePath } from "@/lib/funnel";
import { track } from "@/lib/tracking";

const linkClass =
  "inline-block py-2 text-sm text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline";

/** Footer for the landing page and the pages around the intake. */
export function SiteFooter() {
  const copy = useCopy();
  const c = copy.footer;
  const by = copy.header.tagline;
  const home = useHomePath();
  return (
    <footer className="border-t border-border bg-secondary/50">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div className="sm:col-span-2 lg:col-span-1">
          <div className="flex items-center gap-2.5">
            <ProductMark className="h-9 w-9" />
            <span className="font-serif text-xl">
              {copy.header.name} <span className="text-sm text-muted-foreground">{by}</span>
            </span>
          </div>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">{c.blurb}</p>
        </div>

        <nav aria-label={c.tryTitle}>
          <h2 className="font-sans text-xs font-semibold uppercase tracking-[0.2em] text-foreground">
            {c.tryTitle}
          </h2>
          <ul className="mt-4 space-y-2.5">
            <li>
              <Link to="/therapist" className={linkClass}>
                {c.therapist}
              </Link>
            </li>
            <li>
              <Link to="/admin" className={linkClass}>
                {c.manager}
              </Link>
            </li>
            <li>
              <Link to="/customer" className={linkClass}>
                {c.guest}
              </Link>
            </li>
            <li>
              <Link to="/treatments" className={linkClass}>
                {c.menu}
              </Link>
            </li>
          </ul>
        </nav>

        <nav aria-label={c.ownTitle}>
          <h2 className="font-sans text-xs font-semibold uppercase tracking-[0.2em] text-foreground">
            {c.ownTitle}
          </h2>
          <ul className="mt-4 space-y-2.5">
            <li>
              <Link
                to={home}
                hash="prices"
                onClick={() => track("intake_cta", { from: "footer" })}
                className={linkClass}
              >
                {c.prices}
              </Link>
            </li>
            <li>
              <a href={`${home}#plans`} className={linkClass}>
                {c.plans}
              </a>
            </li>
            <li>
              <a href={`${home}#faq`} className={linkClass}>
                {c.faq}
              </a>
            </li>
          </ul>
        </nav>

        <div>
          <h2 className="font-sans text-xs font-semibold uppercase tracking-[0.2em] text-foreground">
            {c.builtTitle}
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{c.builtBody}</p>
          <ExternalLink
            href={MAKER_URL}
            className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-primary underline-offset-4 hover:underline"
          >
            {c.visit} <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </ExternalLink>
        </div>
      </div>
      <div className="border-t border-border">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-6 py-5 text-xs text-muted-foreground sm:flex-row sm:justify-between">
          <span>
            © {new Date().getFullYear()} <bdi>{copy.header.name}</bdi> <bdi>{by}</bdi> ·{" "}
            <bdi>{SPA_NAME}</bdi>: {c.fictional}
          </span>
          <span>{c.priceNote}</span>
        </div>
        <div className="mx-auto flex max-w-7xl justify-center px-6 pb-6">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-border bg-background px-4 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowUp className="h-4 w-4" aria-hidden="true" /> {c.backToTop}
          </button>
        </div>
      </div>
    </footer>
  );
}
