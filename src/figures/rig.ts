// 3D stick figure rig. World axes: x = screen right, y = up from the floor, z = toward the viewer.
// Turn angles are in degrees: 0 faces the viewer, 90 faces screen right, -90 faces screen left.
// Poses give hips, neck, hands and feet; elbows and knees are solved so bones never change length.
export type V3 = [number, number, number];

export type Pose = {
  hip: V3;
  neck: V3;
  /** Which way the hips and the chest point. The gap between them is the twist. */
  hipTurn: number;
  chestTurn: number;
  /** For lying or hanging moves, where a turn angle can't say it: which way the chest and hips face. */
  chest?: V3;
  hips?: V3;
  /** The person's own left and right. */
  lh: V3;
  rh: V3;
  lf: V3;
  rf: V3;
  /** Where the toes point. Defaults to the hips. */
  lt?: number;
  rt?: number;
  /** Direction a knee or elbow points. Defaults: knees forward, elbows down and back. */
  lk?: V3;
  rk?: V3;
  le?: V3;
  re?: V3;
  /** Toe height next to the ankle, for heel drops and toe raises. */
  toes?: number;
};

export type Joints = Record<
  "head" | "nose" | "neck" | "hip" | "ls" | "rs" | "lp" | "rp" | "le" | "re" | "lh" | "rh" | "lk" | "rk" | "lf" | "rf" | "lToe" | "rToe",
  V3
> & { chestTurn: number; chest: V3 };

export const ARM = 24;
export const LEG = 32;
const SHOULDER = 11;
const PELVIS = 6;

export const add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
export const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const unit = (a: V3): V3 => {
  const n = Math.hypot(...a) || 1;
  return [a[0] / n, a[1] / n, a[2] / n];
};
const rad = (deg: number) => (deg * Math.PI) / 180;
export const facing = (deg: number): V3 => [Math.sin(rad(deg)), 0, Math.cos(rad(deg))];
const rightOf = (deg: number): V3 => [-Math.cos(rad(deg)), 0, Math.sin(rad(deg))];
export const dist = (a: V3, b: V3) => Math.hypot(...add(b, a, -1));
const num = (a: number, b: number, t: number) => a + (b - a) * t;
export const mix = (a: V3, b: V3, t: number): V3 => [num(a[0], b[0], t), num(a[1], b[1], t), num(a[2], b[2], t)];

/** The part of `v` at right angles to `axis`. */
const square = (v: V3, axis: V3): V3 => unit(add(v, axis, -dot(v, axis)));

function bend(a: V3, b: V3, len: number, toward: V3): V3 {
  const d = Math.min(dist(a, b), len * 2);
  const out = Math.sqrt(Math.max(len * len - (d * d) / 4, 0));
  return add(mix(a, b, 0.5), square(toward, unit(add(b, a, -1))), out);
}

/** Toe tip. When the heel is off the floor the toes stay on it. */
function toe(ankle: V3, turn: number, toes?: number): V3 {
  const lift = ankle[1] - 2;
  const drop = toes ? -toes : lift <= 8 ? Math.max(lift, 0) : Math.max(16 - lift, 0);
  return add(add(ankle, facing(turn), Math.sqrt(100 - drop * drop)), [0, -drop, 0]);
}

/** Fills in the default knee, elbow and toe directions so two poses can be blended. */
function full(p: Pose): Required<Omit<Pose, "chest" | "hips" | "toes">> & Pick<Pose, "chest" | "hips" | "toes"> {
  const f = facing(p.chestTurn);
  const r = rightOf(p.chestTurn);
  const elbow = (sideways: number): V3 => [-f[0] * 0.6 + r[0] * sideways, -0.8, -f[2] * 0.6 + r[2] * sideways];
  const knee = facing(p.hipTurn);
  return {
    ...p,
    lt: p.lt ?? p.hipTurn,
    rt: p.rt ?? p.hipTurn,
    lk: p.lk ?? knee,
    rk: p.rk ?? knee,
    le: p.le ?? elbow(-0.5),
    re: p.re ?? elbow(0.5),
  };
}

export function solve(pose: Pose): Joints {
  const p = full(pose);
  const spine = unit(add(p.neck, p.hip, -1));
  const across = p.chest ? unit(cross(p.chest, spine)) : square(rightOf(p.chestTurn), spine);
  const pelvis = p.hips ? unit(cross(p.hips, spine)) : rightOf(p.hipTurn);
  const chest = square(p.chest ?? facing(p.chestTurn), spine);
  const rs = add(p.neck, across, SHOULDER);
  const ls = add(p.neck, across, -SHOULDER);
  const rp = add(p.hip, pelvis, PELVIS);
  const lp = add(p.hip, pelvis, -PELVIS);
  const head = add(p.neck, spine, 15);
  return {
    head,
    nose: add(head, chest, 9),
    neck: p.neck,
    hip: p.hip,
    ls,
    rs,
    lp,
    rp,
    le: bend(ls, p.lh, ARM, p.le),
    re: bend(rs, p.rh, ARM, p.re),
    lh: p.lh,
    rh: p.rh,
    lk: bend(lp, p.lf, LEG, p.lk),
    rk: bend(rp, p.rf, LEG, p.rk),
    lf: p.lf,
    rf: p.rf,
    lToe: toe(p.lf, p.lt, p.toes),
    rToe: toe(p.rf, p.rt, p.toes),
    chestTurn: p.chestTurn,
    chest,
  };
}

/** Pose part-way between two key poses. */
export function between(from: Pose, to: Pose, t: number): Joints {
  const a = full(from);
  const b = full(to);
  const v = (k: "hip" | "neck" | "lh" | "rh" | "lf" | "rf" | "lk" | "rk" | "le" | "re") => mix(a[k], b[k], t);
  return solve({
    hip: v("hip"), neck: v("neck"), lh: v("lh"), rh: v("rh"), lf: v("lf"), rf: v("rf"),
    lk: v("lk"), rk: v("rk"), le: v("le"), re: v("re"),
    hipTurn: num(a.hipTurn, b.hipTurn, t),
    chestTurn: num(a.chestTurn, b.chestTurn, t),
    chest: a.chest && b.chest && mix(a.chest, b.chest, t),
    hips: a.hips && b.hips && mix(a.hips, b.hips, t),
    toes: num(a.toes ?? 0, b.toes ?? 0, t),
    lt: num(a.lt, b.lt, t),
    rt: num(a.rt, b.rt, t),
  });
}

/** World point to [screen x, screen y, depth] in a 200x200 box. Bigger depth = closer. */
export function project(p: V3, spin: number): V3 {
  const tilt = rad(21);
  const s = rad(spin);
  const x = p[0] * Math.cos(s) + p[2] * Math.sin(s);
  const depth = -p[0] * Math.sin(s) + p[2] * Math.cos(s);
  return [100 + x, 164 - p[1] * Math.cos(tilt) + depth * Math.sin(tilt), depth];
}
