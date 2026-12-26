import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { useCopy } from "@/lib/funnel";

const KEY = "elevex-consent";

/**
 * Cookie choice for visitors in Europe and the UK, the same set-up as the consult site. Analytics
 * cookies start switched off for them (see __root.tsx) and turn on only after "Accept". Elsewhere
 * visits are counted by default and no bar shows. It waits until the first screen has been read.
 */
export function ConsentBanner() {
  const c = useCopy().cookies;
  const privacy = useCopy().form.privacy;
  const [ask, setAsk] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    if ((window as unknown as { __consentFirst?: boolean }).__consentFirst !== true) return;
    try {
      if (!localStorage.getItem(KEY)) setAsk(true);
    } catch {
      setAsk(true);
    }
  }, []);

  useEffect(() => {
    if (!ask || scrolled) return;
    const onScroll = () => {
      if (window.scrollY > 240) setScrolled(true);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [ask, scrolled]);

  if (!ask || !scrolled) return null;

  const choose = (granted: boolean) => {
    const v = granted ? "granted" : "denied";
    try {
      localStorage.setItem(KEY, v);
      (window as unknown as { gtag?: (...a: unknown[]) => void }).gtag?.("consent", "update", {
        analytics_storage: v,
        ad_storage: v,
        ad_user_data: v,
        ad_personalization: v,
      });
    } catch {
      /* never break the page */
    }
    setAsk(false);
  };

  return (
    <div
      role="dialog"
      aria-label={c.label}
      className="fixed inset-x-0 bottom-0 z-[60] border-t border-border bg-background px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 shadow-[0_-10px_30px_-12px_rgba(11,36,71,0.25)]"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-base">
          {c.text}{" "}
          <Link to="/privacy" className="underline underline-offset-4">
            {privacy}
          </Link>
        </p>
        <div className="grid shrink-0 grid-cols-2 gap-2">
          <Button variant="outline" className="h-11 text-base" onClick={() => choose(false)}>
            {c.decline}
          </Button>
          <Button className="h-11 text-base" onClick={() => choose(true)}>
            {c.accept}
          </Button>
        </div>
      </div>
    </div>
  );
}
