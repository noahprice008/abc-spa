import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, useMemo, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { Toaster } from "@/components/ui/sonner";
import { LanguageProvider } from "@/lib/i18n";
import { HebrewLayer } from "@/components/spa/HebrewLayer";
import { getSiteMarket } from "@/lib/site-market";
import { AgentChat } from "@/components/spa/AgentChat";
import { DemoBanner } from "@/components/spa/DemoBanner";
import { DemoPriceNudge } from "@/components/spa/DemoPriceNudge";
import { usePackage } from "@/lib/package-preview";
import { captureAttribution } from "@/lib/tracking";
import { ConsentBanner } from "@/components/spa/ConsentBanner";
import { FUNNEL } from "@/lib/funnel-copy";
import { PRODUCT_NAME, SITE_URL } from "@/lib/brand";
import { splashBootScript, splashCss } from "@/lib/splash-settings";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error: rawError, reset }: { error: unknown; reset: () => void }) {
  const error = useMemo(
    () => (rawError instanceof Error ? rawError : new Error(String(rawError))),
    [rawError],
  );
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

/** One GA4 stream for both sites (spa.elevex.digital and spa.il.elevex.digital). */
const GA_ID = "G-1ZNZGQ6EPT";
/** Europe and the UK choose first; everywhere else visits are counted by default (same as consult). */
const GA_INIT = `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}var _c='',_z='';try{_c=localStorage.getItem('elevex-consent')||''}catch(e){}try{_z=Intl.DateTimeFormat().resolvedOptions().timeZone||''}catch(e){}var _eu=_z.indexOf('Europe/')===0||_z.indexOf('Atlantic/')===0;window.__consentFirst=_eu;var _v=(_c==='granted'||(_c!=='denied'&&!_eu))?'granted':'denied';gtag('consent','default',{analytics_storage:_v,ad_storage:_v,ad_user_data:_v,ad_personalization:_v});gtag('js',new Date());gtag('config','${GA_ID}');`;

const metaFor = (market: "il" | "intl") => FUNNEL[market === "il" ? "he" : "en"].meta;

const SITE_TITLE = `${PRODUCT_NAME} by ELEVEX | Scheduling and Booking. Built for Spas`;
const SITE_DESCRIPTION =
  "Scheduling and booking, built for spas. Staff scheduling and online booking with therapist and manager portals, on phone, tablet or computer. Try the live demo, then get your price.";

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  beforeLoad: () => ({ siteMarket: getSiteMarket() }),
  head: ({ match }) => ({
    meta: [
      // Shared links show the language of the site they came from.
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { title: SITE_TITLE },
      { name: "description", content: SITE_DESCRIPTION },
      { name: "author", content: "ELEVEX" },
      { name: "application-name", content: PRODUCT_NAME },
      { name: "apple-mobile-web-app-title", content: PRODUCT_NAME },
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "theme-color", content: "#0A63BC" },
      { property: "og:site_name", content: PRODUCT_NAME },
      { property: "og:title", content: SITE_TITLE },
      { property: "og:description", content: SITE_DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:url", content: `${SITE_URL}/` },
      {
        property: "og:image",
        content: `${SITE_URL}/${match.context.siteMarket === "il" ? "og-image-he" : "og-image"}.jpg?v=4`,
      },
      { property: "og:image:type", content: "image/jpeg" },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      {
        property: "og:image:alt",
        content: metaFor(match.context.siteMarket).title,
      },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: metaFor(match.context.siteMarket).title },
      {
        name: "twitter:description",
        content: metaFor(match.context.siteMarket).description,
      },
      {
        name: "twitter:image",
        content: `${SITE_URL}/${match.context.siteMarket === "il" ? "og-image-he" : "og-image"}.jpg?v=4`,
      },
      {
        name: "twitter:image:alt",
        content: metaFor(match.context.siteMarket).title,
      },
    ],
    scripts: [
      { src: `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`, async: true },
      { children: GA_INIT },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/favicon.svg?v=2", type: "image/svg+xml" },
      { rel: "icon", href: "/favicon-32.png?v=3", type: "image/png", sizes: "32x32" },
      { rel: "icon", href: "/favicon.ico?v=2", sizes: "any" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png?v=3", sizes: "180x180" },
      { rel: "manifest", href: "/manifest.webmanifest" },
      {
        rel: "preload",
        href: `/fonts/rubik-${match.context.siteMarket === "il" ? "hebrew" : "latin"}.woff2`,
        as: "font",
        type: "font/woff2",
        crossOrigin: "anonymous",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <style dangerouslySetInnerHTML={{ __html: splashCss() }} />
        <script dangerouslySetInnerHTML={{ __html: splashBootScript() }} />
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

/** Pages that are a clean sales funnel: no demo strip and no chat bubble. */
const FUNNEL_PAGES = ["/", "/he", "/start", "/choose", "/paid", "/privacy"];

function ConciergeIfIncluded() {
  const pkg = usePackage();
  const path = useRouterState({ select: (s) => s.location.pathname });
  return pkg.features.concierge && !FUNNEL_PAGES.includes(path) ? <AgentChat /> : null;
}

function BannerOutsideFunnel() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  return FUNNEL_PAGES.includes(path) ? null : <DemoBanner />;
}

/**
 * Every new visit starts at the top of the page. Without this the browser puts a returning
 * visitor back where they left off, or at a stale #prices left in the address bar.
 */
function TopOnArrival() {
  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem("abcspa.arrived") === "1";
      sessionStorage.setItem("abcspa.arrived", "1");
    } catch {
      /* private mode: treat every load as a new visit */
    }
    if ("scrollRestoration" in window.history) window.history.scrollRestoration = "manual";
    if (seen) return;
    if (window.location.hash) {
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    }
    window.scrollTo(0, 0);
  }, []);
  return null;
}

function NudgeOutsideFunnel() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  return FUNNEL_PAGES.includes(path) ? null : <DemoPriceNudge />;
}

function RootComponent() {
  useEffect(() => captureAttribution(), []);
  const { queryClient, siteMarket } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      <LanguageProvider hostMarket={siteMarket}>
        {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
        <HebrewLayer />
        <BannerOutsideFunnel />
        <Outlet />
        <NudgeOutsideFunnel />
        <ConsentBanner />
        <TopOnArrival />
        <ConciergeIfIncluded />
        <Toaster />
      </LanguageProvider>
    </QueryClientProvider>
  );
}
