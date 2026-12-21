import { Lightbulb, X } from "lucide-react";
import { useState } from "react";
import { guideCopy, type RoleKey } from "@/lib/demo-guide-copy";
import { useI18n } from "@/lib/i18n";

const KEY = "abcspa.hint.";

/** A short "what to do here" strip at the top of each portal. Closes for the visit once understood. */
export function PortalHint({ role }: { role: RoleKey }) {
  const { locale } = useI18n();
  const g = guideCopy(locale);
  const [hidden, setHidden] = useState(() => {
    try {
      return typeof window !== "undefined" && sessionStorage.getItem(KEY + role) === "1";
    } catch {
      return false;
    }
  });
  if (hidden) return null;
  return (
    <div
      role="note"
      className="mb-6 flex items-start gap-3 rounded-2xl border border-primary/20 bg-primary/5 px-4 py-3"
    >
      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
        <Lightbulb className="h-4 w-4" aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1 text-sm leading-relaxed">
        <div className="font-semibold">{g.hintTitle}</div>
        <p className="text-muted-foreground">{g.hint[role]}</p>
        <p className="mt-1 text-xs text-muted-foreground/80">{g.switchHint}</p>
      </div>
      <button
        type="button"
        onClick={() => {
          try {
            sessionStorage.setItem(KEY + role, "1");
          } catch {
            /* private mode: just hide for now */
          }
          setHidden(true);
        }}
        className="inline-flex h-9 shrink-0 items-center gap-1 rounded-full px-3 text-xs font-medium text-primary hover:bg-primary/10"
      >
        {g.close} <X className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}
