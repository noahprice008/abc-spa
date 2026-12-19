import { createFileRoute } from "@tanstack/react-router";
import { Landing } from "@/components/spa/Landing";
import { FUNNEL } from "@/lib/funnel-copy";

const { title, description } = FUNNEL.en.meta;

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
    ],
  }),
  component: () => <Landing lang="en" />,
});
