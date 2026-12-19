import { Link, useRouter } from "@tanstack/react-router";
import { ArrowUpRight, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { ExternalLink } from "@/components/spa/ExternalLink";
import { MAKER_NAME, MAKER_URL } from "@/lib/brand";
import { PACKAGES, type PackageId } from "@/lib/config";
import { setPreviewPackage, usePackage } from "@/lib/package-preview";
import { store } from "@/lib/spa-store";
import { track } from "@/lib/tracking";
import { cn } from "@/lib/utils";

const ROLES = [
  { role: "therapist", label: "Therapist", to: "/therapist", needs: "staffScheduling" },
  { role: "admin", label: "Manager", to: "/admin", needs: "staffScheduling" },
  { role: "customer", label: "Customer", to: "/customer", needs: "bookings" },
] as const;

/** Slim strip at the top of every page: this is a demo, with a package preview and one-tap roles. */
export function DemoBanner() {
  const router = useRouter();
  const pkg = usePackage();

  const actAs = (role: (typeof ROLES)[number]) => {
    const user = store
      .get()
      .users.find((u) => u.role === role.role && (role.role !== "therapist" || u.approved));
    if (!user) return;
    store.signIn(user.id);
    track("role_switch", { role: role.role });
    router.navigate({ to: role.to });
  };

  return (
    <div className="bg-primary text-primary-foreground">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-x-6 gap-y-2 px-4 py-2 text-center text-xs lg:flex-row lg:text-left">
        <span>
          <strong className="font-semibold">Live demo.</strong> Everything here is sample data.
        </span>
        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
          {pkg.switchable && (
            <span className="flex items-center gap-1.5">
              <span className="opacity-80">Preview as</span>
              <span className="inline-flex overflow-hidden rounded-full border border-white/30">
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
                      "px-3 py-1 font-semibold transition-colors",
                      pkg.id === id ? "bg-white text-primary" : "hover:bg-white/15",
                    )}
                  >
                    {PACKAGES[id].name}
                  </button>
                ))}
              </span>
            </span>
          )}
          <span className="flex items-center gap-1.5">
            <span className="opacity-80">Act as</span>
            {ROLES.filter((r) => pkg.features[r.needs]).map((r) => (
              <button
                key={r.role}
                type="button"
                onClick={() => actAs(r)}
                className="rounded-full border border-white/30 px-3 py-1 font-semibold hover:bg-white/15"
              >
                {r.label}
              </button>
            ))}
          </span>
          <ExternalLink
            href={MAKER_URL}
            className="inline-flex items-center gap-0.5 font-semibold underline underline-offset-2"
          >
            By {MAKER_NAME} <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </ExternalLink>
          <Link
            to="/"
            hash="prices"
            onClick={() => track("intake_cta", { from: "banner" })}
            className="rounded-full bg-white px-3 py-1 font-semibold text-primary hover:bg-white/90"
          >
            Get my prices
          </Link>
          <button
            type="button"
            onClick={() => {
              store.reset();
              toast.success("Demo reset. Everything is back to the start.");
            }}
            className="inline-flex items-center gap-1 underline-offset-2 opacity-90 hover:underline hover:opacity-100"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" /> Reset demo
          </button>
        </div>
      </div>
    </div>
  );
}
