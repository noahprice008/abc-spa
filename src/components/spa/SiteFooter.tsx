import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { ExternalLink } from "@/components/spa/ExternalLink";
import { ProductLogo } from "@/components/spa/Logo";
import { MAKER_URL, SPA_NAME } from "@/lib/brand";
import { useCopy, useHomePath } from "@/lib/funnel";
import { track } from "@/lib/tracking";

const link =
  "inline-flex min-h-11 items-center gap-1 text-base text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline";

/** The rest of ELEVEX. English site only: those pages are in English, so the Hebrew site keeps its one link to ELEVEX. */
const tag = "utm_source=spaflow&utm_medium=site&utm_campaign=footer";
const GROUP: [string, string, string][] = [
  ["Digital offices", "Your whole business on one screen", `https://myoffice.elevex.digital/?${tag}`],
  ["Apps, websites and social media", "Designed, built and run for you", `https://elevex.digital/solutions?${tag}`],
  ["Time-Saver Review", "See what could be automated", `https://consult.elevex.digital/?${tag}`],
  ["More of our products", "Free apps for travel and everyday life", `https://elevex.digital/?${tag}#products`],
];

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
        {copy.dir === "ltr" && (
          <nav aria-label="More from ELEVEX" className="mt-5 border-t border-border pt-5">
            <h2 className="text-base font-semibold">More from ELEVEX</h2>
            <ul className="mt-1 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-4">
              {GROUP.map(([name, line, href]) => (
                <li key={href}>
                  <ExternalLink href={href} className="group flex min-h-11 flex-col justify-center py-1.5">
                    <span className="font-semibold text-primary underline-offset-4 group-hover:underline">{name}</span>
                    <span className="text-[0.95rem] text-muted-foreground">{line}</span>
                  </ExternalLink>
                </li>
              ))}
            </ul>
          </nav>
        )}
        <p className="mt-4 border-t border-border pt-4 text-sm text-muted-foreground">
          © {new Date().getFullYear()} <bdi>{copy.header.name}</bdi>{" "}
          <bdi>{copy.header.tagline}</bdi> · <bdi>{SPA_NAME}</bdi>: {c.fictional}
        </p>
      </div>
    </footer>
  );
}
