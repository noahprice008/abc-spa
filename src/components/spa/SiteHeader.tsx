import { Link, useRouter } from "@tanstack/react-router";
import { usePackage } from "@/lib/package-preview";
import { Globe, LogOut, User as UserIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { currentUser, store, useSpaStore } from "@/lib/spa-store";
import { LOCALES, useI18n } from "@/lib/i18n";

const nav = [
  { to: "/", key: "nav.home", needs: null },
  { to: "/treatments", key: "nav.treatments", needs: "publicSite" },
  { to: "/customer", key: "nav.customer", needs: "bookings" },
  { to: "/therapist", key: "nav.therapist", needs: "staffScheduling" },
  { to: "/admin", key: "nav.admin", needs: "staffScheduling" },
] as const;

export function SiteHeader() {
  const user = useSpaStore(currentUser);
  const users = useSpaStore((s) => s.users);
  const router = useRouter();
  const { t, locale, setLocale } = useI18n();
  const pkg = usePackage();

  return (
    <header className="sticky top-0 z-40 border-b border-[color:var(--gold)]/20 bg-background/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2">
          <img
            src="/logo.png"
            alt="Abc Spa"
            width={40}
            height={40}
            className="h-10 w-10 rounded-full object-contain"
          />
          <div className="leading-tight">
            <div className="font-serif text-lg tracking-[0.08em]">{t("brand.name")}</div>
            <div className="text-[10px] uppercase tracking-[0.28em] text-[color:var(--gold)]">
              {t("brand.tagline")}
            </div>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {nav
            .filter((n) => !n.needs || pkg.features[n.needs])
            .map((n) => (
              <Link
                key={n.to}
                to={n.to}
                className="rounded-full px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                activeProps={{
                  className: "rounded-full px-3 py-1.5 text-sm bg-secondary text-foreground",
                }}
                activeOptions={{ exact: n.to === "/" }}
              >
                {t(n.key)}
              </Link>
            ))}
        </nav>

        <div className="flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="rounded-full text-xs uppercase tracking-[0.18em]"
              >
                <Globe className="mr-1.5 h-3.5 w-3.5" />
                {locale.toUpperCase()}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44">
              <DropdownMenuLabel>{t("lang.label")}</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {LOCALES.map((l) => (
                <DropdownMenuItem
                  key={l.code}
                  onClick={() => setLocale(l.code)}
                  className={l.code === locale ? "font-medium text-[color:var(--gold)]" : ""}
                >
                  <span className="mr-2 text-[10px] uppercase tracking-widest text-muted-foreground">
                    {l.code}
                  </span>
                  {l.native}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="rounded-full">
                  <UserIcon className="mr-2 h-4 w-4" />
                  {user.full_name.split(" ")[0]}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>
                  <div className="text-sm font-medium">{user.full_name}</div>
                  <div className="text-xs capitalize text-muted-foreground">{user.role}</div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() =>
                    router.navigate({
                      to:
                        user.role === "admin"
                          ? "/admin"
                          : user.role === "therapist"
                            ? "/therapist"
                            : "/customer",
                    })
                  }
                >
                  {t("auth.myPortal")}
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => {
                    store.signOut();
                    router.navigate({ to: "/" });
                  }}
                >
                  <LogOut className="mr-2 h-4 w-4" /> {t("auth.signOut")}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button size="sm" className="rounded-full">
                  {t("auth.signIn")}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64">
                <DropdownMenuLabel>{t("auth.quickDemo")}</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {users
                  .filter((u) => u.role !== "therapist" || u.approved)
                  .map((u) => (
                    <DropdownMenuItem
                      key={u.id}
                      onClick={() => {
                        store.signIn(u.id);
                        router.navigate({
                          to:
                            u.role === "admin"
                              ? "/admin"
                              : u.role === "therapist"
                                ? "/therapist"
                                : "/customer",
                        });
                      }}
                    >
                      <div className="flex flex-col">
                        <span className="text-sm">{u.full_name}</span>
                        <span className="text-xs capitalize text-muted-foreground">{u.role}</span>
                      </div>
                    </DropdownMenuItem>
                  ))}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>
    </header>
  );
}
