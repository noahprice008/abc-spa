import { Link, useRouter, useRouterState } from "@tanstack/react-router";
import { usePackage } from "@/lib/package-preview";
import { Globe, LogOut, Menu, User as UserIcon } from "lucide-react";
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
import { LogoMark, ProductLogo } from "@/components/spa/Logo";
import { QuickShare } from "@/components/spa/QuickShare";
import { SPA_NAME } from "@/lib/brand";
import { currentUser, store, useSpaStore } from "@/lib/spa-store";
import { guideCopy } from "@/lib/demo-guide-copy";
import { useCopy, useHomePath } from "@/lib/funnel";
import { useI18n } from "@/lib/i18n";
import { track } from "@/lib/tracking";

const nav = [
  { to: "/", key: "nav.home", needs: null },
  { to: "/treatments", key: "nav.treatments", needs: "publicSite" },
] as const;

export function SiteHeader({ variant = "app" }: { variant?: "landing" | "app" }) {
  const user = useSpaStore(currentUser);
  const users = useSpaStore((s) => s.users);
  const router = useRouter();
  const { t, locale, setLocale, guestLocales } = useI18n();
  const c = useCopy();
  const home = useHomePath();
  const landingNav = [
    { id: "try", label: c.header.nav.how },
    { id: "plans", label: c.header.nav.plans },
    { id: "faq", label: c.header.nav.faq },
  ];
  const pkg = usePackage();
  const landing = variant === "landing";
  // On the home page an anchor scrolls. On the pages around the intake it goes home first.
  const onHome = useRouterState({ select: (st) => st.location.pathname === home });
  const anchor = (id: string) => `${onHome ? "" : home}#${id}`;

  return (
    <header className="sticky top-[var(--banner-h,0px)] z-40 border-b border-[color:var(--gold)]/20 bg-background/90 backdrop-blur-xl">
      <div
        className={`mx-auto flex h-16 items-center justify-between gap-3 px-4 sm:px-6 ${landing ? "max-w-6xl" : "max-w-7xl lg:px-8"}`}
      >
        <Link
          to={home}
          onClick={(e) => {
            // Already on the home page: the logo means "back to the very top", not "reload this page".
            if (window.location.pathname === home || window.location.pathname === home + "/") {
              e.preventDefault();
              window.history.replaceState(
                null,
                "",
                window.location.pathname + window.location.search,
              );
              window.scrollTo({ top: 0, behavior: "smooth" });
            }
          }}
          className="flex min-h-11 min-w-0 items-center gap-2"
          aria-label={`${landing ? c.header.name : SPA_NAME}, home`}
        >
          {landing ? (
            <ProductLogo by={c.header.tagline} />
          ) : (
            <>
              <LogoMark className="h-9 w-9 shrink-0 sm:h-10 sm:w-10" />
              <div className="leading-tight">
                <div className="whitespace-nowrap text-base font-semibold min-[400px]:text-lg sm:text-xl">
                  {SPA_NAME}
                </div>
                <div className="hidden text-xs font-medium text-[color:var(--gold)] sm:block">
                  {t("brand.tagline")}
                </div>
              </div>
            </>
          )}
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {landing
            ? landingNav.map((n) => (
                <a
                  key={n.id}
                  href={anchor(n.id)}
                  className="inline-flex min-h-11 items-center rounded-full px-3.5 text-base text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                >
                  {n.label}
                </a>
              ))
            : nav
                .filter((n) => !n.needs || pkg.features[n.needs])
                .map((n) => (
                  <Link
                    key={n.to}
                    to={n.to === "/" ? home : n.to}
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

        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <QuickShare className={landing ? undefined : "max-md:hidden"} />
          {landing ? (
            <>
              <Button
                asChild
                className="hidden h-11 rounded-xl px-5 text-base font-semibold sm:inline-flex"
              >
                <a href={anchor("prices")} onClick={() => track("intake_cta", { from: "header" })}>
                  {c.header.prices}
                </a>
              </Button>
            </>
          ) : (
            <>
              {guestLocales.length > 0 && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="rounded-full px-2 text-xs uppercase tracking-[0.18em] sm:px-3"
                      aria-label={t("lang.label")}
                    >
                      <Globe className="me-1 h-3.5 w-3.5 max-[420px]:hidden" />
                      {locale.toUpperCase()}
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-44">
                    <DropdownMenuLabel>{t("lang.label")}</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    {guestLocales.map((l) => (
                      <DropdownMenuItem
                        key={l.code}
                        onClick={() => setLocale(l.code)}
                        className={l.code === locale ? "font-medium text-[color:var(--gold)]" : ""}
                      >
                        <span className="me-2 text-[10px] uppercase tracking-widest text-muted-foreground">
                          {l.code}
                        </span>
                        {l.native}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
              {user ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm" className="rounded-full">
                      <UserIcon className="me-2 h-4 w-4" />
                      {user.full_name.split(" ")[0]}
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    <DropdownMenuLabel>
                      <div className="text-sm font-medium">{user.full_name}</div>
                      <div className="text-xs text-muted-foreground">
                        {guideCopy(locale).roles[user.role]}
                      </div>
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
                      onClick={() =>
                        router.navigate({ to: "/signin", search: { role: user.role } })
                      }
                    >
                      <UserIcon className="me-2 h-4 w-4" /> {t("auth.switchUser")}
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => {
                        store.signOut();
                        router.navigate({ to: "/signin", search: { role: user.role } });
                      }}
                    >
                      <LogOut className="me-2 h-4 w-4" /> {t("auth.signOut")}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <Button
                  size="sm"
                  variant="outline"
                  className="rounded-full"
                  onClick={() => router.navigate({ to: "/signin" })}
                >
                  {t("auth.signIn")}
                </Button>
              )}
            </>
          )}

          {/* Phone menu */}
          <Sheet>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-11 w-11 md:hidden"
                aria-label={c.header.menu}
              >
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side={c.dir === "rtl" ? "left" : "right"} className="w-[85vw] max-w-sm">
              <SheetHeader className="text-start sm:text-start">
                <SheetTitle className="font-serif text-2xl">
                  {landing ? c.header.name : SPA_NAME}
                </SheetTitle>
                <SheetDescription>{c.header.tagline}</SheetDescription>
              </SheetHeader>
              {!landing && (
                <div className="mt-4 flex justify-end md:hidden">
                  <QuickShare inMenu />
                </div>
              )}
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
                  <Button asChild size="lg" className="h-12 rounded-2xl text-base">
                    <Link
                      to={home}
                      hash="prices"
                      onClick={() => track("intake_cta", { from: "menu" })}
                    >
                      {c.header.prices}
                    </Link>
                  </Button>
                </SheetClose>
                <SheetClose asChild>
                  {landing ? (
                    <Button
                      asChild
                      size="lg"
                      variant="outline"
                      className="h-12 rounded-2xl text-base"
                    >
                      <a href={anchor("try")} onClick={() => track("demo_cta", { from: "menu" })}>
                        {c.header.demo}
                      </a>
                    </Button>
                  ) : (
                    <Button
                      asChild
                      size="lg"
                      variant="outline"
                      className="h-12 rounded-2xl text-base"
                    >
                      <Link
                        to={home}
                        hash="try"
                        onClick={() => track("demo_cta", { from: "menu" })}
                      >
                        {c.header.demo}
                      </Link>
                    </Button>
                  )}
                </SheetClose>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
      <div className="scroll-progress" aria-hidden="true" />
    </header>
  );
}
