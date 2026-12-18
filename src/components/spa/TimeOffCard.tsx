import { useState } from "react";
import { format } from "date-fns";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { parseISODate, todayISO } from "@/lib/dates";
import { store, useSpaStore } from "@/lib/spa-store";

/** A therapist's holidays and days off. Free hours in the range close; booked hours stay for the manager to move. */
export function TimeOffCard({ therapistId }: { therapistId: string }) {
  const mine = useSpaStore((s) => s.timeOff.filter((t) => t.therapist_id === therapistId));
  const [start, setStart] = useState(todayISO());
  const [end, setEnd] = useState(todayISO());
  const [reason, setReason] = useState("");
  const fmt = (d: string) => format(parseISODate(d), "d MMM yyyy");

  return (
    <Card className="mt-6 border-border/60 shadow-none">
      <CardHeader>
        <CardTitle className="font-serif text-xl">Time off</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-[1fr_1fr_2fr_auto] sm:items-end">
          <div>
            <Label>From</Label>
            <Input
              type="date"
              value={start}
              min={todayISO()}
              onChange={(e) => setStart(e.target.value)}
            />
          </div>
          <div>
            <Label>To</Label>
            <Input type="date" value={end} min={start} onChange={(e) => setEnd(e.target.value)} />
          </div>
          <div>
            <Label>Note (optional)</Label>
            <Input
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Holiday, course…"
            />
          </div>
          <Button
            onClick={() => {
              const res = store.addTimeOff(therapistId, start, end, reason || undefined);
              if (!res.ok) return toast.error(res.reason);
              setReason("");
              if (res.bookingsInRange > 0)
                toast.warning(
                  `Time off saved. ${res.bookingsInRange} booking${res.bookingsInRange === 1 ? " is" : "s are"} still in this range: ask the manager to move ${res.bookingsInRange === 1 ? "it" : "them"}.`,
                );
              else toast.success("Time off saved");
            }}
          >
            Add
          </Button>
        </div>
        {mine.length === 0 && <p className="text-sm text-muted-foreground">No time off booked.</p>}
        {mine.map((t) => (
          <div
            key={t.id}
            className="flex items-center justify-between rounded-md border border-border/60 p-3 text-sm"
          >
            <span>
              {fmt(t.start_date)} – {fmt(t.end_date)}
              {t.reason ? <span className="ml-2 text-muted-foreground">{t.reason}</span> : null}
            </span>
            <button
              aria-label="Remove time off"
              className="text-muted-foreground hover:text-destructive"
              onClick={() => store.removeTimeOff(t.id)}
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
