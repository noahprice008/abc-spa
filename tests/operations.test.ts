// Tests for bookings and operations: rescheduling, rooms, waitlist, walk-in customers, settings.
process.env.TZ = "Asia/Jerusalem";

import assert from "node:assert/strict";
import { beforeEach, describe, it } from "node:test";
import { addDaysISO, todayISO } from "../src/lib/dates";
import {
  availableTherapistsAt,
  bookingSlots,
  HOUR_SLOTS,
  store,
  therapistDoes,
  type Booking,
} from "../src/lib/spa-store";

beforeEach(() => store.reset());

const live = () => store.get().bookings.filter((b) => b.status === "confirmed");
const future = () => live().filter((b) => b.date > todayISO());

/** Find a day/hour where some therapist can take `treatmentId`, other than the booking's own slot. */
function freeSlotFor(b: Booking) {
  const s = store.get();
  const t = s.treatments.find((x) => x.id === b.treatment_id);
  for (let d = 1; d < 12; d++) {
    const date = addDaysISO(todayISO(), d);
    for (const h of HOUR_SLOTS) {
      if (date === b.date && h === b.hour_slot) continue;
      if (availableTherapistsAt(s, date, h, t, b.id).length > 0) return { date, h };
    }
  }
  throw new Error("no free slot in seed data");
}

describe("rooms", () => {
  it("seed bookings never use more rooms than exist, and no room is double booked", () => {
    const s = store.get();
    const bookings = s.bookings.filter((b) => b.status !== "cancelled");
    for (const a of bookings) {
      for (const b of bookings) {
        if (a.id >= b.id || a.date !== b.date || !a.room_id || a.room_id !== b.room_id) continue;
        const overlap =
          a.hour_slot < b.hour_slot + bookingSlots(s, b) &&
          b.hour_slot < a.hour_slot + bookingSlots(s, a);
        assert.equal(overlap, false, `room ${a.room_id} double booked`);
      }
    }
  });

  it("refuses a booking when every room is in use", () => {
    const s0 = store.get();
    const customer = s0.users.find((u) => u.role === "customer")!;
    const treatment = s0.treatments.find((t) => t.active && t.duration_minutes <= 60)!;
    // A far-off day with all therapists open at one hour, then fill rooms one booking at a time.
    const date = addDaysISO(todayISO(), 40);
    const hour = HOUR_SLOTS[2];
    const therapists = s0.users.filter((u) => u.role === "therapist" && u.approved);
    for (const t of therapists) store.bulkSetAvailability(t.id, [{ date, hour_slot: hour }], true);
    const rooms = s0.rooms.length;
    assert.ok(therapists.length > rooms, "demo has more therapists than rooms");
    let booked = 0;
    for (const t of therapists) {
      const res = store.createBooking({
        customer_id: customer.id,
        therapist_id: t.id,
        treatment_id: treatment.id,
        date,
        hour_slot: hour,
      });
      if (res.ok) booked++;
      else assert.match(res.reason, /room|qualif|offer/i);
    }
    assert.ok(booked <= rooms);
  });

  it("will not remove a room that upcoming bookings need", () => {
    const s0 = store.get();
    const customer = s0.users.find((u) => u.role === "customer")!;
    const date = addDaysISO(todayISO(), 160);
    const hour = HOUR_SLOTS[3];
    let booked = 0;
    for (const t of s0.users.filter((u) => u.role === "therapist" && u.approved)) {
      const treatment = s0.treatments.find(
        (x) => x.active && x.duration_minutes <= 60 && therapistDoes(t, x),
      );
      if (!treatment || booked >= s0.rooms.length) continue;
      store.bulkSetAvailability(t.id, [{ date, hour_slot: hour }], true);
      const res = store.createBooking({
        customer_id: customer.id,
        therapist_id: t.id,
        treatment_id: treatment.id,
        date,
        hour_slot: hour,
      });
      if (res.ok) booked++;
    }
    assert.equal(booked, s0.rooms.length, "all rooms in use at that hour");
    const res = store.removeRoom(s0.rooms[0].id);
    assert.equal(res.ok, false);
    assert.equal(store.get().rooms.length, s0.rooms.length);
  });

  it("adds a room and rejects duplicates and empty names", () => {
    assert.ok(store.addRoom("Garden room").ok);
    assert.equal(store.addRoom("garden room").ok, false);
    assert.equal(store.addRoom("  ").ok, false);
  });
});

describe("reschedule", () => {
  it("moves a future booking to a free time and keeps it confirmed", () => {
    const b = future()[0];
    const { date, h } = freeSlotFor(b);
    const res = store.rescheduleBooking(b.id, date, h);
    assert.ok(res.ok);
    const after = store.get().bookings.find((x) => x.id === b.id)!;
    assert.equal(after.date, date);
    assert.equal(after.hour_slot, h);
    assert.equal(after.status, "confirmed");
  });

  it("refuses a time when nobody is free, and leaves the booking where it was", () => {
    const b = future()[0];
    const res = store.rescheduleBooking(b.id, addDaysISO(todayISO(), 190), HOUR_SLOTS[0]);
    assert.equal(res.ok, false);
    const after = store.get().bookings.find((x) => x.id === b.id)!;
    assert.equal(after.date, b.date);
  });

  it("refuses a time in the past and a booking that has already taken place", () => {
    const b = future()[0];
    assert.equal(
      store.rescheduleBooking(b.id, addDaysISO(todayISO(), -1), HOUR_SLOTS[0]).ok,
      false,
    );
    const past = store.get().bookings.find((x) => x.date < todayISO())!;
    assert.equal(
      store.rescheduleBooking(past.id, addDaysISO(todayISO(), 2), HOUR_SLOTS[0]).ok,
      false,
    );
  });

  it("can move into the same booking's own slot range without clashing with itself", () => {
    const b = future().find((x) => bookingSlots(store.get(), x) > 1) ?? future()[0];
    const res = store.rescheduleBooking(b.id, b.date, b.hour_slot, b.therapist_id);
    assert.ok(res.ok);
  });
});

describe("waitlist", () => {
  it("lets a customer join once per treatment and day", () => {
    const s = store.get();
    const c = s.users.find((u) => u.role === "customer")!;
    const t = s.treatments[0];
    const date = addDaysISO(todayISO(), 3);
    assert.ok(store.joinWaitlist(c.id, t.id, date).ok);
    assert.equal(store.joinWaitlist(c.id, t.id, date).ok, false);
    assert.equal(store.joinWaitlist(c.id, t.id, addDaysISO(todayISO(), -1)).ok, false);
  });

  it("is marked opened when a cancellation frees a time that day", () => {
    const s = store.get();
    const c = s.users.find((u) => u.role === "customer")!;
    // Pick a day far away so nobody has hours, join, then open a therapist hour: no cancellation yet.
    const date = addDaysISO(todayISO(), 160);
    const t = s.treatments.find((x) => x.active && x.duration_minutes <= 60)!;
    store.joinWaitlist(c.id, t.id, date);
    assert.equal(store.get().waitlist[0].status, "waiting");
    const therapist = s.users.find((u) => u.role === "therapist" && u.approved)!;
    store.bulkSetAvailability(therapist.id, [{ date, hour_slot: HOUR_SLOTS[1] }], true);
    const b = store.get().bookings.find((x) => x.status === "confirmed" && x.date > todayISO())!;
    store.cancelBooking(b.id); // a cancellation re-checks every waitlist entry
    const entry = store.get().waitlist.find((w) => w.date === date)!;
    assert.equal(entry.status, "opened");
  });
});

describe("walk-in customers", () => {
  it("can be created with a phone number and no email", () => {
    const res = store.addWalkInCustomer({ full_name: "Dana Levi", phone: "050-0000000" });
    assert.ok(res.ok);
  });

  it("need a name and some way to reach them", () => {
    assert.equal(store.addWalkInCustomer({ full_name: "", phone: "1" }).ok, false);
    assert.equal(store.addWalkInCustomer({ full_name: "A", phone: "" }).ok, false);
  });

  it("reject a bad or duplicate email when one is given", () => {
    assert.equal(store.addWalkInCustomer({ full_name: "A", phone: "1", email: "nope" }).ok, false);
    const existing = store.get().users.find((u) => u.role === "customer")!;
    assert.equal(
      store.addWalkInCustomer({ full_name: "A", phone: "1", email: existing.email }).ok,
      false,
    );
  });
});

describe("settings and inbox", () => {
  it("accepts a valid payout and rejects an impossible one", () => {
    assert.ok(store.updateSettings({ payPerMinute: 1.5 }).ok);
    assert.equal(store.get().settings.payPerMinute, 1.5);
    assert.equal(store.updateSettings({ payPerMinute: 140 }).ok, false);
    assert.equal(store.get().settings.payPerMinute, 1.5);
  });

  it("stores contact messages, newest first, and marks them read", () => {
    store.addInboxMessage({ name: "A", email: "a@example.com", message: "one" });
    store.addInboxMessage({ name: "B", email: "b@example.com", message: "two" });
    const [first] = store.get().inbox;
    assert.equal(first.message, "two");
    store.markInboxRead(first.id);
    assert.equal(store.get().inbox[0].read, true);
  });
});

describe("live concierge", () => {
  it("summarises real open times, none of them in the past", async () => {
    const { liveSummary } = await import("../src/lib/spa-store");
    const sum = liveSummary(store.get());
    assert.ok(sum.treatments.length > 0);
    assert.ok(sum.treatments.some((t) => t.nextTimes.length > 0));
    for (const t of sum.treatments)
      for (const x of t.nextTimes) assert.ok(x.slice(0, 10) >= todayISO());
  });

  it("answers an availability question from the live times and not from a script", async () => {
    const { liveSummary } = await import("../src/lib/spa-store");
    const { demoConciergeReply } = await import("../src/lib/demo-concierge");
    const live = liveSummary(store.get());
    const t = live.treatments.find((x) => x.nextTimes.length > 0)!;
    const reply = demoConciergeReply(`When is the next ${t.title} available?`, live);
    assert.ok(reply.includes(t.nextTimes[0]), reply);
  });

  it("says plainly when nothing is open", async () => {
    const { demoConciergeReply } = await import("../src/lib/demo-concierge");
    const live = {
      hours: "9:00 AM to 6:00 PM",
      treatments: [
        { title: "Facial", description: "x", duration_minutes: 60, price: 100, nextTimes: [] },
      ],
    };
    assert.match(
      demoConciergeReply("is the facial available tomorrow?", live),
      /nothing open|waitlist/i,
    );
  });

  it("never claims every treatment is 60 minutes", async () => {
    const { demoConciergeReply } = await import("../src/lib/demo-concierge");
    assert.doesNotMatch(demoConciergeReply("what treatments and prices do you have?"), /all 60/i);
  });
});
