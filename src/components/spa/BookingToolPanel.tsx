import { CalendarSync, FileUp, Link2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const WAYS = [
  {
    icon: CalendarSync,
    title: "Availability feed",
    copy: "Your booking tool reads each therapist's confirmed hours from a read-only feed. Nothing about your tool changes.",
  },
  {
    icon: FileUp,
    title: "Import bookings",
    copy: "Bring existing appointments in from a calendar file or a spreadsheet, so the schedule shows who is already booked.",
  },
  {
    icon: Link2,
    title: "Direct link",
    copy: "For tools with an open interface we can connect both ways. Scoped and quoted separately.",
  },
];

/** Shown in the Rise preview, where bookings stay in the client's own tool. */
export function BookingToolPanel() {
  return (
    <div className="space-y-4">
      <p className="max-w-2xl text-sm text-muted-foreground">
        Rise covers staff scheduling only. Your phone and online bookings stay in the tool you use
        today, and it reads the hours your therapists confirm here, so it never offers a time nobody
        is working. Staff scheduling itself is never connected to another tool.
      </p>
      <div className="grid gap-4 md:grid-cols-3">
        {WAYS.map(({ icon: Icon, title, copy }) => (
          <Card key={title} className="shadow-none">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 font-serif text-xl">
                <Icon className="h-5 w-5 text-[color:var(--gold)]" aria-hidden="true" /> {title}
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">{copy}</CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
