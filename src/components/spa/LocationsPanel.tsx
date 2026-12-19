import { MapPin, Plus } from "lucide-react";
import { money } from "@/lib/money";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { displayStatus, priceOf, useSpaStore } from "@/lib/spa-store";

/** Bliss includes up to this many locations. More are quoted. */
const INCLUDED_LOCATIONS = 3;
const SAMPLE_LOCATIONS = ["Aurelle Downtown", "Aurelle Riverside"];

/**
 * Locations at a glance. In this demo the therapists are split between two sample locations, and
 * each location's bookings and revenue come from its own therapists' bookings.
 */
export function LocationsPanel() {
  const state = useSpaStore((s) => s);
  const therapists = state.users.filter((u) => u.role === "therapist" && u.approved);

  const rows = SAMPLE_LOCATIONS.map((name, i) => {
    const team = therapists.filter((_, idx) => idx % SAMPLE_LOCATIONS.length === i);
    const ids = new Set(team.map((t) => t.id));
    const bookings = state.bookings.filter(
      (b) => ids.has(b.therapist_id) && displayStatus(state, b) !== "cancelled",
    );
    const revenue = bookings.reduce((sum, b) => sum + priceOf(state, b), 0);
    return { name, team, bookings: bookings.length, revenue };
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-2xl">Your locations</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Bliss includes up to {INCLUDED_LOCATIONS} locations. You are using {rows.length} of{" "}
          {INCLUDED_LOCATIONS}. Each location has its own team, bookings and revenue.
        </p>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {rows.map((r) => (
          <Card key={r.name} className="border-border/60 shadow-none">
            <CardContent className="space-y-4 p-6">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-[color:var(--gold)]" aria-hidden="true" />
                <h3 className="font-serif text-xl">{r.name}</h3>
              </div>
              <dl className="grid grid-cols-3 gap-2 text-center">
                <div>
                  <dd className="font-serif text-2xl">{r.team.length}</dd>
                  <dt className="text-xs text-muted-foreground">Therapists</dt>
                </div>
                <div>
                  <dd className="font-serif text-2xl">{r.bookings}</dd>
                  <dt className="text-xs text-muted-foreground">Bookings</dt>
                </div>
                <div>
                  <dd className="font-serif text-2xl">{money(r.revenue)}</dd>
                  <dt className="text-xs text-muted-foreground">Revenue</dt>
                </div>
              </dl>
              <p className="text-xs text-muted-foreground">
                {r.team.map((t) => t.full_name.split(" ")[0]).join(", ") || "No therapists yet"}
              </p>
            </CardContent>
          </Card>
        ))}
        <Card className="border-dashed border-border bg-transparent shadow-none">
          <CardContent className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
            <p className="text-sm text-muted-foreground">
              {INCLUDED_LOCATIONS - rows.length} more location included. Need more than{" "}
              {INCLUDED_LOCATIONS}? Extra locations are quoted.
            </p>
            <Button
              variant="outline"
              className="min-h-11 rounded-full"
              onClick={() => toast.message("In your own build we add the location for you.")}
            >
              <Plus className="me-1.5 h-4 w-4" aria-hidden="true" /> Add a location
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
