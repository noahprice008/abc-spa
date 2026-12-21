import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { SiteHeader } from "@/components/spa/SiteHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { currentUser, store, useSpaStore, type Role } from "@/lib/spa-store";
import { cn } from "@/lib/utils";

const ROLES: { role: Role; label: "therapist" | "admin" | "customer"; to: string }[] = [
  { role: "therapist", label: "therapist", to: "/therapist" },
  { role: "admin", label: "admin", to: "/admin" },
  { role: "customer", label: "customer", to: "/customer" },
];

export const ROLE_LABEL: Record<Role, string> = { therapist: "Therapist", admin: "Manager", customer: "Customer" };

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
  const users = useSpaStore((s) => s.users);
  const me = useSpaStore(currentUser);
  const [role, setRole] = useState<Role>(search.role ?? me?.role ?? "therapist");
  const people = users.filter((u) => u.role === role);
  const target = ROLES.find((r) => r.role === role)!;

  return (
    <div className="min-h-screen bg-secondary/30">
      <SiteHeader />
      <div className="mx-auto max-w-md px-6 py-12">
        <Card className="border-border/60 shadow-none">
          <CardHeader>
            <CardTitle className="font-serif text-3xl">Choose who to sign in as</CardTitle>
            <p className="text-sm text-muted-foreground">
              Demo: pick a role, then a person. No password needed.
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-3 gap-1 rounded-full border border-border bg-background p-1">
              {ROLES.map((r) => (
                <button
                  key={r.role}
                  type="button"
                  onClick={() => setRole(r.role)}
                  className={cn(
                    "rounded-full px-2 py-2 text-sm font-medium transition-colors",
                    role === r.role ? "bg-primary text-primary-foreground" : "hover:bg-secondary",
                  )}
                >
                  {ROLE_LABEL[r.role]}
                </button>
              ))}
            </div>
            <div className="space-y-2">
              {people.map((u) => (
                <Button
                  key={u.id}
                  variant="outline"
                  className="w-full justify-start"
                  onClick={() => {
                    store.signIn(u.id);
                    router.navigate({ to: target.to });
                  }}
                >
                  <span>{u.full_name}</span>
                  {u.role === "therapist" && !u.approved && (
                    <span className="ms-2 text-xs text-muted-foreground">Pending</span>
                  )}
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
