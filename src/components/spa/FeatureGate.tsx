import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PACKAGES, type FeatureFlags } from "@/lib/config";
import { packageWith, setPreviewPackage, usePackage } from "@/lib/package-preview";
import { SiteHeader } from "@/components/spa/SiteHeader";

/** Shows its children when the previewed package includes the feature, otherwise a short note. */
export function FeatureGate({
  feature,
  title,
  children,
}: {
  feature: keyof FeatureFlags;
  title: string;
  children: ReactNode;
}) {
  const pkg = usePackage();
  if (pkg.features[feature]) return <>{children}</>;
  const needed = packageWith(feature);
  return (
    <div className="min-h-screen bg-secondary/30">
      <SiteHeader />
      <div className="mx-auto max-w-xl px-6 py-20">
        <Card className="border-border/60 shadow-none">
          <CardContent className="space-y-4 p-8 text-center">
            <div className="text-[10px] uppercase tracking-[0.3em] text-[color:var(--gold)]">
              Not in {pkg.name}
            </div>
            <h1 className="font-serif text-3xl">{title}</h1>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {title} is part of {PACKAGES[needed].name} and above. You are previewing {pkg.name}.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              {pkg.switchable && (
                <Button onClick={() => setPreviewPackage(needed)}>
                  Preview {PACKAGES[needed].name}
                </Button>
              )}
              <Button asChild variant="outline">
                <Link to="/">Back to the demo</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
