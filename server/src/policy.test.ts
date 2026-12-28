import { test } from "node:test";
import assert from "node:assert/strict";
import { toProfile } from "./auth/discord.service.ts";
import {
  resolveTitle,
  allowedTransition,
  futureDate,
  futureTime,
} from "./policy.ts";
test("portal fails closed without configured IDs", () =>
  assert.equal(resolveTitle(["d"], "", "s"), ""));
test("title follows the highest Discord role, others cannot enter", () => {
  assert.equal(resolveTitle(["d"], "d", "s"), "Direksi");
  assert.equal(resolveTitle(["s"], "d", "s"), "Staff Management");
  assert.equal(resolveTitle(["f"], "d", "s"), "");
  assert.equal(resolveTitle(["s", "d"], "d", "s"), "Direksi");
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
test("events may start at any minute", () => {
  const now = Date.parse("2026-12-19T12:00:00Z");
  assert.equal(futureTime("2026-12-19", "19:01", now), true);
  assert.equal(futureTime("2026-12-19", "18:59", now), false);
  assert.equal(futureTime("2026-12-20", "19:60", now), false);
  assert.equal(futureTime("2026-12-20", "24:00", now), false);
  assert.equal(futureTime("2026-02-30", "19:00", now), false);
});
test("profile prefers the per-server name and avatar", () => {
  const user = { id: "4194304", username: "budi", global_name: "Budi" };
  const cdn = "https://cdn.discordapp.com/";
  assert.deepEqual(
    toProfile("9", {
      roles: ["d"],
      nick: "dr. Budi",
      avatar: "srv",
      user: { ...user, avatar: "glob" },
    }),
    {
      roles: ["d"],
      name: "dr. Budi",
      avatar: cdn + "guilds/9/users/4194304/avatars/srv.png?size=128",
    },
  );
  const global = toProfile("9", {
    roles: [],
    user: { ...user, avatar: "glob" },
  });
  assert.equal(global.name, "Budi");
  assert.equal(global.avatar, cdn + "avatars/4194304/glob.png?size=128");
  assert.equal(
    toProfile("9", { roles: [], user }).avatar,
    cdn + "embed/avatars/1.png",
  );
});
