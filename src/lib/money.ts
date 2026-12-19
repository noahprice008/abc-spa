let currency: "USD" | "ILS" = "USD";

/** The demo spa shows prices in shekels on the Israeli site and in dollars everywhere else. */
export function setDemoCurrency(c: "USD" | "ILS") {
  currency = c;
}

export const demoCurrency = () => currency;

/** "$145" or "145 ₪". */
export function money(amount: number | string): string {
  return currency === "ILS" ? `${amount}\u00a0₪` : `$${amount}`;
}
