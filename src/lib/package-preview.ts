import { useSyncExternalStore } from "react";
import { appConfig, PACKAGES, type FeatureFlags, type PackageId } from "@/lib/config";

/**
 * In the demo, a visitor can preview the site as Rise, Climb or Summit. The choice is remembered
 * in this browser only. In a client's own build (mode "client") the package is fixed by config.ts.
 */
const KEY = "abcspa.package";
const listeners = new Set<() => void>();

function read(): PackageId {
  try {
    const v = localStorage.getItem(KEY);
    if (v === "rise" || v === "climb" || v === "summit") return v;
  } catch {
    /* storage can be blocked */
  }
  return appConfig.package;
}

let current: PackageId | null = null;
const getSnapshot = (): PackageId => (current ??= read());
const getServerSnapshot = (): PackageId => appConfig.package;

export function setPreviewPackage(pkg: PackageId) {
  if (appConfig.mode !== "demo") return;
  current = pkg;
  try {
    localStorage.setItem(KEY, pkg);
  } catch {
    /* ignore */
  }
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export interface PackageView {
  id: PackageId;
  name: string;
  features: FeatureFlags;
  /** True when visitors can switch packages (demo only). */
  switchable: boolean;
}

export function usePackage(): PackageView {
  const id = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const effective = appConfig.mode === "demo" ? id : appConfig.package;
  return {
    id: effective,
    name: PACKAGES[effective].name,
    features: appConfig.mode === "demo" ? PACKAGES[effective].features : appConfig.features,
    switchable: appConfig.mode === "demo",
  };
}

/** Lowest package that includes a feature, for "available in Climb" notes. */
export function packageWith(feature: keyof FeatureFlags): PackageId {
  return (
    (["rise", "climb", "summit"] as const).find((p) => PACKAGES[p].features[feature]) ?? "summit"
  );
}
