import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { ExternalLink } from "@/components/spa/ExternalLink";
import { ProductLogo } from "@/components/spa/Logo";
import { MAKER_URL, SPA_NAME } from "@/lib/brand";
import { useCopy, useHomePath } from "@/lib/funnel";
import { track } from "@/lib/tracking";

const link =
  "inline-flex min-h-11 items-center gap-1 text-base text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline";

/** Compact footer for the landing page and the pages around the intake. */
export function SiteFooter() {
  const copy = useCopy();
  const c = copy.footer;
  const home = useHomePath();
  return (
    <footer className="border-t border-border bg-background">
      <div className="mx-auto max-w-6xl px-5 py-7 sm:px-6">
        <div className="flex flex-col gap-x-10 gap-y-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <ProductLogo by={copy.header.tagline} />
            <p className="mt-2 text-[0.95rem] text-muted-foreground">{c.blurb}</p>
          </div>
          <nav aria-label={c.links} className="flex flex-wrap gap-x-6">
            <Link
              to={home}
              hash="prices"
              onClick={() => track("intake_cta", { from: "footer" })}
              className={`${link} font-semibold text-primary`}
            >
              {c.prices}
            </Link>
            <Link to={home} hash="try" className={link}>
              {copy.header.nav.how}
            </Link>
            <Link to={home} hash="plans" className={link}>
              {c.plans}
            </Link>
            <Link to={home} hash="faq" className={link}>
              {c.faq}
            </Link>
            <Link to="/privacy" className={link}>
              {c.privacy}
            </Link>
            <ExternalLink href={MAKER_URL} className={link}>
              {c.visit} <ArrowUpRight className="h-4 w-4 rtl:-scale-x-100" aria-hidden="true" />
            </ExternalLink>
          </nav>
        </div>
        <p className="mt-4 border-t border-border pt-4 text-sm text-muted-foreground">
          © {new Date().getFullYear()} <bdi>{copy.header.name}</bdi>{" "}
          <bdi>{copy.header.tagline}</bdi> · <bdi>{SPA_NAME}</bdi>: {c.fictional}
        </p>
      </div>
    </footer>
  );
}
