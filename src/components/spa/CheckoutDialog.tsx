import { isIsraeliVisitor } from "@/lib/market-host";
import { useEffect, useState } from "react";
import { money } from "@/lib/money";
import { CreditCard, Loader2, Lock, ShieldCheck } from "lucide-react";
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
import { ApplePayMark, GooglePayMark } from "@/components/spa/WalletMarks";
import type { BookingPayment } from "@/lib/spa-store";
import { cn } from "@/lib/utils";

type Method = "card" | "paypal";

const digits = (s: string) => s.replace(/\D/g, "");
const groups = (s: string) =>
  digits(s)
    .slice(0, 16)
    .replace(/(.{4})/g, "$1 ")
    .trim();

/** Standard card-number check, so a mistyped number is caught like on a real checkout. */
function luhn(num: string): boolean {
  const d = digits(num);
  if (d.length < 13) return false;
  let sum = 0;
  for (let i = 0; i < d.length; i++) {
    let n = Number(d[d.length - 1 - i]);
    if (i % 2 === 1) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
  }
  return sum % 10 === 0;
}

function expiryOk(v: string): boolean {
  const m = /^(\d{2})\s*\/?\s*(\d{2})$/.exec(v.trim());
  if (!m) return false;
  const month = Number(m[1]);
  const year = 2000 + Number(m[2]);
  if (month < 1 || month > 12) return false;
  const now = new Date();
  return year > now.getFullYear() || (year === now.getFullYear() && month >= now.getMonth() + 1);
}

/**
 * A working demo checkout with PayPal and card. Nothing is charged: it shows guests, and the
 * spa owner, exactly how paying works. In a client's own build this is wired to their own PayPal
 * account or card provider, and only the place the payment is sent changes.
 */
export function CheckoutDialog({
  open,
  onOpenChange,
  amount,
  title,
  onPaid,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  amount: number;
  title: string;
  onPaid: (payment: BookingPayment) => void;
}) {
  const [method, setMethod] = useState<Method>("card");
  const [paypalStep, setPaypalStep] = useState<"start" | "approve">("start");
  const [wallet, setWallet] = useState<null | "applepay" | "googlepay">(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [card, setCard] = useState({
    name: isIsraeliVisitor() ? "שרה כהן" : "Sarah Johnson",
    number: "4242 4242 4242 4242",
    expiry: "12 / 30",
    cvc: "123",
  });

  useEffect(() => {
    if (open) {
      setBusy(false);
      setError("");
      setPaypalStep("start");
      setWallet(null);
    }
  }, [open]);

  const finish = (p: Omit<BookingPayment, "status" | "amount" | "ref">) => {
    setBusy(true);
    setTimeout(() => {
      onPaid({
        ...p,
        status: "paid",
        amount,
        ref: `DEMO-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
      });
      setBusy(false);
    }, 1100);
  };

  const payCard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!card.name.trim()) return setError("Please enter the name on the card.");
    if (!luhn(card.number))
      return setError("That card number does not look right. Please check it.");
    if (!expiryOk(card.expiry)) return setError("That expiry date has passed or is not valid.");
    if (!/^\d{3,4}$/.test(card.cvc))
      return setError("Please enter the 3 digits on the back of the card.");
    setError("");
    finish({ method: "card", last4: digits(card.number).slice(-4) });
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !busy && onOpenChange(o)}>
      <DialogContent className="max-w-md gap-0 overflow-hidden p-0">
        <DialogHeader className="border-b border-border bg-secondary/40 p-6 text-left">
          <DialogTitle className="font-serif text-2xl">Pay {money(amount)}</DialogTitle>
          <DialogDescription>{title}</DialogDescription>
        </DialogHeader>
        <div className="space-y-5 p-6">
          <p className="flex items-start gap-2 rounded-lg bg-[color:var(--teal-soft)] px-3 py-2 text-xs leading-relaxed text-primary">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            Demo checkout. No money moves. In your own build this connects to your own PayPal or
            card provider.
          </p>

          {!wallet && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setWallet("applepay")}
                  aria-label="Pay with Apple Pay"
                  className="flex h-12 items-center justify-center rounded-lg bg-black text-lg text-white transition hover:bg-neutral-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  <ApplePayMark />
                </button>
                <button
                  type="button"
                  onClick={() => setWallet("googlepay")}
                  aria-label="Pay with Google Pay"
                  className="flex h-12 items-center justify-center rounded-lg bg-black text-lg text-white transition hover:bg-neutral-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  <GooglePayMark />
                </button>
              </div>
              <div className="flex items-center gap-3 text-xs text-muted-foreground">
                <span className="h-px flex-1 bg-border" />
                or pay another way
                <span className="h-px flex-1 bg-border" />
              </div>
            </div>
          )}

          {wallet && (
            <div className="space-y-4 rounded-2xl border border-border bg-card p-5 shadow-sm">
              <div className="flex items-center justify-between">
                {wallet === "applepay" ? (
                  <ApplePayMark className="text-xl" />
                ) : (
                  <GooglePayMark className="text-xl" />
                )}
                <span className="text-sm font-semibold">{money(`${amount}.00`)}</span>
              </div>
              <div className="rounded-lg bg-muted px-3 py-2.5 text-sm">
                <div className="text-muted-foreground">Pay with</div>
                <div className="font-medium">Visa •••• 4242</div>
              </div>
              <div className="text-sm text-muted-foreground">Aurelle Spa · {title}</div>
              <button
                type="button"
                disabled={busy}
                onClick={() => finish({ method: wallet })}
                className="flex h-12 w-full items-center justify-center rounded-full bg-black text-base font-semibold text-white transition hover:bg-neutral-800 disabled:opacity-70"
              >
                {busy ? (
                  <Loader2 className="h-5 w-5 animate-spin" aria-label="Processing" />
                ) : wallet === "applepay" ? (
                  "Confirm with Face ID"
                ) : (
                  "Continue"
                )}
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => setWallet(null)}
                className="w-full text-center text-sm text-muted-foreground underline underline-offset-4"
              >
                Cancel and choose another way
              </button>
            </div>
          )}

          {!wallet && (
            <>
              <div role="tablist" className="grid grid-cols-2 gap-2 rounded-xl bg-muted p-1">
                {(["card", "paypal"] as const).map((m) => (
                  <button
                    key={m}
                    role="tab"
                    type="button"
                    aria-selected={method === m}
                    disabled={busy}
                    onClick={() => {
                      setMethod(m);
                      setError("");
                      setPaypalStep("start");
                    }}
                    className={cn(
                      "rounded-lg px-3 py-2 text-sm font-medium transition",
                      method === m ? "bg-card shadow-sm" : "text-muted-foreground",
                    )}
                  >
                    {m === "card" ? "Credit card" : "PayPal"}
                  </button>
                ))}
              </div>

              {method === "card" && (
                <form onSubmit={payCard} className="space-y-3" noValidate>
                  <div>
                    <Label htmlFor="co-name">Name on card</Label>
                    <Input
                      id="co-name"
                      value={card.name}
                      onChange={(e) => setCard({ ...card, name: e.target.value })}
                      autoComplete="cc-name"
                      className="mt-1.5"
                    />
                  </div>
                  <div>
                    <Label htmlFor="co-number">Card number</Label>
                    <div className="relative mt-1.5">
                      <Input
                        id="co-number"
                        inputMode="numeric"
                        value={card.number}
                        onChange={(e) => setCard({ ...card, number: groups(e.target.value) })}
                        autoComplete="cc-number"
                        className="pr-10"
                      />
                      <CreditCard
                        className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                        aria-hidden="true"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label htmlFor="co-exp">Expiry (MM / YY)</Label>
                      <Input
                        id="co-exp"
                        inputMode="numeric"
                        value={card.expiry}
                        onChange={(e) => setCard({ ...card, expiry: e.target.value.slice(0, 7) })}
                        autoComplete="cc-exp"
                        className="mt-1.5"
                      />
                    </div>
                    <div>
                      <Label htmlFor="co-cvc">Security code</Label>
                      <Input
                        id="co-cvc"
                        inputMode="numeric"
                        value={card.cvc}
                        onChange={(e) =>
                          setCard({ ...card, cvc: digits(e.target.value).slice(0, 4) })
                        }
                        autoComplete="cc-csc"
                        className="mt-1.5"
                      />
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Test card filled in for you: 4242 4242 4242 4242.
                  </p>
                  {error && (
                    <p role="alert" className="text-sm font-medium text-destructive">
                      {error}
                    </p>
                  )}
                  <Button
                    type="submit"
                    disabled={busy}
                    size="lg"
                    className="h-12 w-full rounded-full"
                  >
                    {busy ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />{" "}
                        Processing
                      </>
                    ) : (
                      <>
                        <Lock className="mr-2 h-4 w-4" aria-hidden="true" /> Pay {money(amount)}
                      </>
                    )}
                  </Button>
                </form>
              )}

              {method === "paypal" && paypalStep === "start" && (
                <div className="space-y-3">
                  <p className="text-sm text-muted-foreground">
                    You will approve the payment in PayPal, then come straight back here.
                  </p>
                  <button
                    type="button"
                    onClick={() => setPaypalStep("approve")}
                    className="h-12 w-full rounded-full bg-[#ffc439] text-base font-bold text-[#003087] transition hover:brightness-95"
                  >
                    Pay with <span className="italic">PayPal</span>
                  </button>
                </div>
              )}

              {method === "paypal" && paypalStep === "approve" && (
                <div className="space-y-4 rounded-xl border border-border p-4">
                  <div className="text-center text-lg font-bold italic text-[#003087]">PayPal</div>
                  <div className="rounded-lg bg-muted px-3 py-2 text-sm">
                    <div className="text-muted-foreground">Paying as</div>
                    <div className="font-medium">sarah.johnson@example.com</div>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span>Aurelle Spa</span>
                    <span className="font-semibold">{money(`${amount}.00`)}</span>
                  </div>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => finish({ method: "paypal" })}
                    className="flex h-12 w-full items-center justify-center rounded-full bg-[#0070ba] text-base font-semibold text-white transition hover:brightness-110 disabled:opacity-70"
                  >
                    {busy ? (
                      <Loader2 className="h-5 w-5 animate-spin" aria-label="Processing" />
                    ) : (
                      "Approve payment"
                    )}
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => setPaypalStep("start")}
                    className="w-full text-center text-sm text-muted-foreground underline underline-offset-4"
                  >
                    Cancel and return
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
