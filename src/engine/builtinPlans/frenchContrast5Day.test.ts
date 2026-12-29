import { expect, test } from "vitest";
import { frenchContrast5Day as plan } from "./frenchContrast5Day";
import { frenchContrastV3 } from "./frenchContrastV3";
import { dayKeysFor, getWorkoutForPlan } from "../plans";
import type { SessionLength } from "../plans";
import { buildScreens } from "../../components/WorkoutPlayer";
import type { WorkoutItem } from "../../../types/WorkoutItem";

const day = (k: string) => plan.days[k].items;
const all = plan.dayKeys.flatMap(day);
const slots = (items: WorkoutItem[]) => items.map((i) => i.slot).filter((x, i, a) => x !== a[i - 1]);
const get = (dayKey: string, length?: SessionLength): WorkoutItem[] =>
  getWorkoutForPlan({ plan, dayKey, mode: "base", length }).items;

for (const k of ["1", "2", "3", "4", "5"]) {
  const items = day(k);
  const n = (slot: string) => items.filter((i) => i.slot === slot).length;

  test(`day ${k}: 4 or 5 warm-up, 4 core, 3 blocks of 4, finisher, 1 treadmill`, () => {
    expect([n("prep"), n("core_activation"), n("fc_block"), n("cardio")]).toEqual(["1", "4", "5"].includes(k) ? [5, 4, 12, 1] : [4, 4, 12, 1]);
    expect(n("athletic")).toBe(k === "4" ? 3 : 2);
    expect(slots(items).slice(0, 5)).toEqual(["prep", "core_activation", "fc_block", "athletic", "cardio"]);
    for (const b of [1, 2, 3]) {
      const blk = items.filter((i) => i.fcBlock === b);
      expect(blk.map((i) => i.fcPosition)).toEqual([1, 2, 3, 4]);
      expect(blk.every((i) => !!i.optional === (b === 3))).toBe(true);
    }
  });

  test(`day ${k}: ids unique within the day`, () => {
    expect(new Set(items.map((i) => i.id)).size).toBe(items.length);
  });

  test(`day ${k}: at most one mat move, all of it in core`, () => {
    const mat = items.filter((i) => /plank|dead bug|side-lying|bridge/i.test(i.name));
    expect(mat.length).toBeLessThanOrEqual(1);
    expect(mat.every((i) => i.slot === "core_activation")).toBe(true);
  });

  test(`day ${k}: at most one drop move`, () => {
    expect(items.filter((i) => i.slot === "fc_block" && /drop/i.test(i.name)).length).toBeLessThanOrEqual(1);
  });

  test(`day ${k}: Short, Standard and Full`, () => {
    expect(slots(get(k, "short"))).toEqual(["prep", "fc_block", "cardio"]);
    expect(get(k, "short").filter((i) => i.slot === "fc_block").every((i) => i.fcBlock === 1)).toBe(true);
    const std = get(k, "standard");
    expect(std.some((i) => i.fcBlock === 3)).toBe(false);
    expect(std.length).toBe(items.length - 4);
    expect(get(k, "full")).toEqual(items);
  });
}

test("days 2 and 4 have no ground jumps", () => {
  const jumps = [...day("2"), ...day("4")].filter((i) => /jump|\bhops?\b|bound|drop|split step/i.test(i.name));
  expect(jumps.map((i) => i.name)).toEqual([]);
});

test("days 1 and 3 keep single-leg strength in a non-optional block", () => {
  for (const [k, re] of [["1", /SL RDL/], ["3", /split squat/i]] as const) {
    expect(day(k).some((i) => i.fcBlock === 2 && !i.optional && re.test(i.name))).toBe(true);
  }
});

test("Steven's requests: day 1 and 4 warm-ups, no explosive cable rows, both finisher lifts", () => {
  const prep = (k: string) => day(k).filter((i) => i.slot === "prep").map((i) => i.name).join("|");
  expect(prep("1")).toMatch(/Banded good mornings.*Mini-band side lunges/);
  expect(prep("1")).not.toMatch(/b-stance/i);
  expect(prep("4")).toMatch(/Y-T-W/);
  expect(all.some((i) => /cable row.*explosive/i.test(i.name))).toBe(false);
  expect(all.some((i) => i.slot === "athletic" && /offset deadlift/i.test(i.name))).toBe(true);
  expect(all.some((i) => i.slot === "athletic" && /back extension/i.test(i.name))).toBe(true);
});

test("Y-T-W raises stay in the day 2 and day 4 warm-ups", () => {
  for (const k of ["2", "4"]) expect(day(k).some((i) => i.slot === "prep" && /Y-T-W/.test(i.name))).toBe(true);
});

test("single-leg control on days 1-3, and in day 3's Short session", () => {
  expect(day("1").find((i) => i.id === "ig_sl_lift")?.slot).toBe("core_activation");
  expect(day("2").find((i) => i.id === "ig_oh_lunge")?.slot).toBe("core_activation");
  expect(get("3", "short").some((i) => i.id === "ig_sl_squat")).toBe(true);
  expect(day("1").some((i) => /good mornings/i.test(i.name))).toBe(true);
});

test("hip rotation moves: roller airplanes on days 1 and 5, split squat rotations on day 3 keep the hold and the sled", () => {
  for (const k of ["1", "5"]) expect(get(k, "short").some((i) => i.id === "ig_roller_airplane")).toBe(true);
  expect(all.some((i) => i.id === "v3a_w2" || i.id === "v3c_ath5")).toBe(false);
  const split = day("3").find((i) => i.id === "ig_split_rot");
  expect(split?.slot).toBe("athletic");
  expect(split?.dose).toMatch(/30s hold.*sled/);
});

test("windmill press one day, plain windmill the others", () => {
  const windmills = (k: string) => day(k).filter((i) => /windmill/i.test(i.name)).map((i) => i.name);
  expect(windmills("2")).toEqual(["Half-kneeling windmill press"]);
  for (const k of ["3", "5"]) expect(windmills(k)).toEqual(["Half-kneeling KB windmill"]);
});

test("skipping day 5's lifting leaves one 30 minute walk", () => {
  expect(get("5", "walk").map((i) => i.dose)).toEqual(["30 min"]);
});

test("copy rules: real how-to, no em-dash, no KB over 50 lb, no leading ~", () => {
  const items = [...all, ...get("5", "walk")];
  expect(items.filter((i) => (i.howTo ?? "").length <= 40).map((i) => i.id)).toEqual([]);
  expect(items.filter((i) => /—/.test(`${i.name}${i.description}${i.howTo}`)).map((i) => i.id)).toEqual([]);
  expect(items.filter((i) => /^~/.test(i.suggestedLoad ?? "")).map((i) => i.id)).toEqual([]);
  for (const i of items)
    for (const m of (i.suggestedLoad ?? "").matchAll(/(\d+)(?:-(\d+))?\s*lb KB/gi))
      expect(Math.max(Number(m[1]), Number(m[2] ?? 0))).toBeLessThanOrEqual(50);
});

test("treadmill gets its own labeled screen", () => {
  const screens = buildScreens(get("2", "standard"));
  expect(screens.find((s) => s.items[0].slot === "cardio")).toMatchObject({ label: "Treadmill" });
});

test("V3 is untouched by the 5-day plan", () => {
  expect(frenchContrastV3.days.A.items.find((i) => i.id === "v3a_ath1")?.dose).toBe("3x6/side");
  expect(frenchContrastV3.days.A.items.find((i) => i.id === "v3a_fc5_1")?.fcBlock).toBe(5);
});

test("3 days a week keeps the first three days; otherwise every day", () => {
  expect(dayKeysFor(plan, 3)).toEqual(["1", "2", "3"]);
  expect(dayKeysFor(plan, 4)).toEqual(["1", "2", "3", "4", "5"]);
  expect(dayKeysFor(frenchContrastV3, 3)).toEqual(["A", "B", "C"]);
});
