import { expect, test } from "vitest";
import { SOLID } from "./solid";
import { LEG, dist } from "./rig";

const air = SOLID.ig_roller_airplane;
const [LEVEL, OPEN, CLOSE] = [1, 2, 3];

test("airplane: only the body turns. The standing hip, knee and foot stay put", () => {
  const start = air.at!(LEVEL, OPEN, 0);
  for (const t of [0.25, 0.5, 0.75, 1]) {
    const j = air.at!(LEVEL, OPEN, t);
    for (const k of ["rp", "rk", "rf"] as const) expect(dist(j[k], start[k])).toBeLessThan(0.01);
  }
});

test("airplane: the lifted hip rises on open and drops on close, and the back leg goes with it", () => {
  const [level, open, close] = [LEVEL, OPEN, CLOSE].map((s) => air.at!(s, s, 1));
  expect(open.lp[1]).toBeGreaterThan(level.lp[1] + 1);
  expect(close.lp[1]).toBeLessThan(level.lp[1] - 1);
  expect(open.lf[0]).toBeLessThan(level.lf[0] - 10); // away from the wall
  expect(close.lf[0]).toBeGreaterThan(level.lf[0] + 10); // toward it
});

test("airplane: bones keep their length through the whole loop", () => {
  for (const [a, b] of [[0, 1], [1, 2], [2, 3], [3, 0]])
    for (const t of [0.25, 0.5, 0.75, 1]) {
      const j = air.at!(a, b, t);
      for (const [p, q, len] of [["hip", "neck", 46], ["lp", "lk", LEG], ["lk", "lf", LEG], ["rp", "rk", LEG], ["rk", "rf", LEG]] as const)
        expect(Math.abs(dist(j[p], j[q]) - len)).toBeLessThan(0.5);
    }
});
