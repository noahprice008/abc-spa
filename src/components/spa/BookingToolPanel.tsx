import { CalendarSync, FileUp, Link2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const WAYS = [
  {
    icon: CalendarSync,
    title: "Availability feed",
    copy: "Your booking tool reads each therapist's confirmed hours from a read-only feed, so it never offers a time nobody is working. Nothing about your tool changes.",
  },
  {
    icon: FileUp,
    title: "Import bookings",
    copy: "Bring existing appointments in from a calendar file or a spreadsheet, so the schedule shows who is already booked.",
  },
  {
    icon: Link2,
    title: "Direct link",
    copy: "For tools with an open interface we will try to connect both ways, at no extra cost, where the tool allows it.",
  },
];

/** Explains the options for a spa that already has a booking tool. */
export function BookingToolPanel() {
  return (
    <div className="space-y-4">
      <p className="max-w-2xl text-sm text-muted-foreground">
        Already have a booking tool? You can use our booking, or keep yours and use our scheduling
        beside it. We will try to connect your own tool at no extra cost, where the tool allows it,
        and tell you honestly what is possible before you order. Staff scheduling itself always
        stays here.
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
