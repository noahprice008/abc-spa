import assert from "node:assert/strict";
import { test } from "node:test";
import { demoConciergeReply } from "../src/lib/demo-concierge";

const live = {
  hours: "9:00 AM to 7:00 PM",
  treatments: [
    {
      title: "Deep Tissue Massage",
      description: "Targeted pressure.",
      duration_minutes: 60,
      price: 145,
      nextTimes: ["Mon 22 Dec, 10:00", "Mon 22 Dec, 11:00"],
    },
    {
      title: "Signature Facial",
      description: "Custom botanicals.",
      duration_minutes: 60,
      price: 165,
      nextTimes: [],
    },
  ],
};
const ask = (q: string) => demoConciergeReply(q, live);

test("changing a booking is not mistaken for a new booking", () => {
  assert.match(ask("Can I cancel my booking?"), /move any upcoming booking|cancel it/);
  assert.match(ask("I need to reschedule"), /cancel it/);
});

test("a shared word like massage does not pick one treatment", () => {
  assert.doesNotMatch(ask("Do you do couples massage?"), /Deep Tissue/);
  assert.match(ask("Do you do couples massage?"), /two appointments/);
  assert.match(ask("What massages do you have?"), /Our treatments/);
});

test("a named treatment gets its price and next times", () => {
  assert.match(ask("How much is the deep tissue massage?"), /\$145/);
  assert.match(ask("Any time free for deep tissue tomorrow?"), /Mon 22 Dec, 10:00/);
  assert.match(ask("Is a facial available this week?"), /nothing open for Signature Facial/);
});

test("hours, payment, location and walk-ins have answers", () => {
  assert.match(ask("What are your opening hours?"), /9:00 AM to 7:00 PM/);
  assert.match(ask("Can I pay by card?"), /pay at the spa/);
  assert.match(ask("Where are you located?"), /fictional demo/);
  assert.match(ask("Do you take walk-ins?"), /Walk-ins are welcome/);
});

test("greeting, thanks and unknown questions never leave the visitor stuck", () => {
  assert.match(ask("hi"), /welcome/i);
  assert.match(ask("thanks"), /welcome/i);
  assert.match(ask("zxqv"), /Tap one of the buttons/);
});

test("other languages get an honest answer, not a wrong one", () => {
  assert.match(ask("מה שעות הפתיחה"), /only chat in English/);
});

test("the quick-reply buttons all get a real answer", () => {
  assert.match(ask("Opening hours"), /9:00 AM/);
  assert.match(ask("Treatments and prices"), /Our treatments/);
  assert.match(ask("Next free time"), /soonest open times/);
  assert.match(ask("Change or cancel"), /cancel it/);
});
