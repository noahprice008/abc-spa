import { createFileRoute } from "@tanstack/react-router";
import { Landing } from "@/components/spa/Landing";
import { FUNNEL } from "@/lib/funnel-copy";
import { MARKET_STORAGE_KEY } from "@/lib/market-host";

// Also at load time, because the demo's sample data reads the market when its module loads, which
// can be before beforeLoad runs on a direct visit to /he.
if (typeof window !== "undefined" && window.location.pathname.startsWith("/he")) {
  try {
    window.localStorage.setItem(MARKET_STORAGE_KEY, "il");
  } catch {
    /* noop */
  }
}

const { title, description } = FUNNEL.he.meta;

/** The Hebrew home page, for the Israeli campaign. */
export const Route = createFileRoute("/he")({
  // Visiting the Hebrew page marks this browser as Israeli before the demo app loads its sample
  // data. This runs only when /he itself is opened, never for other pages.
  beforeLoad: () => {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(MARKET_STORAGE_KEY, "il");
    } catch {
      /* noop */
    }
  },
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
      { property: "og:locale", content: "he_IL" },
    ],
  }),
  component: () => <Landing lang="he" />,
});
