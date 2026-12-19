import { Badge } from "@/components/ui/badge";
import type { BookingPayment } from "@/lib/spa-store";

/** Small payment label for a booking: paid online, or to be paid at the spa. */
export function PayBadge({ payment }: { payment: BookingPayment }) {
  if (payment.status === "paid") {
    const names = { paypal: "PayPal", applepay: "Apple Pay", googlepay: "Google Pay" } as const;
    const how =
      payment.method in names
        ? names[payment.method as keyof typeof names]
        : `card ${payment.last4 ?? ""}`.trim();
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
