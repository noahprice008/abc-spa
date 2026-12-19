import { Link, useRouter, useRouterState } from "@tanstack/react-router";
import { usePackage } from "@/lib/package-preview";
import { ArrowRight, Globe, LogOut, Menu, User as UserIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { LogoMark } from "@/components/spa/Logo";
import { SPA_NAME, SPA_TAGLINE } from "@/lib/brand";
import { currentUser, store, useSpaStore } from "@/lib/spa-store";
import { LOCALES, useI18n } from "@/lib/i18n";
import { track } from "@/lib/tracking";

const nav = [
  { to: "/", key: "nav.home", needs: null },
  { to: "/treatments", key: "nav.treatments", needs: "publicSite" },
  { to: "/customer", key: "nav.customer", needs: "bookings" },
  { to: "/therapist", key: "nav.therapist", needs: "staffScheduling" },
  { to: "/admin", key: "nav.admin", needs: "staffScheduling" },
] as const;

/** Links on the landing page. They scroll to a section, so they are plain anchors. */
const landingNav = [
  { id: "how", label: "How it works" },
  { id: "plans", label: "Plans" },
  { id: "faq", label: "Questions" },
];

export function SiteHeader({ variant = "app" }: { variant?: "landing" | "app" }) {
  const user = useSpaStore(currentUser);
  const users = useSpaStore((s) => s.users);
  const router = useRouter();
  const { t, locale, setLocale } = useI18n();
  const pkg = usePackage();
  const landing = variant === "landing";
  // On the home page an anchor scrolls. On the pages around the intake it goes home first.
  const onHome = useRouterState({ select: (st) => st.location.pathname === "/" });
  const anchor = (id: string) => `${onHome ? "" : "/"}#${id}`;

  return (
    <header className="sticky top-0 z-40 border-b border-[color:var(--gold)]/20 bg-background/90 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5" aria-label={`${SPA_NAME}, home`}>
          <LogoMark className="h-10 w-10 shrink-0" />
          <div className="leading-tight">
            <div className="font-serif text-xl tracking-[0.03em]">{SPA_NAME}</div>
            <div className="text-[10px] font-medium uppercase tracking-[0.24em] text-[color:var(--gold)]">
              {landing ? SPA_TAGLINE : t("brand.tagline")}
            </div>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {landing
            ? landingNav.map((n) => (
                <a
                  key={n.id}
                  href={anchor(n.id)}
                  className="rounded-full px-3.5 py-2 text-sm text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                >
                  {n.label}
                </a>
              ))
            : nav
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
          {landing ? (
            <>
              <Button asChild variant="outline" className="hidden rounded-full lg:inline-flex">
                <a href={anchor("prices")} onClick={() => track("intake_cta", { from: "header" })}>
                  Get my prices
                </a>
              </Button>
              <Button asChild className="hidden rounded-full sm:inline-flex">
                <a href={anchor("try")} onClick={() => track("demo_cta", { from: "header" })}>
                  Try the live demo <ArrowRight className="ml-1.5 h-4 w-4" aria-hidden="true" />
                </a>
              </Button>
            </>
          ) : (
            <>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="rounded-full text-xs uppercase tracking-[0.18em]"
                    aria-label={t("lang.label")}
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
                    <Button size="sm" variant="outline" className="rounded-full">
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
                            <span className="text-xs capitalize text-muted-foreground">
                              {u.role}
                            </span>
                          </div>
                        </DropdownMenuItem>
                      ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
              <Button asChild size="sm" className="hidden rounded-full sm:inline-flex">
                <Link
                  to="/"
                  hash="prices"
                  onClick={() => track("intake_cta", { from: "app_header" })}
                >
                  Get my prices
                </Link>
              </Button>
            </>
          )}

          {/* Phone menu */}
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden" aria-label="Open menu">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[85vw] max-w-sm">
              <SheetHeader className="text-left">
                <SheetTitle className="font-serif text-2xl">{SPA_NAME}</SheetTitle>
                <SheetDescription>{SPA_TAGLINE}</SheetDescription>
              </SheetHeader>
              <div className="mt-6 flex flex-col gap-1">
                {landing
                  ? landingNav.map((n) => (
                      <SheetClose asChild key={n.id}>
                        <a
                          href={anchor(n.id)}
                          className="rounded-lg px-3 py-3 text-base hover:bg-secondary"
                        >
                          {n.label}
                        </a>
                      </SheetClose>
                    ))
                  : nav
                      .filter((n) => !n.needs || pkg.features[n.needs])
                      .map((n) => (
                        <SheetClose asChild key={n.to}>
                          <Link
                            to={n.to}
                            className="rounded-lg px-3 py-3 text-base hover:bg-secondary"
                          >
                            {t(n.key)}
                          </Link>
                        </SheetClose>
                      ))}
              </div>
              <div className="mt-6 flex flex-col gap-3">
                <SheetClose asChild>
                  {landing ? (
                    <Button asChild size="lg" className="rounded-full">
                      <a href={anchor("try")} onClick={() => track("demo_cta", { from: "menu" })}>
                        Try the live demo
                      </a>
                    </Button>
                  ) : (
                    <Button asChild size="lg" className="rounded-full">
                      <Link to="/" hash="try" onClick={() => track("demo_cta", { from: "menu" })}>
                        Try the live demo
                      </Link>
                    </Button>
                  )}
                </SheetClose>
                <SheetClose asChild>
                  <Button asChild size="lg" variant="outline" className="rounded-full">
                    <Link
                      to="/"
                      hash="prices"
                      onClick={() => track("intake_cta", { from: "menu" })}
                    >
                      Get my prices
                    </Link>
                  </Button>
                </SheetClose>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
