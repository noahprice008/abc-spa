import { createFileRoute, useRouter } from "@tanstack/react-router";
import { CalendarCheck, LayoutGrid, User as UserIcon } from "lucide-react";
import { useState } from "react";
import { SiteHeader } from "@/components/spa/SiteHeader";
import { guideCopy, type RoleKey } from "@/lib/demo-guide-copy";
import { useI18n } from "@/lib/i18n";
import { currentUser, store, useSpaStore, type Role } from "@/lib/spa-store";
import { cn } from "@/lib/utils";

const ROLES: { role: RoleKey; to: string; Icon: typeof UserIcon }[] = [
  { role: "customer", to: "/customer", Icon: CalendarCheck },
  { role: "therapist", to: "/therapist", Icon: UserIcon },
  { role: "admin", to: "/admin", Icon: LayoutGrid },
];

export const Route = createFileRoute("/signin")({
  validateSearch: (s: Record<string, unknown>): { role?: Role } => ({
    role: s.role === "therapist" || s.role === "admin" || s.role === "customer" ? s.role : undefined,
  }),
  head: () => ({ meta: [{ title: "Sign in · Aurelle Spa" }] }),
  component: DemoSignInPage,
});

/** Demo login screen: pick a role, then pick which person to be. Used after sign out and by the role buttons. */
function DemoSignInPage() {
  const router = useRouter();
  const search = Route.useSearch();
  const { locale } = useI18n();
  const g = guideCopy(locale);
  const users = useSpaStore((s) => s.users);
  const me = useSpaStore(currentUser);
  const [role, setRole] = useState<RoleKey>(search.role ?? me?.role ?? "customer");
  const people = users.filter((u) => u.role === role);
  const target = ROLES.find((r) => r.role === role)!;

  return (
    <div className="min-h-screen bg-secondary/30">
      <SiteHeader />
      <main className="mx-auto max-w-2xl px-4 py-10 sm:px-6 sm:py-14">
        <h1 className="font-serif text-3xl sm:text-4xl">{g.title}</h1>
        <p className="mt-2 text-muted-foreground">{g.sub}</p>

        <div className="mt-8 grid grid-cols-3 gap-2 sm:gap-3" role="radiogroup">
          {ROLES.map(({ role: r, Icon }) => (
            <button
              key={r}
              type="button"
              role="radio"
              aria-checked={role === r}
              onClick={() => setRole(r)}
              className={cn(
                "flex flex-col items-start gap-2 rounded-2xl border bg-card p-3 text-start transition-all sm:min-h-[7.5rem] sm:p-4",
                role === r
                  ? "border-primary shadow-[var(--shadow-luxe)] ring-2 ring-primary/30"
                  : "border-border hover:border-primary/40",
              )}
            >
              <span
                className={cn(
                  "flex h-10 w-10 items-center justify-center rounded-xl",
                  role === r ? "bg-primary text-primary-foreground" : "bg-primary/10 text-primary",
                )}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="font-serif text-lg leading-tight sm:text-xl">{g.roles[r]}</span>
              <span className="hidden text-sm leading-snug text-muted-foreground sm:block">{g.roleLine[r]}</span>
            </button>
          ))}
        </div>

        <p className="mt-3 text-sm text-muted-foreground sm:hidden">{g.roleLine[role]}</p>

        <h2 className="mt-8 text-sm font-semibold uppercase tracking-[0.15em] text-muted-foreground">
          {g.pickPerson}
        </h2>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {people.map((u) => (
            <li key={u.id}>
              <button
                type="button"
                onClick={() => {
                  store.signIn(u.id);
                  router.navigate({ to: target.to });
                }}
                className="flex w-full items-center gap-3 rounded-xl border border-border bg-card px-4 py-3 text-start transition-colors hover:border-primary hover:bg-primary/5"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                  <UserIcon className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1 truncate font-medium">{u.full_name}</span>
                {u.role === "therapist" && !u.approved && (
                  <span className="text-xs text-muted-foreground">{g.pending}</span>
                )}
              </button>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}
