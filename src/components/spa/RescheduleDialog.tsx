import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { todayISO } from "@/lib/dates";
import {
  availableTherapistsAt,
  formatRange,
  HOUR_SLOTS,
  slotsForTreatment,
  store,
  useSpaStore,
  type Booking,
} from "@/lib/spa-store";

/** Pick a new date and time for a booking. Only times someone can really take are offered. */
export function RescheduleDialog({
  booking,
  open,
  onOpenChange,
}: {
  booking: Booking;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const state = useSpaStore((s) => s);
  const treatment = state.treatments.find((t) => t.id === booking.treatment_id);
  const [date, setDate] = useState(booking.date < todayISO() ? todayISO() : booking.date);
  const slots = slotsForTreatment(treatment);
  const times = HOUR_SLOTS.filter(
    (h) =>
      !(date === booking.date && h === booking.hour_slot) &&
      availableTherapistsAt(state, date, h, treatment, booking.id).length > 0,
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="font-serif text-2xl">Change time</DialogTitle>
          <DialogDescription>
            {treatment?.title}. Currently {booking.date},{" "}
            {formatRange(booking.hour_slot, slots, treatment?.duration_minutes)}.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label>New date</Label>
            <Input
              type="date"
              min={todayISO()}
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>
          <div>
            <Label>Available times</Label>
            {times.length === 0 ? (
              <p className="mt-2 text-sm text-muted-foreground">
                No times are open on this date. Try another day.
              </p>
            ) : (
              <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                {times.map((h) => (
                  <Button
                    key={h}
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      const res = store.rescheduleBooking(booking.id, date, h);
                      if (!res.ok) return toast.error(res.reason);
                      toast.success("Booking moved");
                      onOpenChange(false);
                    }}
                  >
                    {formatRange(h, slots, treatment?.duration_minutes)}
                  </Button>
                ))}
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
