import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { SiteFooter } from "@/components/spa/SiteFooter";
import { SiteHeader } from "@/components/spa/SiteHeader";
import { useCopy, useHomePath } from "@/lib/funnel";
import { FUNNEL } from "@/lib/funnel-copy";

export const Route = createFileRoute("/privacy")({
  head: ({ match }) => ({
    meta: [
      {
        title: `${FUNNEL[match.context.siteMarket === "il" ? "he" : "en"].privacy.title} | SpaFlow`,
      },
      { name: "robots", content: "noindex, follow" },
    ],
  }),
  component: PrivacyPage,
});

/** A short, plain privacy page, in the language of the site. */
function PrivacyPage() {
  const copy = useCopy();
  const c = copy.privacy;
  const home = useHomePath();
  return (
    <div dir={copy.dir} className="min-h-screen">
      <SiteHeader variant="landing" />
      <main className="mx-auto max-w-2xl px-5 py-8 sm:px-6 sm:py-12">
        <Link
          to={home}
          className="inline-flex min-h-11 items-center gap-1.5 text-base font-medium text-primary underline-offset-4 hover:underline"
        >
          <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" /> {c.back}
        </Link>
        <h1 className="mt-2 text-4xl">{c.title}</h1>
        <p className="mt-1 text-[0.95rem] text-muted-foreground">{c.updated}</p>
        {c.sections.map((s) => (
          <section key={s.h} className="mt-6">
            <h2 className="text-xl">{s.h}</h2>
            <p className="mt-1 text-[1.05rem] leading-relaxed text-muted-foreground">{s.p}</p>
          </section>
        ))}
      </main>
      <SiteFooter />
    </div>
  );
}
