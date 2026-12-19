import { createFileRoute } from "@tanstack/react-router";
import { Landing } from "@/components/spa/Landing";
import { FUNNEL } from "@/lib/funnel-copy";
import { MARKET_STORAGE_KEY } from "@/lib/market-host";

// Visiting the Hebrew page marks this browser as Israeli before the demo app loads its sample data.
if (typeof window !== "undefined") {
  try {
    window.localStorage.setItem(MARKET_STORAGE_KEY, "il");
  } catch {
    /* noop */
  }
}

const { title, description } = FUNNEL.he.meta;

/** The Hebrew home page, for the Israeli campaign. */
export const Route = createFileRoute("/he")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:locale", content: "he_IL" },
    ],
  }),
  component: () => <Landing lang="he" />,
});
