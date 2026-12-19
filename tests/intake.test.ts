import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import {
  COUNTRIES,
  currencyForCountry,
  emptyIntake,
  intakeSchema,
  suggestPackage,
} from "../src/lib/intake";
import { PACKAGES } from "../src/lib/config";
import { packageWith } from "../src/lib/package-preview";

const valid = () => ({
  ...emptyIntake(),
  contactName: "Dana",
  email: "dana@example.com",
  consent: true,
});

test("intake accepts name, email and consent alone", () => {
  assert.equal(intakeSchema.safeParse(valid()).success, true);
});

test("intake needs consent, a valid email and a name", () => {
  assert.equal(intakeSchema.safeParse({ ...valid(), consent: false }).success, false);
  assert.equal(intakeSchema.safeParse({ ...valid(), email: "nope" }).success, false);
  assert.equal(intakeSchema.safeParse({ ...valid(), contactName: " " }).success, false);
});

test("country picks the price-list currency", () => {
  assert.equal(currencyForCountry("GB"), "GBP");
  assert.equal(currencyForCountry("CA"), "CAD");
  assert.equal(currencyForCountry("IL"), "ILS");
  assert.equal(currencyForCountry("DE"), "EUR");
  assert.equal(currencyForCountry("??"), "USD");
  assert.ok(COUNTRIES.every((c) => ["USD", "GBP", "CAD", "ILS", "EUR"].includes(c.currency)));
});

test("packages grow: each includes everything in the one below", () => {
  const order = ["rise", "climb", "summit"] as const;
  for (let i = 1; i < order.length; i++) {
    for (const [k, on] of Object.entries(PACKAGES[order[i - 1]].features)) {
      if (on)
        assert.equal(
          PACKAGES[order[i]].features[k as keyof typeof PACKAGES.rise.features],
          true,
          k,
        );
    }
  }
  assert.equal(packageWith("bookings"), "rise");
  assert.equal(packageWith("publicSite"), "climb");
  assert.equal(packageWith("payments"), "climb");
  assert.equal(packageWith("concierge"), "summit");
  assert.equal(packageWith("staffScheduling"), "rise");
});

test("price email templates keep their placeholders and every package button", () => {
  for (const cur of ["USD", "GBP", "CAD", "ILS", "EUR"]) {
    const html = readFileSync(
      new URL(`../public/email/t/options-${cur}.html`, import.meta.url),
      "utf8",
    );
    for (const token of [
      "ZZNAMEZZ",
      "ZZIDZZ",
      "ZZSUMMARYZZ",
      "ZZSUGGESTZZ",
      "p=rise",
      "p=climb",
      "p=summit",
    ]) {
      assert.ok(html.includes(token), `${cur} missing ${token}`);
    }
  }
});

test("the suggested package follows what the spa wants", () => {
  assert.equal(suggestPackage(["staffScheduling"]), "rise");
  assert.equal(suggestPackage(["staffScheduling", "bookingToolConnection"]), "rise");
  assert.equal(suggestPackage(["staffScheduling", "bookings"]), "rise");
  assert.equal(suggestPackage(["staffScheduling", "bookings", "publicSite"]), "climb");
  assert.equal(suggestPackage(["bookings", "extraLanguages"]), "climb");
  assert.equal(suggestPackage(["bookings", "advancedOperations"]), "summit");
  assert.equal(suggestPackage(["concierge"]), "summit");
});
