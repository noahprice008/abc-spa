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
import { PRODUCT_NAME, SITE_URL } from "@/lib/brand";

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
const GA_INIT = `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('consent','default',{analytics_storage:'granted'});gtag('js',new Date());gtag('config','${GA_ID}');`;

const SITE_TITLE = `${PRODUCT_NAME} by ELEVEX | Scheduling and Booking. Built for Spas`;
const SITE_DESCRIPTION =
  "Scheduling and booking, built for spas. Staff scheduling and online booking with therapist and manager portals, on phone, tablet or computer. Try the live demo, then get your price.";

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  beforeLoad: () => ({ siteMarket: getSiteMarket() }),
  head: ({ match }) => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { title: SITE_TITLE },
      { name: "description", content: SITE_DESCRIPTION },
      { name: "author", content: "ELEVEX" },
      { name: "application-name", content: PRODUCT_NAME },
      { name: "apple-mobile-web-app-title", content: PRODUCT_NAME },
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "theme-color", content: "#22494E" },
      { property: "og:site_name", content: PRODUCT_NAME },
      { property: "og:title", content: SITE_TITLE },
      { property: "og:description", content: SITE_DESCRIPTION },
      { property: "og:type", content: "website" },
      {
        property: "og:image",
        content: `${SITE_URL}/${match.context.siteMarket === "il" ? "og-image-he" : "og-image"}.jpg?v=2`,
      },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: SITE_TITLE },
      { name: "twitter:description", content: SITE_DESCRIPTION },
      {
        name: "twitter:image",
        content: `${SITE_URL}/${match.context.siteMarket === "il" ? "og-image-he" : "og-image"}.jpg?v=2`,
      },
    ],
    scripts: [
      { src: `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`, async: true },
      { children: GA_INIT },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
      { rel: "icon", href: "/favicon-32.png", type: "image/png", sizes: "32x32" },
      { rel: "icon", href: "/favicon.ico", sizes: "any" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png", sizes: "180x180" },
      { rel: "manifest", href: "/manifest.webmanifest" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600;700&family=Inter:wght@400;500;600&family=Heebo:wght@400;500;600;700&family=Frank+Ruhl+Libre:wght@500;700;900&family=Noto+Sans+Arabic:wght@400;500;600&display=swap",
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
    <html lang="en">
      <head>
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
const FUNNEL_PAGES = ["/", "/he", "/start", "/choose", "/paid"];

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
        <TopOnArrival />
        <ConciergeIfIncluded />
        <Toaster />
      </LanguageProvider>
    </QueryClientProvider>
  );
}
