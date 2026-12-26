import { useState } from "react";
import { format } from "date-fns";
import { BellRing, Lock } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { addDaysISO, parseISODate, todayISO, weekStartISO } from "@/lib/dates";
import {
  store,
  submissionBoard,
  submissionDeadline,
  useSpaStore,
  type SubmissionStatus,
} from "@/lib/spa-store";

const LABEL: Record<SubmissionStatus, string> = {
  submitted: "Submitted",
  pending: "Waiting",
  overdue: "Overdue",
  away: "Away",
};

const fmtDay = (iso: string) => format(parseISODate(iso), "EEE d MMM");
const fmtWhen = (iso: string) => format(new Date(iso), "EEE d MMM, HH:mm");

/** Manager view: who has submitted next week's availability, who has not, and one-click reminders. */
export function SubmissionBoard() {
  const state = useSpaStore((s) => s);
  const thisWeek = weekStartISO(todayISO());
  const [week, setWeek] = useState(addDaysISO(thisWeek, 7));
  const rows = submissionBoard(state, week);
  const deadline = submissionDeadline(week);
  const waiting = rows.filter((r) => r.status === "pending" || r.status === "overdue");
  const submitted = rows.filter((r) => r.status === "submitted").length;
  const locked = state.locks.some((l) => l.start_date <= week && l.end_date >= addDaysISO(week, 6));
  const log = state.reminders.filter((r) => r.week_start === week);

  return (
    <div className="space-y-6">
      <Card className="border-border/60 shadow-none">
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
          <div>
            <CardTitle className="font-serif text-2xl">Weekly submissions</CardTitle>
            <p className="mt-1 text-sm text-muted-foreground">
              Deadline for this week:{" "}
              <span className="text-foreground">{fmtWhen(deadline.toISOString())}</span>
            </p>
          </div>
          <Select value={week} onValueChange={setWeek}>
            <SelectTrigger className="w-56">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {[0, 1, 2].map((i) => {
                const w = addDaysISO(thisWeek, i * 7);
                return (
                  <SelectItem key={w} value={w}>
                    {i === 0 ? "This week" : i === 1 ? "Next week" : "In two weeks"} · {fmtDay(w)}
                  </SelectItem>
                );
              })}
            </SelectContent>
          </Select>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <Badge variant="secondary">
              {submitted} of {rows.length} submitted
            </Badge>
            {waiting.length > 0 && (
              <Badge variant="outline">{waiting.length} still to submit</Badge>
            )}
            <div className="ms-auto flex flex-wrap gap-2">
              <Button
                size="sm"
                disabled={waiting.length === 0}
                onClick={() => {
                  const { therapists } = store.sendNudges(week);
                  toast.success(
                    `Reminder sent to ${therapists} therapist${therapists === 1 ? "" : "s"} (email simulated, WhatsApp is a placeholder)`,
                  );
                }}
              >
                <BellRing className="me-1 h-4 w-4" /> Remind {waiting.length || ""} waiting
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={locked}
                onClick={() => {
                  store.lockWeek(week);
                  toast.success("Week locked. Therapists can no longer change it.");
                }}
              >
                <Lock className="me-1 h-4 w-4" /> {locked ? "Week locked" : "Lock this week"}
              </Button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-sm">
              <thead>
                <tr className="text-xs [&>th]:text-start uppercase tracking-wider text-muted-foreground">
                  <th className="py-2">Therapist</th>
                  <th>Status</th>
                  <th>Hours open</th>
                  <th>Submitted</th>
                  <th>Last reminder</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.therapist.id} className="border-t border-border/60">
                    <td className="py-3 font-medium">{r.therapist.full_name}</td>
                    <td>
                      <Badge
                        variant="outline"
                        className={
                          r.status === "submitted"
                            ? "border-available bg-available text-white"
                            : r.status === "overdue"
                              ? "border-unavailable bg-unavailable-soft text-unavailable-ink"
                              : ""
                        }
                      >
                        {LABEL[r.status]}
                      </Badge>
                    </td>
                    <td>
                      {r.hoursOpen}
                      {r.status === "submitted" && r.hoursOpen === 0 && (
                        <span className="ms-2 text-xs text-destructive">
                          confirmed with no hours
                        </span>
                      )}
                    </td>
                    <td className="text-muted-foreground">
                      {r.confirmedAt ? fmtWhen(r.confirmedAt) : "—"}
                    </td>
                    <td className="text-muted-foreground">
                      {r.lastReminder ? fmtWhen(r.lastReminder) : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <Card className="border-border/60 shadow-none">
        <CardHeader>
          <CardTitle className="font-serif text-xl">Reminders sent for this week</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          {log.length === 0 && <p className="text-muted-foreground">None yet.</p>}
          {log.slice(0, 12).map((r) => {
            const who = state.users.find((u) => u.id === r.therapist_id)?.full_name ?? "Unknown";
            return (
              <div
                key={r.id}
                className="flex items-center justify-between rounded-md border border-border/60 p-2"
              >
                <span>{who}</span>
                <span className="text-muted-foreground">
                  {r.channel === "email" ? "Email" : "WhatsApp"} ·{" "}
                  {r.status === "simulated" ? "simulated" : "placeholder"} · {fmtWhen(r.sent_at)}
                </span>
              </div>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}
