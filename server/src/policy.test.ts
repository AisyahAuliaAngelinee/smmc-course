import { test } from "node:test";
import assert from "node:assert/strict";
import { resolveRole, allowedTransition, futureDate } from "./policy.ts";
test("portal fails closed without configured IDs", () =>
  assert.equal(resolveRole(["d"], "", "s", "f"), "viewer"));
test("Direksi manages, staff learns, FTO alone cannot enter", () => {
  assert.equal(resolveRole(["d"], "d", "s", "f"), "staff");
  assert.equal(resolveRole(["s"], "d", "s", "f"), "student");
  assert.equal(resolveRole(["f"], "d", "s", "f"), "viewer");
  assert.equal(resolveRole(["s", "f"], "d", "s", "f"), "staff");
});
test("students can only cancel their own appointment", () => {
  assert.equal(allowedTransition("student", true, "Disetujui"), false);
  assert.equal(allowedTransition("student", false, "Dibatalkan"), false);
  assert.equal(allowedTransition("student", true, "Dibatalkan"), true);
});
test("booking uses future whole-hour WIB slots", () => {
  const now = Date.parse("2026-12-19T00:00:00Z");
  assert.equal(futureDate("2026-12-20", "19:00", now), true);
  assert.equal(futureDate("2026-12-20", "19:30", now), false);
  assert.equal(futureDate("2026-12-18", "19:00", now), false);
});
