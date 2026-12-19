import { createFileRoute } from "@tanstack/react-router";
import { Landing } from "@/components/spa/Landing";
import { FUNNEL } from "@/lib/funnel-copy";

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
    links: [{ rel: "alternate", hrefLang: "en", href: "/" }],
  }),
  component: () => <Landing lang="he" />,
});
