import { Link, useRouter } from "@tanstack/react-router";
import { ArrowUpRight, ChevronDown, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { ExternalLink } from "@/components/spa/ExternalLink";
import { MAKER_URL } from "@/lib/brand";
import { useCopy, useHomePath } from "@/lib/funnel";
import { PACKAGES, type PackageId } from "@/lib/config";
import { setPreviewPackage, usePackage } from "@/lib/package-preview";
import { store } from "@/lib/spa-store";
import { track } from "@/lib/tracking";
import { cn } from "@/lib/utils";

const ROLES = [
  { role: "therapist", label: "therapist", to: "/therapist", needs: "staffScheduling" },
  { role: "admin", label: "admin", to: "/admin", needs: "staffScheduling" },
  { role: "customer", label: "customer", to: "/customer", needs: "bookings" },
] as const;

/** Slim strip at the top of every page: this is a demo, with a package preview and one-tap roles. */
export function DemoBanner() {
  const router = useRouter();
  const pkg = usePackage();
  const c = useCopy().banner;
  const home = useHomePath();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // The site header sticks just below this strip, so tell it how tall the strip is right now.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const set = () => document.documentElement.style.setProperty("--banner-h", `${el.offsetHeight}px`);
    set();
    const ro = new ResizeObserver(set);
    ro.observe(el);
    return () => {
      ro.disconnect();
      document.documentElement.style.removeProperty("--banner-h");
    };
  }, []);

  // Always open the chooser for that role, so the visitor can pick which person to be (even when
  // they are already in that role, for example to move from one therapist to another).
  const actAs = (role: (typeof ROLES)[number]) => {
    track("role_switch", { role: role.role });
    router.navigate({ to: "/signin", search: { role: role.role } });
  };

  return (
    <div ref={ref} className="sticky top-0 z-50 bg-primary text-primary-foreground shadow-[0_2px_10px_rgba(15,35,70,0.25)]">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-x-6 gap-y-2 px-4 py-1 text-center text-xs lg:flex-row lg:py-2 lg:text-left">
        <div className="flex w-full items-center justify-between gap-2 lg:w-auto">
          <span className="text-start">
            <strong className="font-semibold">{c.live}</strong>{" "}
            <span className="hidden sm:inline">{c.sample}</span>
          </span>
          <span className="flex items-center gap-1 lg:hidden">
            <Link
              to={home}
              hash="prices"
              onClick={() => track("intake_cta", { from: "banner" })}
              className="rounded-full bg-white px-3 py-2.5 font-semibold text-primary hover:bg-white/90"
            >
              {c.prices}
            </Link>
            <button
              type="button"
              aria-expanded={open}
              aria-label={c.more}
              onClick={() => setOpen((o) => !o)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full hover:bg-white/15"
            >
              <ChevronDown
                className={cn("h-4 w-4 transition-transform", open && "rotate-180")}
                aria-hidden="true"
              />
            </button>
          </span>
        </div>
        <div className="flex w-full flex-col items-center gap-1 lg:w-auto lg:flex-row lg:gap-5">
          {pkg.switchable && (
            <span className="flex items-center gap-1.5">
              <span className="opacity-80">{c.preview}</span>
              <span
                dir="ltr"
                className="inline-flex overflow-hidden rounded-full border border-white/30"
              >
                {(Object.keys(PACKAGES) as PackageId[]).map((id) => (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={pkg.id === id}
                    onClick={() => {
                      setPreviewPackage(id);
                      track("package_preview", { package: id });
                    }}
                    className={cn(
                      "px-3.5 py-3 plan-name text-base transition-colors lg:py-1",
                      pkg.id === id ? "bg-white text-primary" : "hover:bg-white/15",
                    )}
                  >
                    {PACKAGES[id].name}
                  </button>
                ))}
              </span>
            </span>
          )}
          <div
            className={cn(
              "flex-wrap items-center justify-center gap-x-5 gap-y-1 pb-2 lg:flex lg:pb-0",
              open ? "flex" : "hidden",
            )}
          >
            <span className="flex items-center gap-1.5">
              <span className="opacity-80">{c.act}</span>
              {ROLES.filter((r) => pkg.features[r.needs]).map((r) => (
                <button
                  key={r.role}
                  type="button"
                  onClick={() => actAs(r)}
                  className="rounded-full border border-white/30 px-3 py-3 font-semibold hover:bg-white/15 lg:py-1"
                >
                  {c.roles[r.label]}
                </button>
              ))}
            </span>
            <ExternalLink
              href={MAKER_URL}
              className="inline-flex items-center gap-0.5 font-semibold underline underline-offset-2"
            >
              {c.by} <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </ExternalLink>
            <Link
              to={home}
              hash="prices"
              onClick={() => track("intake_cta", { from: "banner" })}
              className="hidden rounded-full bg-white px-3 py-1 font-semibold text-primary hover:bg-white/90 lg:inline-flex"
            >
              {c.prices}
            </Link>
            <button
              type="button"
              onClick={() => {
                store.reset();
                toast.success(c.resetDone);
              }}
              className="inline-flex items-center gap-1 py-3 underline-offset-2 opacity-90 hover:underline hover:opacity-100 lg:py-0"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" /> {c.reset}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
