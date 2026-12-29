// Run with: npx tsx --test tests/store.test.ts
// Logic tests for the booking rules. They run in Israel time on purpose: that is where the
// old UTC date bug showed up.
process.env.TZ = "Asia/Jerusalem";

import assert from "node:assert/strict";
import { beforeEach, describe, it } from "node:test";
import { addDaysISO, isSlotInPast, slotSortKey, todayISO, weekStartISO } from "../src/lib/dates";
import {
  availableTherapistsAt,
  bookingSortKey,
  checkTherapistFor,
  extendSampleData,
  pickTherapist,
  slotIsBooked,
  slotsForTreatment,
  store,
  validateUserFields,
  weeklyStats,
  HOUR_SLOTS,
  type Booking,
  type Treatment,
} from "../src/lib/spa-store";

const treatmentById = (id: string): Treatment => {
  const t = store.get().treatments.find((x) => x.id === id);
  assert.ok(t, `treatment ${id} exists`);
  return t;
};

/** First future date and hour where `therapistId` is open for `slots` consecutive hours and free. */
function findFreeSlot(therapistId: string, slots = 1) {
  const s = store.get();
  const today = todayISO();
  for (let d = 1; d < 12; d++) {
    const date = addDaysISO(today, d);
    for (const h of HOUR_SLOTS) {
      const hours = Array.from({ length: slots }, (_, i) => h + i);
      const open = hours.every((x) =>
        s.availability.some(
          (a) => a.therapist_id === therapistId && a.date === date && a.hour_slot === x,
        ),
      );
      if (open && hours.every((x) => !slotIsBooked(s, therapistId, date, x)))
        return { date, hour: h };
    }
  }
  throw new Error("no free slot found");
}

beforeEach(() => store.reset());

describe("dates in Israel time", () => {
  it("uses the local date, not the UTC date, just after midnight", () => {
    const justAfterMidnightInIsrael = new Date("2026-12-17T22:30:00Z"); // 00:30 on 18 Dec in Israel
    assert.equal(todayISO(justAfterMidnightInIsrael), "2026-12-18");
    assert.equal(justAfterMidnightInIsrael.toISOString().slice(0, 10), "2026-12-17"); // the old behaviour
  });

  it("finds the Monday of the week, including Sundays and local-midnight dates", () => {
    assert.equal(weekStartISO("2026-12-18"), "2026-12-14"); // Friday
    assert.equal(weekStartISO("2026-12-20"), "2026-12-14"); // Sunday belongs to the week before
    assert.equal(weekStartISO(new Date(2026, 11, 21)), "2026-12-21"); // Monday at local midnight
  });

  it("treats earlier hours today as past", () => {
    const now = new Date(2026, 11, 18, 13, 5);
    assert.equal(isSlotInPast("2026-12-18", 13, now), true);
    assert.equal(isSlotInPast("2026-12-18", 14, now), false);
  });

  it("sorts 9 AM before 10 AM", () => {
    assert.ok(slotSortKey("2026-12-18", 9) < slotSortKey("2026-12-18", 10));
    const a = { date: "2026-12-18", hour_slot: 9 } as Booking;
    const b = { date: "2026-12-18", hour_slot: 10 } as Booking;
    assert.ok(bookingSortKey(a) < bookingSortKey(b));
  });
});

describe("booking rules", () => {
  it("refuses a second booking for the same therapist and hour", () => {
    const { date, hour } = findFreeSlot("u_t1");
    const first = store.createBooking({
      customer_id: "u_cust",
      therapist_id: "u_t1",
      treatment_id: "t_deep",
      date,
      hour_slot: hour,
    });
    assert.equal(first.ok, true);
    const second = store.createBooking({
      customer_id: "u_c2",
      therapist_id: "u_t1",
      treatment_id: "t_aroma",
      date,
      hour_slot: hour,
    });
    assert.equal(second.ok, false);
  });

  it("refuses a booking at a time the therapist has not opened", () => {
    const s = store.get();
    const date = addDaysISO(todayISO(), 3);
    const closedHour = HOUR_SLOTS.find(
      (h) =>
        !s.availability.some(
          (a) => a.therapist_id === "u_t1" && a.date === date && a.hour_slot === h,
        ),
    );
    assert.ok(closedHour !== undefined);
    const r = store.createBooking({
      customer_id: "u_cust",
      therapist_id: "u_t1",
      treatment_id: "t_deep",
      date,
      hour_slot: closedHour,
    });
    assert.equal(r.ok, false);
  });

  it("refuses past hours today", () => {
    const today = todayISO();
    const s = store.get();
    const t = treatmentById("t_deep");
    const user = s.users.find((u) => u.id === "u_t1")!;
    const res = checkTherapistFor(s, user, today, 9, t, {
      now: new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate(), 13, 0),
    });
    assert.equal(res.ok, false);
  });

  it("blocks consecutive hours for a 90 minute treatment", () => {
    assert.equal(slotsForTreatment(treatmentById("t_sports")), 2);
    const { date, hour } = findFreeSlot("u_t5", 2);
    const r = store.createBooking({
      customer_id: "u_cust",
      therapist_id: "u_t5",
      treatment_id: "t_sports",
      date,
      hour_slot: hour,
    });
    assert.equal(r.ok, true);
    assert.equal(slotIsBooked(store.get(), "u_t5", date, hour), true);
    assert.equal(slotIsBooked(store.get(), "u_t5", date, hour + 1), true);
    const clash = store.createBooking({
      customer_id: "u_c2",
      therapist_id: "u_t5",
      treatment_id: "t_deep",
      date,
      hour_slot: hour + 1,
    });
    assert.equal(clash.ok, false);
  });

  it("does not let a 90 minute treatment start in the last hour", () => {
    const s = store.get();
    const last = HOUR_SLOTS[HOUR_SLOTS.length - 1];
    const date = addDaysISO(todayISO(), 2);
    const user = s.users.find((u) => u.id === "u_t5")!;
    assert.equal(checkTherapistFor(s, user, date, last, treatmentById("t_sports")).ok, false);
  });

  it("only offers therapists who do the treatment", () => {
    const s = store.get();
    const date = addDaysISO(todayISO(), 2);
    for (const h of HOUR_SLOTS) {
      for (const t of availableTherapistsAt(s, date, h, treatmentById("t_facial"))) {
        assert.equal(t.id, "u_t2", "only Leo does facials");
      }
    }
  });

  it("auto-assign picks a qualified therapist", () => {
    const s = store.get();
    const date = addDaysISO(todayISO(), 2);
    const t = treatmentById("t_pren");
    for (const h of HOUR_SLOTS) {
      const pick = pickTherapist(s, date, h, t);
      if (pick) assert.equal(pick.id, "u_t3");
    }
  });

  it("refuses to reassign to a therapist who is busy or does not do the treatment", () => {
    const { date, hour } = findFreeSlot("u_t1");
    const made = store.createBooking({
      customer_id: "u_cust",
      therapist_id: "u_t1",
      treatment_id: "t_deep",
      date,
      hour_slot: hour,
    });
    assert.ok(made.ok);
    const toLily = store.reassignBooking(made.booking.id, "u_t3"); // Lily does not do deep tissue
    assert.equal(toLily.ok, false);
  });

  it("will not close an hour that has a booking", () => {
    const { date, hour } = findFreeSlot("u_t1");
    const made = store.createBooking({
      customer_id: "u_cust",
      therapist_id: "u_t1",
      treatment_id: "t_deep",
      date,
      hour_slot: hour,
    });
    assert.ok(made.ok);
    assert.equal(store.toggleAvailability("u_t1", date, hour).ok, false);
    const bulk = store.bulkSetAvailability("u_t1", [{ date, hour_slot: hour }], false);
    assert.equal(bulk.skippedBooked, 1);
    assert.equal(slotIsBooked(store.get(), "u_t1", date, hour), true);
    assert.ok(
      store
        .get()
        .availability.some(
          (a) => a.therapist_id === "u_t1" && a.date === date && a.hour_slot === hour,
        ),
    );
  });

  it("sample bookings never overlap and sit inside offered hours", () => {
    const s = store.get();
    assert.ok(s.bookings.length > 8);
    for (const b of s.bookings) {
      const user = s.users.find((u) => u.id === b.therapist_id)!;
      const t = s.treatments.find((x) => x.id === b.treatment_id)!;
      const res = checkTherapistFor(s, user, b.date, b.hour_slot, t, {
        allowPast: true,
        requireQualification: true,
        ignoreBookingId: b.id,
      });
      assert.equal(res.ok, true, `${b.id}: ${res.ok ? "" : res.reason}`);
    }
  });
});

describe("sample data ahead", () => {
  it("always has bookings and open hours for more than three months", () => {
    store.reset();
    const s = store.get();
    const today = todayISO();
    for (let week = 0; week < 18; week++) {
      const from = addDaysISO(today, week * 7);
      const to = addDaysISO(from, 6);
      const during = (x: { date: string }) => x.date >= from && x.date <= to;
      assert.ok(s.bookings.filter(during).length >= 8, `week ${week}`);
      assert.ok(s.availability.some(during), `week ${week}`);
    }
  });

  it("adds newer weeks for a returning guest and keeps what they did", () => {
    store.reset();
    const fresh = store.get();
    const cut = addDaysISO(todayISO(), 30);
    const old = {
      ...fresh,
      availability: fresh.availability.filter((a) => a.date <= cut),
      bookings: fresh.bookings.filter((b) => b.date <= cut).slice(1),
    };
    const s = extendSampleData(old, fresh);
    assert.equal(s.availability.length, fresh.availability.length);
    assert.equal(s.bookings.length, fresh.bookings.length - 1);
    assert.equal(new Set(s.bookings.map((b) => b.id)).size, s.bookings.length);
    assert.equal(extendSampleData(s, fresh), s);
  });
});

describe("people and figures", () => {
  it("rejects bad and duplicate emails", () => {
    const s = store.get();
    assert.ok(validateUserFields(s, { email: "not-an-email" }));
    assert.ok(validateUserFields(s, { email: "SARAH@example.com" }));
    assert.equal(
      validateUserFields(s, { email: "new.person@example.com", full_name: "New Person" }),
      null,
    );
    assert.equal(validateUserFields(s, { email: "sarah@example.com" }, "u_cust"), null);
  });

  it("fill rate is between 0 and 100 and uses booked over offered hours", () => {
    const stats = weeklyStats(store.get());
    assert.ok(stats.offeredHours > 0);
    assert.ok(stats.fillRate >= 0 && stats.fillRate <= 100);
    assert.equal(
      stats.fillRate,
      Math.min(100, Math.round((stats.bookedHours / stats.offeredHours) * 100)),
    );
  });
});
