import { Badge } from "@/components/ui/badge";
import type { BookingPayment } from "@/lib/spa-store";

/** Small payment label for a booking: paid online, or to be paid at the spa. */
export function PayBadge({ payment }: { payment: BookingPayment }) {
  if (payment.status === "paid") {
    const how = payment.method === "paypal" ? "PayPal" : `card ${payment.last4 ?? ""}`.trim();
    return (
      <Badge
        variant="outline"
        className="border-[color:var(--gold)]/50 text-[color:var(--gold)]"
        title={`Paid by ${how}. Reference ${payment.ref ?? ""}`}
      >
        Paid
      </Badge>
    );
  }
  return <Badge variant="outline">Pay at spa</Badge>;
}
