import { Link, useRouter } from "@tanstack/react-router";
import { Leaf, LogOut, User as UserIcon } from "lucide-react";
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

const nav = [
  { to: "/", label: "Home" },
  { to: "/treatments", label: "Treatments" },
  { to: "/customer", label: "Customer" },
  { to: "/therapist", label: "Therapist" },
  { to: "/admin", label: "Admin" },
] as const;

export function SiteHeader() {
  const user = useSpaStore(currentUser);
  const users = useSpaStore((s) => s.users);
  const router = useRouter();

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <Leaf className="h-4 w-4" />
          </span>
          <div className="leading-tight">
            <div className="font-serif text-lg tracking-wide">Abc Spa</div>
            <div className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Wellness Sanctuary</div>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {nav.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              className="rounded-full px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              activeProps={{ className: "rounded-full px-3 py-1.5 text-sm bg-secondary text-foreground" }}
              activeOptions={{ exact: n.to === "/" }}
            >
              {n.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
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
                <DropdownMenuItem onClick={() => router.navigate({ to: user.role === "admin" ? "/admin" : user.role === "therapist" ? "/therapist" : "/customer" })}>
                  My portal
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => { store.signOut(); router.navigate({ to: "/" }); }}>
                  <LogOut className="mr-2 h-4 w-4" /> Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button size="sm" className="rounded-full">Sign in</Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64">
                <DropdownMenuLabel>Quick demo login</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {users.filter((u) => u.role !== "therapist" || u.approved).map((u) => (
                  <DropdownMenuItem key={u.id} onClick={() => {
                    store.signIn(u.id);
                    router.navigate({ to: u.role === "admin" ? "/admin" : u.role === "therapist" ? "/therapist" : "/customer" });
                  }}>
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