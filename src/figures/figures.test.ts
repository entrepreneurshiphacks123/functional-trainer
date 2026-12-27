import { describe, expect, it } from "vitest";
import { FIGURES } from "./figures";
import { frenchContrast5Day } from "../engine/builtinPlans/frenchContrast5Day";
import { ARM, LEG, between, dist, solve } from "./rig";

describe("stick figures", () => {
  it("every 5-Day exercise has one, except the treadmill", () => {
    const items = Object.values(frenchContrast5Day.days).flatMap((d) => d.items).filter((i) => i.slot !== "cardio");
    expect(items.filter((i) => !FIGURES[i.id]).map((i) => i.id)).toEqual([]);
  });

  for (const [id, fig] of Object.entries(FIGURES)) {
    it(`${id}: every pose is possible`, () => {
      fig.steps.forEach((s, i) => {
        const j = solve(s.pose);
        const at = `${id} step ${i + 1}`;
        expect.soft(dist(j.ls, j.lh), `${at} left arm`).toBeLessThanOrEqual(ARM * 2);
        expect.soft(dist(j.rs, j.rh), `${at} right arm`).toBeLessThanOrEqual(ARM * 2);
        expect.soft(dist(j.lp, j.lf), `${at} left leg`).toBeLessThanOrEqual(LEG * 2);
        expect.soft(dist(j.rp, j.rf), `${at} right leg`).toBeLessThanOrEqual(LEG * 2);
        expect.soft(Math.abs(dist(s.pose.hip, s.pose.neck) - 46), `${at} torso`).toBeLessThan(1.5);
        for (const k of ["lk", "rk", "lf", "rf", "lh", "rh", "le", "re"] as const) {
          expect.soft(j[k][1], `${at} ${k} is under the floor`).toBeGreaterThanOrEqual(-1);
        }
      });
    });

    it(`${id}: says where anything fixed is anchored`, () => {
      if (fig.props.some((p) => p.kind === "cable" || p.kind === "landmine")) expect(fig.anchor).toBeTruthy();
    });

    it(`${id}: bones keep their length while moving`, () => {
      fig.steps.forEach((s, i) => {
        const prev = fig.steps[(i + fig.steps.length - 1) % fig.steps.length];
        for (const t of [0.25, 0.5, 0.75]) {
          const j = between(prev.pose, s.pose, t);
          for (const [a, b, len] of [["ls", "le", ARM], ["re", "rh", ARM], ["lp", "lk", LEG], ["rk", "rf", LEG]] as const) {
            expect.soft(Math.abs(dist(j[a], j[b]) - len), `${id} step ${i + 1} at ${t}: ${a}-${b}`).toBeLessThan(1.5);
          }
        }
      });
    });
  }
});
