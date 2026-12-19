import { useState } from "react";
import { demoCurrency } from "@/lib/money";
import { format } from "date-fns";
import { Mail, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { store, useSpaStore } from "@/lib/spa-store";

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/** Business settings the owner changes without touching code: payout, weekly deadline, rooms. */
export function SettingsPanel() {
  const settings = useSpaStore((s) => s.settings);
  const rooms = useSpaStore((s) => s.rooms);
  const [payout, setPayout] = useState(String(settings.payPerMinute));
  const [room, setRoom] = useState("");

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card className="border-border/60 shadow-none">
        <CardHeader>
          <CardTitle className="font-serif text-2xl">Pay and deadlines</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>
              {demoCurrency() === "ILS"
                ? "Therapist pay per minute (₪, for each completed treatment)"
                : "Therapist pay per minute ($, for each completed treatment)"}
            </Label>
            <div className="flex gap-2">
              <Input
                type="number"
                min={0}
                step={0.05}
                value={payout}
                onChange={(e) => setPayout(e.target.value)}
              />
              <Button
                onClick={() => {
                  const res = store.updateSettings({ payPerMinute: Number(payout) });
                  if (res.ok) toast.success("Pay rate saved");
                  else toast.error(res.reason);
                }}
              >
                Save
              </Button>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label>Availability due by (day)</Label>
              <Select
                value={String(settings.deadlineWeekday)}
                onValueChange={(v) => store.updateSettings({ deadlineWeekday: Number(v) })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {DAYS.map((d, i) => (
                    <SelectItem key={d} value={String(i)}>
                      {d}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Hour</Label>
              <Select
                value={String(settings.deadlineHour)}
                onValueChange={(v) => store.updateSettings({ deadlineHour: Number(v) })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Array.from({ length: 24 }, (_, h) => (
                    <SelectItem key={h} value={String(h)}>
                      {String(h).padStart(2, "0")}:00
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            Opening hours and the business name are set when your own version of the site is built.
          </p>
        </CardContent>
      </Card>

      <Card className="border-border/60 shadow-none">
        <CardHeader>
          <CardTitle className="font-serif text-2xl">Treatment rooms</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm text-muted-foreground">
            Only as many treatments can run at once as there are rooms. Online bookings respect
            this.
          </p>
          {rooms.map((r) => (
            <div
              key={r.id}
              className="flex items-center justify-between rounded-md border border-border/60 p-3 text-sm"
            >
              <span>{r.name}</span>
              <button
                aria-label={`Remove ${r.name}`}
                className="text-muted-foreground hover:text-destructive"
                onClick={() => {
                  const res = store.removeRoom(r.id);
                  if (!res.ok) toast.error(res.reason);
                }}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
          <div className="flex gap-2">
            <Input
              placeholder="New room name"
              value={room}
              onChange={(e) => setRoom(e.target.value)}
            />
            <Button
              onClick={() => {
                const res = store.addRoom(room);
                if (!res.ok) return toast.error(res.reason);
                setRoom("");
              }}
            >
              Add
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

/** Messages sent through the website's contact form. */
export function InboxPanel() {
  const inbox = useSpaStore((s) => s.inbox);
  return (
    <Card className="border-border/60 shadow-none">
      <CardHeader>
        <CardTitle className="font-serif text-2xl">Messages from the website</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {inbox.length === 0 && (
          <p className="text-sm text-muted-foreground">
            Nothing yet. Messages sent through the contact form on the home page appear here.
          </p>
        )}
        {inbox.map((m) => (
          <div key={m.id} className="rounded-lg border border-border/60 p-4 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-medium">
                {m.name} {!m.read && <Badge className="ml-2">New</Badge>}
              </div>
              <div className="text-xs text-muted-foreground">
                {format(new Date(m.created_at), "EEE d MMM, HH:mm")}
              </div>
            </div>
            <div className="mt-1 text-xs text-muted-foreground">
              <Mail className="mr-1 inline h-3 w-3" />
              {m.email}
              {m.phone ? ` · ${m.phone}` : ""}
            </div>
            <p className="mt-2 whitespace-pre-wrap">{m.message}</p>
            <div className="mt-3 flex gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => store.markInboxRead(m.id, !m.read)}
              >
                Mark as {m.read ? "unread" : "read"}
              </Button>
              <Button size="sm" variant="ghost" onClick={() => store.removeInboxMessage(m.id)}>
                Delete
              </Button>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

/** Customers waiting for a time on a full day. */
export function WaitlistCard() {
  const state = useSpaStore((s) => s);
  if (state.waitlist.length === 0) return null;
  return (
    <Card className="border-border/60 shadow-none md:col-span-2 lg:col-span-4">
      <CardHeader>
        <CardTitle className="font-serif text-2xl">Waitlist</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {[...state.waitlist]
          .sort((a, b) => a.date.localeCompare(b.date))
          .map((w) => (
            <div
              key={w.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border/60 p-3 text-sm"
            >
              <span className="font-medium">
                {state.users.find((u) => u.id === w.customer_id)?.full_name}
              </span>
              <span className="text-muted-foreground">
                {state.treatments.find((t) => t.id === w.treatment_id)?.title} · {w.date}
              </span>
              <Badge variant={w.status === "opened" ? "default" : "outline"}>
                {w.status === "opened" ? "A time is open: call them" : "Waiting"}
              </Badge>
              <Button size="sm" variant="ghost" onClick={() => store.leaveWaitlist(w.id)}>
                Remove
              </Button>
            </div>
          ))}
      </CardContent>
    </Card>
  );
}
