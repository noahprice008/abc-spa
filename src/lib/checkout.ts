import type { PackageId } from "@/lib/config";

/**
 * PayPal checkout. The price is worked out by the n8n workflow "ELEVEX Checkout: PayPal (shared)"
 * (id a6spLAPLA7bCEFly) and only n8n decides that something is paid. Its SPA prices must equal
 * pricing/pricing.mjs.
 *
 * PAYPAL_LIVE is the go-live switch. While it is false, choosing a package records the choice as
 * before, and only a link with our &test= code opens the payment page, in PayPal's test mode.
 * Set the same switch in scripts/make-price-emails.mjs and run it again at go-live.
 */
export const PAYPAL_LIVE = false;

const API = "https://n8n.elevex.digital/webhook/";
const PAYPAL = ["www.paypal.com", "www.sandbox.paypal.com"];
const OURS = ["spa.elevex.digital", "spa.il.elevex.digital"];

export type StartState = "go" | "paid" | "pending" | "closed" | "invalid" | "error";
export type PaidState =
  | "paid"
  | "pending"
  | "declined"
  | "open"
  | "refunded"
  | "failed"
  | "unknown"
  | "error";

async function post(path: string, body: unknown): Promise<Record<string, unknown> | null> {
  try {
    const res = await fetch(API + path, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    return res.ok ? ((await res.json()) as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

const onHost = (value: unknown, hosts: string[]): string => {
  try {
    const url = new URL(String(value));
    return url.protocol === "https:" && hosts.includes(url.hostname) ? url.href : "";
  } catch {
    return "";
  }
};

export async function startCheckout(id: string, plan: PackageId, test: string) {
  const d = await post("checkout-create", { site: "spa", id, plan, test });
  const states: StartState[] = ["go", "paid", "pending", "closed", "invalid"];
  const state = states.find((s) => s === d?.["state"]) ?? "error";
  const url = state === "go" ? onHost(d?.["url"], PAYPAL) : onHost(d?.["next"], OURS);
  return { state: (state === "go" && !url ? "error" : state) as StartState, url };
}

export async function finishCheckout(token: string) {
  const d = await post("checkout-capture", { token });
  const states: PaidState[] = [
    "paid",
    "pending",
    "declined",
    "open",
    "refunded",
    "failed",
    "unknown",
  ];
  return {
    state: states.find((s) => s === d?.["state"]) ?? ("error" as PaidState),
    orderNo: typeof d?.["order_no"] === "string" ? d["order_no"] : "",
    amount: Number(d?.["amount"]) || 0,
    currency: typeof d?.["currency"] === "string" ? d["currency"] : "",
    next: onHost(d?.["next"], OURS),
    again: onHost(d?.["again"], OURS),
  };
}
