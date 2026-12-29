// Run with: npm test
// Tests for the staff scheduling module: submission board, deadline, reminders, copy week,
// usual week and time off.
process.env.TZ = "Asia/Jerusalem";

import assert from "node:assert/strict";
import { beforeEach, describe, it } from "node:test";
import { addDaysISO, todayISO, weekStartISO } from "../src/lib/dates";
import {
  isOnTimeOff,
  store,
  submissionBoard,
  submissionDeadline,
  weekHours,
  HOUR_SLOTS,
} from "../src/lib/spa-store";

const nextWeek = () => addDaysISO(weekStartISO(todayISO()), 7);
const therapists = () => store.get().users.filter((u) => u.role === "therapist" && u.approved);

beforeEach(() => store.reset());

describe("deadline", () => {
  it("falls on the Friday before the week, at the configured hour", () => {
    const d = submissionDeadline("2026-12-21"); // a Monday
    assert.equal(d.getDay(), 5);
    assert.equal(d.getHours(), 18);
    assert.equal(d.getDate(), 18);
  });

  it("is the previous Friday even for weeks far away", () => {
    for (const monday of ["2026-12-28", "2027-01-04", "2027-03-29"]) {
      assert.equal(submissionDeadline(monday).getDay(), 5);
      assert.ok(submissionDeadline(monday).getTime() < new Date(monday + "T00:00:00").getTime());
    }
  });
});

describe("submission board", () => {
  it("lists every approved therapist as pending before the deadline", () => {
    const week = "2026-12-21";
    const rows = submissionBoard(store.get(), week, new Date(2026, 11, 18, 10, 0));
    assert.equal(rows.length, therapists().length);
    // The demo data has next week's confirmations only for the current real week, so use a far week.
    const far = submissionBoard(store.get(), "2031-01-06", new Date(2031, 0, 1));
    assert.ok(far.every((r) => r.status === "pending"));
  });

  it("demo data shows a mix of submitted and waiting for next week", () => {
    const rows = submissionBoard(store.get(), nextWeek());
    assert.ok(rows.some((r) => r.status === "submitted"));
    assert.ok(rows.some((r) => r.status !== "submitted"));
  });

  it("marks them overdue after the deadline and submitted once confirmed", () => {
    const week = "2031-01-06";
    const t = therapists()[0];
    store.confirmWeek(t.id, week);
    const rows = submissionBoard(store.get(), week, new Date(2031, 0, 3, 19, 0)); // Fri 19:00
    assert.equal(rows.find((r) => r.therapist.id === t.id)?.status, "submitted");
    assert.ok(rows.filter((r) => r.therapist.id !== t.id).every((r) => r.status === "overdue"));
  });

  it("does not list unapproved therapists", () => {
    const t = therapists()[0];
    store.approveTherapist(t.id, false);
    assert.ok(!submissionBoard(store.get(), "2026-12-21").some((r) => r.therapist.id === t.id));
  });
});

describe("reminders", () => {
  it("go only to therapists who have not confirmed, by email (simulated) and WhatsApp (placeholder)", () => {
    const week = nextWeek();
    const all = therapists();
    const confirmedIds = new Set(
      store
        .get()
        .confirmations.filter((c) => c.week_start === week)
        .map((c) => c.therapist_id),
    );
    const done = all.find((t) => confirmedIds.has(t.id)) ?? all[0];
    const rest = all.filter((t) => t.id !== done.id && !confirmedIds.has(t.id));
    store.confirmWeek(done.id, week);
    const { therapists: n } = store.sendNudges(week);
    assert.equal(n, rest.length);
    const logs = store.get().reminders;
    assert.equal(logs.length, rest.length * 2);
    assert.ok(!logs.some((l) => l.therapist_id === done.id));
    assert.ok(logs.filter((l) => l.channel === "email").every((l) => l.status === "simulated"));
    assert.ok(
      logs.filter((l) => l.channel === "whatsapp").every((l) => l.status === "placeholder"),
    );
  });

  it("do not go to someone on time off for the whole week", () => {
    const week = nextWeek();
    const t = therapists()[0];
    store.addTimeOff(t.id, week, addDaysISO(week, 6));
    store.sendNudges(week);
    assert.ok(!store.get().reminders.some((l) => l.therapist_id === t.id));
  });
});

describe("copy week and usual week", () => {
  const open = (id: string, week: string) => weekHours(store.get(), id, week).length;

  it("copies last week's hours onto an empty week, day for day", () => {
    const t = therapists()[0];
    const from = weekStartISO(todayISO());
    const to = addDaysISO(from, 168);
    const before = weekHours(store.get(), t.id, from);
    assert.ok(before.length > 0, "seed has hours this week");
    const res = store.copyWeek(t.id, from, to);
    assert.ok(res.ok);
    assert.equal(open(t.id, to), before.length);
    const key = (a: { date: string; hour_slot: number }, base: string) =>
      `${Math.round((new Date(a.date).getTime() - new Date(base).getTime()) / 864e5)}|${a.hour_slot}`;
    assert.deepEqual(
      weekHours(store.get(), t.id, to)
        .map((a) => key(a, to))
        .sort(),
      before.map((a) => key(a, from)).sort(),
    );
  });

  it("refuses to copy from a week with no hours", () => {
    const t = therapists()[0];
    const empty = addDaysISO(weekStartISO(todayISO()), 168);
    const res = store.copyWeek(t.id, empty, addDaysISO(empty, 7));
    assert.equal(res.ok, false);
  });

  it("saves a usual week and applies it to another", () => {
    const t = therapists()[0];
    const from = weekStartISO(todayISO());
    const hours = open(t.id, from);
    assert.ok(store.savePattern(t.id, from).ok);
    const target = addDaysISO(from, 175);
    const res = store.applyPattern(t.id, target);
    assert.ok(res.ok);
    assert.equal(open(t.id, target), hours);
  });

  it("applying a usual week before saving one is refused", () => {
    const t = therapists()[0];
    assert.equal(store.applyPattern(t.id, nextWeek()).ok, false);
  });
});

describe("time off", () => {
  it("closes free hours in the range and blocks opening them again", () => {
    const t = therapists()[0];
    const week = addDaysISO(weekStartISO(todayISO()), 168); // far away: no seeded bookings
    store.bulkSetAvailability(
      t.id,
      HOUR_SLOTS.map((hour_slot) => ({ date: week, hour_slot })),
      true,
    );
    assert.ok(store.addTimeOff(t.id, week, week).ok);
    assert.ok(isOnTimeOff(store.get(), t.id, week));
    assert.equal(weekHours(store.get(), t.id, week).filter((a) => a.date === week).length, 0);
    const res = store.toggleAvailability(t.id, week, HOUR_SLOTS[0]);
    assert.equal(res.ok, false);
  });

  it("reports bookings that fall in the range but leaves them in place", () => {
    const s = store.get();
    const b = s.bookings.find((x) => x.status === "confirmed" && x.date > todayISO());
    assert.ok(b, "seed has a future booking");
    const res = store.addTimeOff(b.therapist_id, b.date, b.date);
    assert.ok(res.ok && res.bookingsInRange >= 1);
    assert.ok(store.get().bookings.some((x) => x.id === b.id && x.status === "confirmed"));
  });

  it("rejects a backwards range", () => {
    const t = therapists()[0];
    assert.equal(store.addTimeOff(t.id, "2026-12-30", "2026-12-20").ok, false);
  });
});

describe("locked weeks", () => {
  it("cannot be edited by a therapist, and lockWeek locks all seven days", () => {
    const t = therapists()[0];
    const week = addDaysISO(weekStartISO(todayISO()), 182);
    store.lockWeek(week);
    for (let i = 0; i < 7; i++) {
      assert.equal(store.toggleAvailability(t.id, addDaysISO(week, i), HOUR_SLOTS[0]).ok, false);
    }
    store.bulkSetAvailability(t.id, [{ date: week, hour_slot: HOUR_SLOTS[0] }], true);
    assert.equal(weekHours(store.get(), t.id, week).length, 0);
  });
});
