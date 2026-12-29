// Moves drawn as a solid body (SolidFigure) because the hip turn is the whole point and sticks can't show it.
// Checked against the.golf.doc's video (instagram.com/reel/DhVfeT-SJ2B), numbers 4 and 6.
import type { Figure, Step } from "./figures";
import { DBS, fig, spinAbout, st, type Body } from "./moves";
import { add, cross, facing, solve, unit, type Joints, type Pose, type V3 } from "./rig";

export type SolidMove = {
  fig: Figure;
  gear: "roller" | "dumbbells";
  /** Where the blue arrow starts, and what it means. */
  mark: "hips" | "chest";
  key: string;
  /** Which way the arrow points before the turn. Shown in gray. */
  square: V3;
  /** Camera tilt, what it looks at, and [height, distance] for each step. */
  el: number;
  aim: [number, number];
  cams: [number, number][];
  /** For a turn too big to blend point by point: the exact body part-way between two steps. */
  at?: (from: number, to: number, t: number) => Joints;
};

const shift = (p: Pose, d: V3): Pose => ({ ...p, hip: add(p.hip, d), neck: add(p.neck, d), lh: add(p.lh, d), rh: add(p.rh, d) });
/** Turn over the standing (right) hip: that hip joint, knee and foot stay put while the pelvis moves around them. */
const over = (s: Step, base: Step, deg: number): Step => {
  const p = shift(s.pose, add(solve(base.pose).rp, solve(s.pose).rp, -1));
  return { ...s, pose: { ...p, rt: deg, rk: facing(deg) } };
};
const handsOnHips = (s: Step): Step => {
  const j: Joints = solve(s.pose);
  const A = unit(add(j.ls, j.rs, -1));
  const U = unit(add(j.neck, j.hip, -1));
  const F = unit(cross(A, U));
  const spot = (k: 1 | -1): V3 => add(add(add(j.hip, A, 9.5 * k), U, 8), F, 1.5);
  const elbow = (k: 1 | -1): V3 => add([A[0] * k, A[1] * k, A[2] * k], F, -0.35);
  return { ...s, pose: { ...s.pose, lh: spot(1), rh: spot(-1), le: elbow(1), re: elbow(-1) } };
};

// ── Hip airplane ──
// Wall at the person's left, foot parallel to it. The torso, hips and lifted leg are one piece
// that turns around the standing thigh, which is what hip rotation is.
const FOOT = 6;
const lerp = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const bent = (hinge: number): Pose => {
  const h = Math.min(hinge, 1);
  const s = st("", {
    turn: FOOT, f: -2 - 6 * hinge, y: 62 - 4 * hinge, lean: 6 + 41 * hinge, R: [0, 2, 5],
    L: lerp([-12, 10, 5], [-63, 27, 5], h), lk: lerp([0.9, -0.5, 0], [0.15, -1, 0], h),
  });
  return handsOnHips(over(s, s, FOOT)).pose;
};
/** hinge 0 = standing, 1 = bent over. turn in degrees: + toward the wall, - away from it. */
const airplane = (hinge: number, turn: number): Pose => {
  const flat = bent(hinge);
  const j = solve(flat);
  // Between the thigh and the spine: the body swings round and the wall-side hip and shoulder tip with it.
  const axis = unit(add(unit(add(j.rp, j.rk, -1)), unit(add(j.neck, j.hip, -1)), 2.6));
  const dir = (v: V3) => spinAbout(v, axis, turn);
  const pt = (v: V3) => add(j.rp, dir(add(v, j.rp, -1)));
  return { ...flat, hip: pt(flat.hip), neck: pt(flat.neck), lh: pt(flat.lh), rh: pt(flat.rh), lf: pt(flat.lf), chest: dir(flat.chest!), hips: dir(flat.hips!), lk: dir(flat.lk!), le: dir(flat.le!), re: dir(flat.re!), lt: FOOT + turn };
};
const KEYS: [number, number][] = [[0, 0], [1, 0], [1, 36], [1.32, -44]];
const airStep = (say: string, i: number, move: number, hold: number): Step => ({ say, pose: airplane(...KEYS[i]), move, hold });
const airAt = (a: number, b: number, t: number) => solve(airplane(KEYS[a][0] + (KEYS[b][0] - KEYS[a][0]) * t, KEYS[a][1] + (KEYS[b][1] - KEYS[a][1]) * t));
const downJ = solve(bent(1));
const SQUARE = unit(cross(unit(add(downJ.lp, downJ.rp, -1)), unit(add(downJ.neck, downJ.hip, -1))));

const low: Body = { turn: 0, y: 37, f: -3, L: [-34, 7, 6], lk: [0.4, -1, 0], R: [22, 2, 6] };
const tall: Body = { turn: 0, y: 58, f: 3, L: [-26, 8, 6], R: [22, 2, 6] };
const s1 = st("Split stance, back heel up, a dumbbell in each hand.", tall, 1100, 700);
const s2 = st("Lower straight down. Hips stay square.", low, 1400, 500);
const s3 = st("Stand up and turn your hips toward the front leg.", { ...tall, twist: -45, hipTwist: -45 }, 1300, 1200);
const s4 = st("Turn back to square and lower. Last rep: hold here 30 seconds.", low, 1800, 1600);

/** Keyed by exercise id. */
export const SOLID: Record<string, SolidMove> = {
  ig_roller_airplane: {
    fig: fig(42, [{ kind: "wall", x: 58 }], [
      airStep("Wall beside you. Stand on the far leg, roller pinned between that knee and the wall.", 0, 1400, 1100),
      airStep("Hinge forward, hands on your hips, other leg back.", 1, 1400, 700),
      airStep("Open: turn your chest and hips toward the wall.", 2, 1500, 800),
      airStep("Close: turn away from the wall. Wall-side shoulder dips, back leg swings behind you.", 3, 2300, 1200),
    ]),
    gear: "roller", square: SQUARE, at: airAt, mark: "chest", key: "Where your chest and hips point", el: 0.2, aim: [6, 4], cams: [[62, 318], [54, 285], [54, 285], [54, 285]],
  },
  ig_split_rot: {
    fig: fig(72, DBS, [over(s1, s1, 0), over(s2, s2, 0), over(s3, s1, 0), over(s4, s4, 0)]),
    gear: "dumbbells", square: facing(0), mark: "hips", key: "Where your hips point", el: 0.36, aim: [0, 4], cams: [[58, 310], [52, 290], [58, 310], [52, 290]],
  },
};
