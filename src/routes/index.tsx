import { createFileRoute } from "@tanstack/react-router";
import { Landing } from "@/components/spa/Landing";
import { FUNNEL } from "@/lib/funnel-copy";

export const Route = createFileRoute("/")({
  head: ({ match }) => {
    const il = match.context.siteMarket === "il";
    const { title, description } = FUNNEL[il ? "he" : "en"].meta;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        ...(il ? [{ property: "og:locale", content: "he_IL" }] : []),
      ],
    };
  },
  component: Home,
});

/** The English site on international domains, the Hebrew one on the Israeli domain. */
function Home() {
  const { siteMarket } = Route.useRouteContext();
  return <Landing lang={siteMarket === "il" ? "he" : "en"} />;
}
