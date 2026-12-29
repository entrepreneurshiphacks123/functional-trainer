// Figures for the rest of the French Contrast 5-Day plan, written with a small pose helper.
import type { Figure, Prop, Step } from "./figures";
import { add, cross, dot, facing, solve, unit, type Pose, type V3 } from "./rig";

/** [forward, up, out to that side]. Hands are measured from their own shoulder, or pinned with `at`. */
type Hand = V3 | { at: V3 };
export type Body = {
  /** Where the body stands, hip height, and the hips' shift forward and to the person's left. */
  x?: number; y?: number; f?: number; s?: number;
  /** Lean forward, lean to the left, facing (90 = screen right), and twist of chest and hips. */
  lean?: number; tilt?: number; turn?: number; twist?: number; hipTwist?: number;
  /** Left and right foot: [forward, ankle height, out]. */
  L?: V3; R?: V3;
  h?: Hand; lh?: Hand; rh?: Hand;
  /** Knee and elbow directions: [forward, up, out]. */
  lk?: V3; rk?: V3; le?: V3; re?: V3;
  toes?: number;
};

const HANG: V3 = [2, -45, 1];

export function spinAbout(v: V3, axis: V3, deg: number): V3 {
  const a = (deg * Math.PI) / 180;
  const c = Math.cos(a);
  return add(add([v[0] * c, v[1] * c, v[2] * c], cross(axis, v), Math.sin(a)), axis, dot(axis, v) * (1 - c));
}

function body(b: Body): Pose {
  const turn = b.turn ?? 90;
  const F = facing(turn);
  const L = facing(turn + 90);
  const base: V3 = [b.x ?? 0, 0, 0];
  const local = (v: V3, side: 1 | -1): V3 => add(add([0, v[1], 0], F, v[0]), L, v[2] * side);
  const lean = ((b.lean ?? 0) * Math.PI) / 180;
  const tilt = ((b.tilt ?? 0) * Math.PI) / 180;
  const up: V3 = [0, 1, 0];
  const spine = unit(add(add([0, Math.cos(lean) * Math.cos(tilt), 0], F, Math.sin(lean)), L, Math.sin(tilt)));
  const front0 = add([0, -Math.sin(lean), 0], F, Math.cos(lean));
  const front = unit(add(front0, spine, -dot(front0, spine)));
  const hip = add(add(add(base, up, b.y ?? 65), F, b.f ?? 0), L, b.s ?? 0);
  const twist = b.twist ?? 0;
  const pose: Pose = {
    hip,
    neck: add(hip, spine, 46),
    hipTurn: turn + (b.hipTwist ?? 0),
    chestTurn: turn + twist,
    chest: spinAbout(front, spine, twist),
    hips: spinAbout(front, spine, b.hipTwist ?? 0),
    lf: add(base, local(b.L ?? [0, 2, 6], 1)),
    rf: add(base, local(b.R ?? [0, 2, 6], -1)),
    lh: hip,
    rh: hip,
    lk: b.lk && local(b.lk, 1),
    rk: b.rk && local(b.rk, -1),
    le: b.le && local(b.le, 1),
    re: b.re && local(b.re, -1),
    toes: b.toes,
  };
  const j = solve(pose);
  const CF = facing(turn + twist);
  const hand = (h: Hand, shoulder: V3): V3 => {
    if (!Array.isArray(h)) return h.at;
    const out = unit(add(shoulder, j.neck, -1));
    const v = add(add([0, h[1], 0], CF, h[0]), out, h[2]);
    const len = Math.hypot(...v);
    return add(shoulder, v, len > 47.5 ? 47.5 / len : 1);
  };
  return { ...pose, lh: hand(b.lh ?? b.h ?? HANG, j.ls), rh: hand(b.rh ?? b.h ?? HANG, j.rs) };
}

export const st = (say: string, b: Body, move = 900, hold = 600, ball?: V3): Step => ({ say, pose: body(b), move, hold, ball });
export const fig = (spin: number, props: Prop[], steps: Step[], more: Partial<Figure> = {}): Figure => ({ spin, props, steps, ...more });

// ── Gear ──
const KB: Prop[] = [{ kind: "kb", at: "rh" }];
const DB: Prop[] = [{ kind: "db", at: "rh" }];
export const DBS: Prop[] = [{ kind: "db", at: "lh" }, { kind: "db", at: "rh" }];
const BALL: Prop = { kind: "ball" };
const BARBELL: Prop = { kind: "barbell", at: "hands" };
const cable = (from: V3, to: "lh" | "rh" | "both" | "hip" | "lf" = "both"): Prop => ({ kind: "cable", from, to });
const SIDE_CHEST = "chest height, at your side";

// ── Shared shapes ──
const CHEST: V3 = [14, -15, -7];
const HIPS: V3 = [2, -34, 5];
const BACK: V3 = [-22, -36, 3];
const READY: V3 = [24, -20, -3];
const stand: Body = {};
const hinge: Body = { f: -16, y: 56, lean: 70 };
const land: Body = { f: -8, y: 46, lean: 32, L: [2, 2, 9], R: [2, 2, 9], h: READY };
const load: Body = { f: -10, y: 44, lean: 42, L: [2, 2, 8], R: [2, 2, 8], h: BACK };
const kneelR: Body = { y: 33, R: [-31, 3, 6], rk: [0.6, -1, 0], L: [30, 2, 6], lk: [0.6, 1, 0] };
const walkA: Body = { y: 60, L: [16, 2, 6], R: [-16, 6, 6] };
const walkB: Body = { y: 60, L: [-16, 6, 6], R: [16, 2, 6] };
const plank: Body = { y: 34, lean: 71, L: [-56, 7, 9], R: [-56, 7, 9] };
const palm = (x: number, y = 2): Pick<Body, "lh" | "rh"> => ({ lh: { at: [x, y, -12] }, rh: { at: [x, y, 12] } });

const pallof = (b: Body, first: string, hold = 1600): Figure =>
  fig(20, [cable([-84, (b.y ?? 65) + 33, 14])], [
    st(first, { turn: 0, ...b, h: [13, -13, -9] }, 800, 700),
    st("Press straight out. Don't let it turn you.", { turn: 0, ...b, h: [43, -13, -10] }, 700, hold),
    st("Bring it back to the chest slowly.", { turn: 0, ...b, h: [13, -13, -9] }, 900, 200),
  ], { anchor: SIDE_CHEST });

/** Side to side from one foot to the other. */
const sideways = (props: Prop[], says: [string, string, string, string], hold: number, fly: number, more: Partial<Figure> = {}): Figure => {
  const arms = props.some((p) => p.kind === "db") ? undefined : ([20, -24, 2] as V3);
  const onLeft: Body = { turn: 0, x: 30, y: 48, lean: 30, L: [2, 2, 2], R: [-26, 20, 0], h: arms };
  const onRight: Body = { turn: 0, x: -30, y: 48, lean: 30, R: [2, 2, 2], L: [-26, 20, 0], h: arms };
  const air: Body = { turn: 0, y: 71, lean: 14, L: [0, 24, 27], R: [0, 24, 27], h: arms };
  return fig(12, props, [
    st(says[0], onRight, fly, hold), st(says[1], air, fly, 0), st(says[2], onLeft, fly, hold), st(says[3], air, fly, 0),
  ], more);
};

const pogo = (): Figure => fig(25, [], [
  st("Stand tall on the balls of the feet, knees almost straight.", { y: 69, L: [0, 7, 6], R: [0, 7, 6], h: [8, -34, 8] }, 170, 60),
  st("Bounce off stiff ankles. Small, fast hops.", { y: 77, L: [0, 15, 6], R: [0, 15, 6], h: [12, -32, 8] }, 170, 0),
]);

const chop = (moveMs: number): Figure => fig(12, [cable([-84, 128, 8])], [
  st("Side-on. Turn to the anchor, hands high, weight on the inside leg.", { turn: 0, s: -7, y: 58, twist: -50, hipTwist: -25, L: [0, 2, 17], R: [0, 2, 17], h: [28, 26, -9] }, 1100, 600),
  st("Turn the hips and pull down across to the far hip.", { turn: 0, s: 6, y: 54, lean: 14, twist: 45, hipTwist: 40, L: [0, 2, 17], R: [0, 5, 17], h: [18, -36, -9] }, moveMs, 700),
  st("Go back slowly and reset.", { turn: 0, s: -7, y: 58, twist: -50, hipTwist: -25, L: [0, 2, 17], R: [0, 2, 17], h: [28, 26, -9] }, 1300, 200),
], { turn: "floor", anchor: "above your head, at your side" });

const copenhagen = (long: boolean): Figure => {
  const side = { hipTurn: 0, chestTurn: 0, chest: [0, 0, 1] as V3, hips: [0, 0, 1] as V3, neck: [47, 37, 0] as V3, lh: [47, 3, 24] as V3, le: [0, -1, 0] as V3, re: [0, 1, 0] as V3 };
  const top = long ? { rf: [-54, 30, 0] as V3, rk: [0, 0, 1] as V3 } : { rf: [-30, 30, -28] as V3, rk: [-1, 0, 0.5] as V3 };
  const down: Pose = { ...side, ...top, hip: [7, 14, 0], lf: [-50, 4, 6], rh: [16, 28, 6] };
  const up: Pose = { ...side, ...top, hip: [1.2, 33, 0], lf: [-54, 14, 6], rh: [10, 46, 6] };
  return fig(12, [{ kind: "pad", a: [long ? -68 : -58, 26], b: [long ? -42 : -20, 26] }], [
    { say: long ? "On your side. Top foot on the bench, forearm under the shoulder." : "On your side. Top knee and shin on the bench, forearm under the shoulder.", pose: down, move: 1100, hold: 700 },
    { say: "Lift the hips to one straight line. Bottom leg stays off the floor. Hold.", pose: up, move: 1000, hold: 2400 },
    { say: "Lower with control, then switch sides.", pose: down, move: 1200, hold: 300 },
  ]);
};

/** Two-foot or one-foot jump forward. */
const broad = (one: boolean, props: Prop[] = [], end?: Step[]): Figure => {
  const free = (b: Body): Body => (one ? { ...b, L: [-22, 20, 6] } : b);
  const arms = props.length ? { h: [12, -16, -8] as V3 } : {};
  return fig(22, props, [
    st(one ? "Stand on one leg. Load the hip, arms back." : "Load the hips, arms back.", { ...free(load), x: -40, ...(one ? { y: 48 } : {}), ...arms }, 900, 500),
    st("Jump forward as far as you can.", { x: -2, y: 74, lean: 18, L: one ? [16, 30, 6] : [6, 20, 7], R: [one ? -20 : 6, 20, 7], h: [34, 12, 0], ...arms }, 330, 0),
    st(one ? "Land on the same leg. Soft knee, hold 2 seconds." : "Land on both feet. Hold it.", { ...free(land), x: 34, ...(one ? { y: 50 } : {}), ...arms }, 330, end ? 350 : 1900),
    ...(end ?? []),
  ]);
};

const firstStep = (react: boolean): Figure => fig(22, [], [
  st("Ready stance, on the balls of the feet.", { x: -42, y: 52, lean: 25, turn: react ? 0 : 90, L: [0, 4, 13], R: [0, 4, 13], h: READY }, 900, 500),
  st("Small split step.", { x: -42, y: 60, lean: 18, turn: react ? 0 : 90, L: [0, 12, 15], R: [0, 12, 15], h: READY }, 200, 0),
  st(react ? "React and drive the first step that way." : "Explode forward. Big first step.", { x: -8, y: 53, lean: 42, L: [20, 16, 6], R: [-34, 7, 6], lh: [-22, -30, 4], rh: [24, -14, -2] }, 380, 0),
  st("Two or three hard steps.", { x: 14, y: 56, lean: 32, L: [-28, 8, 6], R: [20, 14, 6], lh: [24, -14, -2], rh: [-22, -30, 4] }, 260, 0),
  st("Stop low and hold 2 seconds.", { ...land, x: 36 }, 320, 1500),
], { turn: react ? "floor" : undefined });

const slide = (left: boolean): Body => {
  const out: V3 = [0, 2, 42];
  return { turn: 0, s: left ? -8 : 8, y: 44, lean: 24, L: left ? out : [0, 2, 6], R: left ? [0, 2, 6] : out, h: CHEST };
};

const squatDown: Body = { f: -16, y: 33, lean: 38, L: [0, 2, 10], R: [0, 2, 10] };

export const MOVES: Record<string, Figure> = {
  // ── Day 1 ──
  v3a_w1: fig(25, [], [
    st("Lift one foot. Slow ankle circles, both ways.", { R: [14, 16, 6], h: HIPS }, 700, 900),
    st("Both feet down. Rise all the way up.", { y: 72, L: [0, 9, 6], R: [0, 9, 6], h: HIPS }, 1000, 800),
    st("Lower slowly to a full stretch. No bouncing.", { h: HIPS }, 1300, 500),
  ]),
  v3a_w2: fig(20, [], [
    st("Deep lunge. Both hands on the floor inside the front foot.", { y: 30, lean: 64, L: [-56, 7, 6], R: [26, 2, 10], h: [2, -47, -2] }, 1100, 700),
    st("Drop the inside elbow toward the front foot. Hold 2 seconds.", { y: 27, lean: 72, L: [-56, 7, 6], R: [26, 2, 12], lh: [4, -38, 0], rh: [-12, -30, -4] }, 900, 1100),
    st("Open the chest and reach that arm to the ceiling.", { y: 30, lean: 64, twist: -75, L: [-56, 7, 6], R: [26, 2, 10], lh: { at: [44, 3, -8] }, rh: [0, 47, 0] }, 1100, 1100),
    st("Stand on one leg and hinge forward, arms wide.", { f: -6, y: 58, lean: 74, L: [-62, 52, 6], h: [0, 0, 46] }, 1300, 600),
    st("Open the hip to the side, then close it. Slowly.", { f: -6, y: 58, lean: 74, twist: 45, hipTwist: 45, L: [-62, 54, 6], h: [0, 0, 46] }, 1200, 900),
  ]),
  fc5_w_gm: fig(25, [{ kind: "band", a: "lf", b: "neck" }, { kind: "band", a: "rf", b: "neck" }], [
    st("Stand on the band, other end over the upper back.", { ...stand, h: [8, -4, 0] }, 900, 600),
    st("Push the hips back. Flat back, soft knees.", { ...hinge, h: [8, -8, 0] }, 1200, 500),
    st("Drive the hips forward to stand.", { ...stand, h: [8, -4, 0] }, 800, 300),
  ]),
  fc5_w_sidelunge: fig(12, [{ kind: "band", a: "lk", b: "rk" }], [
    st("Band above the knees, feet hip-width.", { turn: 0, s: -23, L: [0, 2, -16], R: [0, 2, 30], h: CHEST }, 900, 500),
    st("Step wide and sit the hips back. Other leg stays long.", { turn: 0, s: 20, y: 41, lean: 28, L: [0, 2, 38], R: [0, 2, 30], h: CHEST }, 1000, 700),
    st("Push off and come back slowly.", { turn: 0, s: -23, L: [0, 2, -16], R: [0, 2, 30], h: CHEST }, 1000, 300),
  ]),
  v3a_ca4: copenhagen(false),
  v3a_ca2: pallof({ y: 33, R: [-31, 3, 6], rk: [0.6, -1, 0], L: [30, 2, 8] }, "Half-kneel, knee nearest the cable down. Hands at the chest."),
  fc5_c_kneeraise: fig(25, [{ kind: "bar", x: 0, y: 147, len: 34 }], [
    st("Hang with the shoulders pulled down.", { y: 55, L: [-20, 9, 5], R: [-20, 9, 5], ...palm(0, 146) }, 1100, 600),
    st("Curl the knees up and tuck the pelvis.", { f: 6, y: 56, lean: -10, L: [26, 48, 5], R: [26, 48, 5], lk: [1, 1, 0], rk: [1, 1, 0], ...palm(0, 146) }, 900, 700),
    st("Lower for 3 seconds.", { y: 55, L: [-20, 9, 5], R: [-20, 9, 5], ...palm(0, 146) }, 2000, 200),
  ]),
  v3a_ca7: fig(25, KB, [
    st("Heavy bell in one hand. Shoulders level.", walkA, 700, 100),
    st("Walk tall. Don't lean toward it.", walkB, 700, 100),
  ]),
  v3a_fc1_1: fig(28, [BARBELL], [
    st("Stand tall, bar at the thighs.", { h: [6, -45, 3] }, 1000, 600),
    st("Hips back, flat back, bar close to the legs. Stop at the stretch.", { ...hinge, h: [-14, -44, 3] }, 1500, 600),
    st("Drive the hips forward to stand.", { h: [6, -45, 3] }, 900, 300),
  ]),
  v3a_fc1_2: fig(25, [], [
    st("On both knees, sit back toward the heels, arms back.", { f: -28, y: 20, lean: 28, L: [-34, 3, 6], R: [-34, 3, 6], h: BACK }, 1000, 600),
    st("Swing the arms and drive the hips up.", { f: 0, y: 60, lean: 10, L: [2, 18, 7], R: [2, 18, 7], h: [36, 20, 0] }, 330, 0),
    st("Land on flat feet, soft knees.", land, 260, 1300),
  ]),
  v3a_fc1_3: fig(25, KB, [
    st("Hinge and hike the bell back between the legs.", { f: -16, y: 52, lean: 64, L: [0, 2, 12], R: [0, 2, 12], lh: [-10, -38, 10], rh: [-38, -26, -9] }, 500, 80),
    st("Snap the hips. The bell floats to chest height, chest stays square.", { L: [0, 2, 12], R: [0, 2, 12], lh: [-6, -40, 14], rh: [45, -8, -8] }, 420, 200),
  ]),
  v3a_fc1_4: fig(20, [{ kind: "box", x: -44, w: 34, h: 26, d: 44 }], [
    st("Stand on the box.", { x: -44, y: 90, L: [4, 28, 6], R: [4, 28, 6] }, 1000, 600),
    st("Step off. Don't jump off.", { x: -14, y: 78, L: [8, 16, 6], R: [-12, 26, 6], h: [4, -38, 10] }, 380, 0),
    st("Touch down short and springy.", { x: 6, f: -5, y: 53, lean: 20, L: [0, 3, 8], R: [0, 3, 8], h: BACK }, 230, 0),
    st("Rebound straight up as fast as you can.", { x: 6, y: 84, L: [0, 21, 6], R: [0, 21, 6], h: [30, 22, 0] }, 260, 60),
    st("Land soft. Walk back.", { ...land, x: 10 }, 330, 800),
  ]),
  v3a_fc5_1: fig(25, [{ kind: "landmine", from: [92, 2, 8], to: "rh" }], [
    st("Bar end in one hand. Stand on the opposite leg.", { L: [0, 2, 3], R: [-8, 8, 6], rh: [10, -44, 0] }, 1000, 600),
    st("Hinge as the free leg reaches back.", { f: -10, y: 57, lean: 70, L: [0, 2, 3], R: [-64, 48, 6], lh: [-8, -40, 8] }, 1300, 300),
    st("Turn the chest toward the standing leg.", { f: -10, y: 57, lean: 70, twist: 40, L: [0, 2, 3], R: [-64, 48, 6], lh: [-8, -36, 8] }, 900, 600),
    st("Back to square.", { f: -10, y: 57, lean: 70, L: [0, 2, 3], R: [-64, 48, 6], lh: [-8, -40, 8] }, 800, 100),
    st("Drive the hips and stand tall.", { L: [0, 2, 3], R: [-8, 8, 6], rh: [10, -44, 0] }, 1000, 300),
  ], { turn: "floor", anchor: "floor, straight ahead" }),
  v3a_fc5_2: broad(true),
  v3a_fc5_3: fig(22, [{ kind: "box", x: 12, w: 32, h: 18, d: 40 }, ...DBS], [
    st("One foot on the block, light DBs at your sides.", { y: 56, lean: 18, L: [-18, 5, 6], R: [12, 20, 6] }, 700, 500),
    st("Drive through the block foot and jump.", { f: 10, y: 86, L: [2, 32, 6], R: [12, 32, 6] }, 330, 0),
    st("Land back on the block foot. Reset.", { y: 54, lean: 22, L: [-18, 5, 6], R: [12, 20, 6] }, 360, 500),
  ]),
  v3a_fc5_4: pogo(),
  v3a_fc2_1: fig(22, [{ kind: "pad", a: [-62, 36], b: [-36, 36] }, { kind: "barbell", at: "hip" }], [
    st("Upper back on the pad, weight over the hips, feet flat.", { f: -7, y: 16, lean: -52, L: [31, 2, 8], R: [31, 2, 8], lk: [0.3, 1, 0], rk: [0.3, 1, 0], h: [34, -20, 2] }, 1000, 400),
    st("Drive through the heels. Squeeze and hold 3 seconds.", { f: 1, y: 40, lean: -86, L: [31, 2, 8], R: [31, 2, 8], lk: [0.3, 1, 0], rk: [0.3, 1, 0], h: [40, 4, 2] }, 700, 2200),
    st("Lower with control.", { f: -7, y: 16, lean: -52, L: [31, 2, 8], R: [31, 2, 8], lk: [0.3, 1, 0], rk: [0.3, 1, 0], h: [34, -20, 2] }, 1200, 100),
  ]),
  v3a_fc2_2: broad(false),
  v3a_fc2_4: firstStep(false),
  v3a_ath1: fig(28, KB, [
    st("Bell on the floor beside one foot. Hinge back and grab it.", { f: -16, y: 40, lean: 58, L: [0, 2, 7], R: [0, 2, 7], lh: [-6, -42, 6], rh: [-14, -46, 3] }, 1200, 600),
    st("Push the floor away and stand. Don't lean.", { L: [0, 2, 7], R: [0, 2, 7], rh: [2, -45, 4] }, 1000, 700),
    st("Lower it and touch the floor.", { f: -16, y: 40, lean: 58, L: [0, 2, 7], R: [0, 2, 7], lh: [-6, -42, 6], rh: [-14, -46, 3] }, 1300, 200),
  ]),

  // ── Day 2 ──
  v3b_w1: fig(42, [{ kind: "band", a: "lh", b: "rh" }], [
    st("Plank with the arms locked. Let the chest sink between the shoulder blades.", { ...plank, lean: 76, ...palm(44) }, 900, 500),
    st("Push the floor away. Elbows stay straight.", { ...plank, lean: 70, ...palm(44) }, 900, 500),
    st("Then stand. Band at chest height, arms long.", { h: [44, -8, 0] }, 1200, 500),
    st("Pull the band apart to the chest.", { h: [12, -8, 44] }, 800, 700),
  ]),
  v3b_w2: fig(22, [{ kind: "bar", x: -36, y: 5, r: 9, len: 24 }], [
    st("Roller under the upper back, hands behind the head.", { y: 9, lean: -72, L: [32, 2, 7], R: [32, 2, 7], lk: [0, 1, 0], rk: [0, 1, 0], h: [-14, 8, -4], le: [0, 0.3, 1], re: [0, 0.3, 1] }, 1000, 600),
    st("Extend back over the roller.", { y: 9, lean: -88, L: [32, 2, 7], R: [32, 2, 7], lk: [0, 1, 0], rk: [0, 1, 0], h: [-14, 3, -4], le: [0, 0.3, 1], re: [0, 0.3, 1] }, 1200, 700),
    st("Turn the chest to one side, then the other.", { y: 9, lean: -76, twist: -40, L: [32, 2, 7], R: [32, 2, 7], lk: [0, 1, 0], rk: [0, 1, 0], h: [-14, 6, -4], le: [0, 0.3, 1], re: [0, 0.3, 1] }, 1100, 600),
  ], { turn: "chest" }),
  v3b_w7: fig(35, [{ kind: "pad", a: [-6, 26], b: [36, 60] }, ...DBS], [
    st("Chest on the incline bench, arms hanging, thumbs up.", { f: -12, y: 34, lean: 50, L: [-50, 7, 8], R: [-50, 7, 8], h: [0, -40, 2] }, 1000, 500),
    st("Y: raise both arms forward and up. Pause 2 seconds.", { f: -12, y: 34, lean: 50, L: [-50, 7, 8], R: [-50, 7, 8], h: [28, 24, 26] }, 1000, 1200),
    st("T: straight out to the sides. Pause 2 seconds.", { f: -12, y: 34, lean: 50, L: [-50, 7, 8], R: [-50, 7, 8], h: [0, 4, 45] }, 1100, 1200),
    st("W: elbows bent, pull them back and down. Pause.", { f: -12, y: 34, lean: 50, L: [-50, 7, 8], R: [-50, 7, 8], h: [14, 14, 22], le: [-1, 0, 0.5], re: [-1, 0, 0.5] }, 1100, 1200),
  ]),
  v3b_w6: fig(25, [{ kind: "box", x: -8, w: 34, h: 24, d: 44 }, ...DB], [
    st("Forearm on the thigh, palm down. Help the wrist up with the other hand.", { f: -8, y: 31, lean: 28, L: [24, 2, 8], R: [24, 2, 8], lk: [1, 1, 0], rk: [1, 1, 0], lh: [22, -28, -14], rh: [23, -30, -2] }, 900, 500),
    st("Lower it slowly for 3-4 seconds.", { f: -8, y: 31, lean: 28, L: [24, 2, 8], R: [24, 2, 8], lk: [1, 1, 0], rk: [1, 1, 0], lh: [10, -32, 0], rh: [24, -39, -2] }, 2200, 400),
    st("Then hold one end and turn slowly, palm up to palm down.", { f: -8, y: 31, lean: 28, L: [24, 2, 8], R: [24, 2, 8], lk: [1, 1, 0], rk: [1, 1, 0], lh: [10, -32, 0], rh: [24, -34, -2] }, 900, 900),
  ]),
  v3b_ca1: fig(18, [], [
    st("Low back flat. Arms up, knees over the hips.", { y: 8, lean: -86, L: [32, 40, 6], R: [32, 40, 6], lk: [-1, 1, 0], rk: [-1, 1, 0], h: [0, 45, 0] }, 1200, 500),
    st("Exhale. Reach one arm and the opposite leg long.", { y: 8, lean: -86, L: [32, 40, 6], R: [60, 12, 6], lk: [-1, 1, 0], rk: [-0.3, 1, 0], lh: [-44, 8, 0], rh: [0, 45, 0] }, 1700, 500),
    st("Return, then the other side.", { y: 8, lean: -86, L: [32, 40, 6], R: [32, 40, 6], lk: [-1, 1, 0], rk: [-1, 1, 0], h: [0, 45, 0] }, 1300, 200),
    st("Back stays glued to the floor.", { y: 8, lean: -86, R: [32, 40, 6], L: [60, 12, 6], rk: [-1, 1, 0], lk: [-0.3, 1, 0], rh: [-44, 8, 0], lh: [0, 45, 0] }, 1700, 500),
  ]),
  v3b_ca2: pallof({ y: 33, L: [-31, 3, 7], R: [-31, 3, 7], lk: [0.6, -1, 0], rk: [0.6, -1, 0] }, "Both knees down, tall. Hands at the chest."),
  // The next three are drawn from the saved video: instagram.com/p/DgTtVi6EiFe (slides 3, 5 and 1).
  ig_oh_lunge: fig(10, DB, [
    st("DB locked out overhead. Ribs down.", { rh: [0, 46, 0] }, 800, 500),
    st("Lunge forward. The other foot stays planted.", { f: 31, y: 37, L: [62, 2, 6], R: [0, 6, 6], rk: [0.4, -1, 0], rh: [0, 46, 0] }, 1000, 500),
    st("Push back to standing. DB stays over the shoulder.", { L: [10, 14, 6], rh: [0, 46, 0] }, 900, 200),
    st("Same leg goes back into a lunge.", { f: -31, y: 37, L: [-62, 6, 6], lk: [0.4, -1, 0], rh: [0, 46, 0] }, 1000, 500),
  ]),
  ig_sl_lift: fig(48, [cable([-84, 14, 12])], [
    st("Rope in both hands, side-on. Stand on the leg farther from the cable, other knee up.", { turn: 0, s: 5, y: 64, twist: -35, L: [0, 2, 9], R: [22, 32, 6], rk: [1, 1, 0], h: [22, -34, -9] }, 1200, 700),
    st("Pull up and across to above the far shoulder. Hips stay still.", { turn: 0, s: 5, y: 64, twist: 35, L: [0, 2, 9], R: [22, 32, 6], rk: [1, 1, 0], h: [32, 26, -9] }, 1100, 1100),
    st("Lower slowly. Stay on one leg.", { turn: 0, s: 5, y: 64, twist: -35, L: [0, 2, 9], R: [22, 32, 6], rk: [1, 1, 0], h: [22, -34, -9] }, 1700, 200),
  ], { turn: "floor", anchor: "low, at your side" }),
  ig_sl_squat: fig(38, [{ kind: "box", x: 2, w: 30, h: 22, d: 24 }, BALL], [
    st("One foot on a 12-inch box, the other hangs off the side. Ball at the chest.", { y: 86, L: [0, 24, 5], R: [7, 25, 18], h: CHEST }, 900, 600),
    st("Sit back slowly and press the ball out. Tap the floor, don't drop onto it.", { f: -17, y: 55, lean: 38, L: [0, 24, 5], R: [2, 3, 17], h: [44, -4, -8] }, 2200, 500),
    st("Drive up through the standing foot.", { y: 86, L: [0, 24, 5], R: [7, 25, 18], h: CHEST }, 1000, 300),
  ]),
  v3b_fc1_1: fig(30, [{ kind: "pad", a: [-62, 28], b: [14, 28] }, BARBELL], [
    st("Shoulder blades back, feet planted, bar over the chest.", { f: 6, y: 36, lean: -88, L: [28, 2, 12], R: [28, 2, 12], lk: [1, 1, 0], rk: [1, 1, 0], h: [4, 45, 8] }, 900, 500),
    st("Lower to the chest. Hold 3 seconds, no bounce.", { f: 6, y: 36, lean: -88, L: [28, 2, 12], R: [28, 2, 12], lk: [1, 1, 0], rk: [1, 1, 0], h: [14, 9, 9] }, 1400, 2000),
    st("Drive it up fast.", { f: 6, y: 36, lean: -88, L: [28, 2, 12], R: [28, 2, 12], lk: [1, 1, 0], rk: [1, 1, 0], h: [4, 45, 8] }, 450, 300),
  ]),
  v3b_fc1_2: fig(22, [], [
    st("Strong plank.", { ...plank, ...palm(44) }, 400, 500),
    st("Lower the chest to the floor.", { ...plank, f: 5, y: 16, lean: 87, ...palm(44) }, 800, 100),
    st("Explode up. Hands leave the floor.", { ...plank, y: 36, lean: 63, h: [2, -40, 0] }, 260, 40),
    st("Land with soft elbows and go again.", { ...plank, y: 28, lean: 76, ...palm(44) }, 260, 100),
  ]),
  v3b_fc1_3: fig(28, DB, [
    st("DB at the shoulder.", { L: [0, 2, 9], R: [0, 2, 9], lh: HIPS, rh: [12, 2, 3] }, 1000, 500),
    st("Dip the knees.", { y: 53, L: [0, 2, 9], R: [0, 2, 9], lh: HIPS, rh: [12, 2, 3] }, 350, 0),
    st("Drive the legs and punch it overhead.", { y: 68, L: [0, 5, 9], R: [0, 5, 9], lh: HIPS, rh: [0, 46, 0] }, 350, 700),
  ]),
  v3b_fc1_4: fig(25, [cable([-84, 94, -9], "lh"), cable([-84, 94, 9], "rh")], [
    st("Handles at the chest. Punch one hand out.", { y: 58, twist: 25, hipTwist: 10, L: [18, 2, 8], R: [-18, 5, 8], lh: [12, -14, 0], rh: [45, -6, -6] }, 260, 120),
    st("Switch hands, fast, like a boxing combo.", { y: 58, twist: -25, hipTwist: -5, L: [18, 2, 8], R: [-18, 5, 8], rh: [12, -14, 0], lh: [45, -6, -6] }, 260, 120),
  ], { anchor: "chest height, behind you" }),
  v3b_fc2_1: fig(30, [{ kind: "landmine", from: [92, 2, 0], to: "rh" }], [
    st("Bar end in one hand at chest height, feet staggered.", { y: 58, twist: -45, L: [16, 2, 9], R: [-16, 4, 9], lh: HIPS, rh: [34, -16, -6] }, 1000, 500),
    st("Turn the trunk and swing the bar across. Hips stay steady.", { y: 58, twist: 40, L: [16, 2, 9], R: [-16, 4, 9], lh: HIPS, rh: [34, -16, -8] }, 800, 500),
    st("Turn back under control.", { y: 58, twist: -45, L: [16, 2, 9], R: [-16, 4, 9], lh: HIPS, rh: [34, -16, -6] }, 1300, 200),
  ], { turn: "floor", anchor: "floor, straight ahead" }),
  v3b_fc2_2: fig(15, [{ kind: "wall", x: 80 }, BALL], [
    st("Side-on to the wall. Load the back hip, ball away from the wall.", { turn: 0, s: -7, y: 56, twist: -55, hipTwist: -25, L: [0, 2, 17], R: [0, 2, 17], h: [30, -12, -9] }, 900, 500),
    st("Turn hard, hips first.", { turn: 0, s: 4, y: 58, twist: 75, hipTwist: 55, L: [0, 2, 17], R: [0, 6, 17], h: [43, -4, -9] }, 280, 0),
    st("Slam it into the wall at chest height. Catch and reset.", { turn: 0, s: 4, y: 58, twist: 75, hipTwist: 55, L: [0, 2, 17], R: [0, 6, 17], h: [40, -4, -8] }, 160, 700, [71, 98, 6]),
  ], { turn: "floor" }),
  v3b_fc2_3: chop(700),
  v3b_fc4_1: fig(28, [{ kind: "box", x: -4, w: 30, h: 23, d: 40 }, { kind: "cable", from: [8, 158, 0], to: "both", post: false }, { kind: "barbell", at: "hands", plates: false }], [
    st("Thighs locked, arms straight, shoulders down.", { f: -4, y: 30, lean: -4, L: [24, 2, 8], R: [24, 2, 8], lk: [1, 1, 0], rk: [1, 1, 0], h: [10, 43, 14] }, 1400, 500),
    st("Pull the bar to the upper chest.", { f: -4, y: 30, lean: -14, L: [24, 2, 8], R: [24, 2, 8], lk: [1, 1, 0], rk: [1, 1, 0], h: [15, -4, 14] }, 800, 600),
    st("Lower for 2 seconds to straight arms.", { f: -4, y: 30, lean: -4, L: [24, 2, 8], R: [24, 2, 8], lk: [1, 1, 0], rk: [1, 1, 0], h: [10, 43, 14] }, 1500, 200),
  ], { anchor: "straight overhead" }),
  v3b_fc4_2: fig(20, [{ kind: "wall", x: 82 }, BALL], [
    st("Ball overhead. Rock back a little.", { y: 58, lean: -14, L: [14, 2, 8], R: [-14, 5, 8], h: [-6, 45, -8] }, 900, 500),
    st("Hips first, then throw it forward.", { f: 6, y: 60, lean: 14, L: [16, 2, 8], R: [-16, 8, 8], h: [34, 31, -8] }, 280, 0),
    st("Let it go hard. Reset.", { f: 8, y: 58, lean: 28, L: [16, 2, 8], R: [-16, 9, 8], h: [42, 0, -6] }, 200, 700, [73, 112, 0]),
  ]),
  fc5_fc_bandrow: fig(25, [cable([84, 94, 8], "rh")], [
    st("Split stance, arm long. Let the shoulder blade slide forward.", { y: 57, lean: 8, twist: 18, L: [20, 2, 7], R: [-20, 5, 7], lh: HIPS, rh: [45, -8, -4] }, 900, 500),
    st("Rip the elbow back to the ribs.", { y: 57, lean: 2, twist: -14, L: [20, 2, 7], R: [-20, 5, 7], lh: HIPS, rh: [4, -24, 3], re: [-1, 0, 0.2] }, 260, 400),
    st("Let the band pull it out again, slowly.", { y: 57, lean: 8, twist: 18, L: [20, 2, 7], R: [-20, 5, 7], lh: HIPS, rh: [45, -8, -4] }, 1000, 100),
  ], { anchor: "chest height, in front" }),
  v3b_fc4_4: fig(35, [cable([84, 116, 0], "lh"), cable([84, 116, 0], "rh")], [
    st("Arms long toward the anchor.", { L: [8, 2, 8], R: [-8, 2, 8], h: [45, 6, -6] }, 800, 400),
    st("Pull to the face, elbows high and wide.", { L: [8, 2, 8], R: [-8, 2, 8], h: [22, 6, 8], le: [-0.4, 0, 1], re: [-0.4, 0, 1] }, 350, 60),
    st("Turn the hands up and back.", { L: [8, 2, 8], R: [-8, 2, 8], h: [2, 23, 20], le: [-0.3, -0.8, 1], re: [-0.3, -0.8, 1] }, 300, 500),
  ], { anchor: "face height, in front" }),
  v3b_ath_rot: fig(40, [cable([84, 107, 34], "rh")], [
    st("Face the cable. Elbow at shoulder height, hand pointing at it.", { lh: HIPS, rh: [24, 0, 24], re: [-1, 0, 1] }, 1800, 600),
    st("Turn the forearm up and back for 2 seconds.", { lh: HIPS, rh: [0, 24, 24], re: [0, -1, 1] }, 1500, 900),
    st("Lower slowly. Last rep: hold 20 seconds halfway.", { lh: HIPS, rh: [17, 17, 24], re: [-0.6, -0.6, 1] }, 1200, 1400),
  ], { anchor: "shoulder height, in front" }),
  v3b_cd2: fig(15, [{ kind: "wall", x: 28 }, BALL], [
    st("Pin the ball between the wall and the back of the shoulder. Small slow rolls.", { turn: 0, y: 63, tilt: 7, twist: -35, L: [4, 2, 0], R: [4, 2, 14], lh: [18, -30, -4] }, 1000, 1200, [20, 104, -6]),
    st("Move it to the edge of the lat, below the armpit.", { turn: 0, tilt: 7, twist: -25, y: 64, L: [4, 2, 0], R: [4, 2, 14], lh: [16, 40, 2] }, 1200, 1200, [19, 92, -2]),
    st("Stop on a tender spot for 10-15 seconds and breathe.", { turn: 0, tilt: 7, twist: -25, y: 60, L: [4, 2, 0], R: [4, 2, 14], lh: [16, 40, 2] }, 1000, 1200, [19, 90, -2]),
  ]),

  // ── Day 3 ──
  v3c_w1: fig(25, [{ kind: "wall", x: 44 }], [
    st("Half-kneel at a wall, front foot flat.", { ...kneelR, L: [-33, 3, 6], lk: [0.6, -1, 0], R: [22, 2, 6], rk: [0.6, 1, 0], ...palm(42, 76) }, 900, 500),
    st("Rock the knee past the toes. Heel stays down.", { f: 10, y: 30, L: [-33, 3, 6], lk: [0.6, -1, 0], R: [22, 2, 6], rk: [0.6, 1, 0], ...palm(42, 76) }, 900, 700),
    st("Then stand and lift the toes, heels planted.", { toes: 7, ...palm(40, 92) }, 1200, 900),
  ]),
  v3c_w2: fig(20, [], [
    st("Deep lunge. Breathe and let the back hip open.", { y: 30, lean: 6, L: [-46, 4, 6], lk: [0.4, -1, 0], R: [28, 2, 7], h: [14, -40, 0] }, 1300, 1400),
    st("Sit into 90/90: one shin in front, one out to the side.", { turn: 0, y: 9, lean: -14, L: [38, 3, -8], lk: [0.2, 0, 1], R: [-24, 3, 38], rk: [0.8, 0, 0.6], h: [-16, -42, 12] }, 1500, 900),
    st("Lift both knees and turn across.", { turn: 0, y: 9, lean: -20, L: [28, 2, 18], R: [28, 2, 18], lk: [0, 1, 0], rk: [0, 1, 0], h: [-16, -42, 12] }, 900, 0),
    st("Lower to the other side. Don't push with the hands.", { turn: 0, y: 9, lean: -14, R: [38, 3, -8], rk: [0.2, 0, 1], L: [-24, 3, 38], lk: [0.8, 0, 0.6], h: [-16, -42, 12] }, 900, 900),
  ]),
  v3a_w3: fig(12, [], [
    st("Both feet on sliders.", { turn: 0, h: CHEST }, 900, 400),
    st("Bend one knee and slide the other foot straight out.", slide(true), 1300, 400),
    st("Pull it back in with the inner thigh.", { turn: 0, h: CHEST }, 1300, 200),
    st("Switch sides every rep.", slide(false), 1300, 400),
  ]),
  v3c_ca4: copenhagen(true),
  v3c_ca2: pallof({ L: [0, 2, 10], R: [0, 2, 10] }, "Stand tall, side-on. Hands at the chest.", 2800),
  v3c_fc1_1: fig(35, [{ kind: "barbell", at: "neck" }], [
    st("Bar on the upper back, feet just wider than the shoulders.", { L: [0, 2, 12], R: [0, 2, 12], h: [-3, -3, 9] }, 900, 500),
    st("Brace and sit down until the thighs are parallel.", { ...squatDown, h: [-3, -3, 9] }, 1400, 200),
    st("Drive up hard.", { L: [0, 2, 12], R: [0, 2, 12], h: [-3, -3, 9] }, 700, 300),
  ]),
  v3c_fc1_2: broad(false, [], [
    st("Right away, jump straight up and reach.", { x: 34, y: 78, L: [0, 15, 7], R: [0, 15, 7], h: [18, 32, 0] }, 330, 60),
    st("Land soft and walk back.", { ...land, x: 34 }, 330, 900),
  ]),
  v3a_fc2_3: fig(28, DBS, [
    st("Light DBs. Quick dip to a quarter squat.", { f: -9, y: 48, lean: 25, L: [0, 2, 8], R: [0, 2, 8] }, 500, 250),
    st("Jump as high as you can.", { y: 86, L: [0, 25, 7], R: [0, 25, 7] }, 330, 40),
    st("Land soft and reset.", { f: -9, y: 47, lean: 26, L: [0, 2, 8], R: [0, 2, 8] }, 330, 600),
  ]),
  v3c_fc1_4: pogo(),
  v3c_fc4_1: fig(25, [{ kind: "pad", a: [-60, 24], b: [-36, 24] }, ...DBS], [
    st("Back foot on the bench, heavy DBs at your sides.", { f: 2, y: 58, L: [-44, 28, 6], lk: [0.7, -1, 0], R: [12, 2, 6] }, 900, 500),
    st("Lower straight down. Front shin stays near vertical.", { f: -4, y: 33, lean: 16, L: [-44, 28, 6], lk: [0.3, -1, 0], R: [12, 2, 6], h: [0, -44, 3] }, 1300, 300),
    st("Drive through the front heel.", { f: 2, y: 58, L: [-44, 28, 6], lk: [0.7, -1, 0], R: [12, 2, 6] }, 900, 200),
  ]),
  v3c_fc4_2: sideways([], ["Load the outside leg.", "Bound sideways as far as you can.", "Stick it on the outside leg. Hold 2 full seconds.", "Then back the other way."], 1900, 340),
  v3c_fc4_3: sideways(DBS, ["Light DBs. Push off one leg.", "Leap sideways.", "Land on the other leg, trail leg behind. Hold a beat.", "Leap back."], 700, 340),
  v3c_fc4_4: sideways([], ["Stay low and quick.", "Hop side to side.", "No pause on the landing.", "Short, fast contacts."], 60, 230),
  v3c_fc2_2: fig(12, [], [
    st("Wide stance. Sit deep over one leg, other leg straight.", { turn: 0, s: -22, y: 27, lean: 34, L: [0, 2, 38], R: [0, 2, 36], h: CHEST }, 1100, 400),
    st("Drive back to the center.", { turn: 0, y: 47, lean: 22, L: [0, 2, 37], R: [0, 2, 37], h: BACK }, 500, 0),
    st("Small jump straight up.", { turn: 0, y: 76, L: [0, 20, 28], R: [0, 20, 28], h: [28, 16, 0] }, 300, 0),
    st("Land soft and wide, then go to the other side.", { turn: 0, y: 46, lean: 24, L: [0, 2, 37], R: [0, 2, 37], h: CHEST }, 300, 500),
  ]),
  v3c_fc2_3: sideways([cable([-90, 40, 0], "hip")], ["Band around the waist. Load the leg nearest the anchor.", "Bound away against the band.", "Stick the landing for half a beat.", "Bound back and control the pull."], 450, 340, { anchor: "low, at your side" }),
  v3c_fc2_4: fig(12, [{ kind: "box", x: -48, w: 32, h: 18, d: 40 }], [
    st("Stand on the edge of a low box, side-on.", { turn: 0, x: -46, y: 80, L: [0, 20, 6], R: [0, 20, 6], h: [10, -36, 6] }, 1000, 600),
    st("Step off sideways. Don't hop.", { turn: 0, x: -20, y: 66, lean: 10, L: [0, 10, 12], R: [0, 20, 16], h: [14, -30, 8] }, 340, 0),
    st("Land on the outside leg.", { turn: 0, x: -4, y: 48, lean: 28, L: [2, 2, 2], R: [-20, 20, 0], h: BACK }, 230, 0),
    st("Bound sideways right away.", { turn: 0, x: 22, y: 64, lean: 14, L: [0, 16, 20], R: [0, 14, 22], h: [22, -14, 4] }, 280, 0),
    st("Stick it on the other leg.", { turn: 0, x: 44, y: 48, lean: 28, R: [2, 2, -4], L: [-24, 20, 4], h: READY }, 300, 1100),
  ]),
  v3c_ath5: fig(25, [], [
    st("Long split stance, back heel up.", { y: 52, L: [-34, 7, 6], R: [26, 2, 6], h: HIPS }, 1000, 500),
    st("Lower into the stretch. Hold 30 seconds, breathing.", { f: -2, y: 30, L: [-46, 7, 6], lk: [0.3, -1, 0], R: [26, 2, 6], h: HIPS }, 1500, 2600),
    st("Rise and switch legs.", { y: 52, L: [-34, 7, 6], R: [26, 2, 6], h: HIPS }, 1200, 200),
  ]),

  // ── Day 4 ──
  v3b_w4: fig(25, [cable([-84, 10, 0])], [
    st("Face away. Rope between the legs, cable tight.", { L: [0, 2, 13], R: [0, 2, 13], h: [6, -44, -9] }, 900, 500),
    st("Hinge back with long arms, hands through the legs.", { ...hinge, L: [0, 2, 13], R: [0, 2, 13], h: [-34, -31, -9] }, 1300, 400),
    st("Drive the hips forward and squeeze.", { L: [0, 2, 13], R: [0, 2, 13], h: [6, -44, -9] }, 800, 600),
  ], { anchor: "low, behind you" }),
  v3a_ca6: fig(22, DBS, [
    st("Hands on two DBs, feet wide, body in one line.", { ...plank, L: [-54, 7, 15], R: [-54, 7, 15], ...palm(44, 5) }, 900, 500),
    st("Row one DB to the ribs. Hips don't twist.", { ...plank, L: [-54, 7, 15], R: [-54, 7, 15], lh: { at: [44, 5, -12] }, rh: [-14, -14, 2], re: [-1, 1, 0] }, 800, 600),
    st("Lower with control and switch.", { ...plank, L: [-54, 7, 15], R: [-54, 7, 15], ...palm(44, 5) }, 1000, 100),
    st("Other side.", { ...plank, L: [-54, 7, 15], R: [-54, 7, 15], rh: { at: [44, 5, 12] }, lh: [-14, -14, 2], le: [-1, 1, 0] }, 800, 600),
  ]),
  fc5_c_march: fig(25, KB, [
    st("Heavy bell in one hand. Lift one knee and pause 1 second.", { L: [22, 32, 6], lk: [1, 1, 0] }, 800, 900),
    st("Put it down quietly.", stand, 700, 100),
    st("Lift the other knee. Don't lean.", { R: [22, 32, 6], rk: [1, 1, 0] }, 800, 900),
    st("Down again, slow.", stand, 700, 100),
  ]),
  v3a_fc4_1: fig(28, [BARBELL], [
    st("Hinge to 45°, flat back, bar under the chest.", { f: -14, y: 52, lean: 52, L: [0, 2, 8], R: [0, 2, 8], h: [-2, -45, 4] }, 1000, 500),
    st("Row to the lower ribs and squeeze.", { f: -14, y: 52, lean: 52, L: [0, 2, 8], R: [0, 2, 8], h: [-17, -20, 5], le: [-1, 0.6, 0.3], re: [-1, 0.6, 0.3] }, 700, 600),
    st("Lower it. Torso stays still.", { f: -14, y: 52, lean: 52, L: [0, 2, 8], R: [0, 2, 8], h: [-2, -45, 4] }, 1100, 100),
  ]),
  v3a_fc4_2: fig(22, [BALL], [
    st("Reach tall with the ball overhead.", { y: 67, L: [0, 8, 8], R: [0, 8, 8], h: [4, 40, -8] }, 800, 400),
    st("Slam it down, hips and ribs driving.", { f: -14, y: 46, lean: 56, L: [0, 2, 9], R: [0, 2, 9], h: [8, -42, -8] }, 260, 0),
    st("Pick it up under control.", { f: -14, y: 42, lean: 60, L: [0, 2, 9], R: [0, 2, 9], h: [4, -45, -8] }, 180, 700, [32, 9, 0]),
  ]),
  fc5_fc_deadstop: fig(25, [{ kind: "pad", a: [26, 27], b: [74, 27] }, ...DB], [
    st("One hand on the bench. DB rests on the floor.", { f: -14, y: 47, lean: 80, L: [2, 2, 8], R: [-26, 2, 8], lh: { at: [40, 31, -12] }, rh: [0, -47, 0] }, 800, 700),
    st("Brace and rip it to your hip.", { f: -14, y: 47, lean: 80, L: [2, 2, 8], R: [-26, 2, 8], lh: { at: [40, 31, -12] }, rh: [-24, -10, 2], re: [-1, 1, 0] }, 260, 350),
    st("Lower it and let it settle.", { f: -14, y: 47, lean: 80, L: [2, 2, 8], R: [-26, 2, 8], lh: { at: [40, 31, -12] }, rh: [0, -47, 0] }, 1000, 300),
  ]),
  v3a_fc4_4: fig(22, [cable([84, 138, 0])], [
    st("Arms straight, hands high.", { f: -6, y: 60, lean: 16, L: [0, 2, 8], R: [0, 2, 8], h: [38, 26, -7] }, 900, 400),
    st("Snap the band down to the hips. Elbows stay straight.", { f: -6, y: 60, lean: 16, L: [0, 2, 8], R: [0, 2, 8], h: [-6, -45, -4] }, 240, 400),
    st("Let it rise slowly.", { f: -6, y: 60, lean: 16, L: [0, 2, 8], R: [0, 2, 8], h: [38, 26, -7] }, 1000, 100),
  ], { anchor: "high, in front" }),
  fc5_fc_lmpress: fig(28, [{ kind: "landmine", from: [96, 2, 10], to: "rh" }], [
    st("Kneel on the pressing side. Bar end at the shoulder.", { ...kneelR, lh: HIPS, rh: [13, -3, 0] }, 1000, 500),
    st("Press up and forward. Reach at the top.", { ...kneelR, lean: 5, lh: HIPS, rh: [36, 30, -2] }, 900, 700),
    st("Lower for 2-3 seconds.", { ...kneelR, lh: HIPS, rh: [13, -3, 0] }, 1700, 100),
  ], { anchor: "floor, straight ahead" }),
  fc5_fc_chestpass: fig(20, [{ kind: "wall", x: 82 }, BALL], [
    st("Face the wall, ball at the chest. Dip a little.", { x: -14, f: -5, y: 53, lean: 12, L: [0, 2, 9], R: [0, 2, 9], h: [15, -13, -8] }, 800, 500),
    st("Drive through the floor and throw it hard.", { x: -14, y: 62, lean: 8, L: [0, 4, 9], R: [0, 4, 9], h: [46, -2, -8] }, 230, 0),
    st("Into the wall. Catch it and reset.", { x: -14, y: 61, lean: 8, L: [0, 2, 9], R: [0, 2, 9], h: [42, -4, -6] }, 170, 700, [73, 104, 0]),
  ]),
  fc5_fc_lmpush: fig(28, [{ kind: "landmine", from: [96, 2, 10], to: "rh" }], [
    st("Split stance, bar end at the shoulder.", { y: 57, L: [18, 2, 7], R: [-18, 5, 7], lh: HIPS, rh: [13, -3, 0] }, 900, 500),
    st("Dip through both legs.", { y: 49, L: [18, 2, 7], R: [-18, 5, 7], lh: HIPS, rh: [13, -3, 0] }, 320, 0),
    st("Drive up and punch the bar. Both feet stay down.", { f: 3, y: 59, lean: 7, L: [18, 2, 7], R: [-18, 6, 7], lh: HIPS, rh: [35, 31, -2] }, 300, 600),
  ], { anchor: "floor, straight ahead" }),
  fc5_fc_ohpull: fig(28, [cable([-84, 134, 12], "rh")], [
    st("Hand up by the ear, like the top of a serve.", { y: 58, twist: -35, L: [18, 2, 7], R: [-18, 5, 7], lh: [20, -20, 0], rh: [-6, 22, 10], re: [0.2, -0.6, 1] }, 1100, 500),
    st("Turn the chest first. The arm follows, up and over.", { y: 58, lean: 8, twist: 10, L: [18, 2, 7], R: [-18, 6, 7], lh: [10, -28, 2], rh: [24, 38, 2] }, 300, 0),
    st("Finish down across the body.", { f: 4, y: 56, lean: 24, twist: 35, L: [18, 2, 7], R: [-18, 8, 7], lh: [4, -30, 4], rh: [28, -30, -14] }, 260, 500),
  ], { turn: "floor", anchor: "above your head, behind you" }),
  fc5_fc_lift: fig(12, [cable([-84, 10, 10])], [
    st("Side-on. Squat a little toward the stack, hands low.", { turn: 0, s: -8, y: 46, lean: 18, twist: -45, hipTwist: -25, L: [0, 2, 17], R: [0, 2, 17], h: [18, -40, -9] }, 1300, 500),
    st("Push through the inside leg and turn. Handle finishes above the far shoulder.", { turn: 0, s: 6, y: 60, twist: 45, hipTwist: 40, L: [0, 2, 15], R: [0, 6, 15], h: [30, 28, -9] }, 1000, 700),
    st("Lower for 2-3 seconds.", { turn: 0, s: -8, y: 46, lean: 18, twist: -45, hipTwist: -25, L: [0, 2, 17], R: [0, 2, 17], h: [18, -40, -9] }, 1800, 100),
  ], { turn: "floor", anchor: "low, at your side" }),
  fc5_fc_bandchop: chop(300),
  v3b_ath2: fig(22, [{ kind: "pad", a: [-8, 32], b: [14, 54] }, BALL], [
    st("Pads at the hip crease, ankles locked, ball at the chest.", { f: 0, y: 52, lean: 45, L: [-42, 9, 6], R: [-42, 9, 6], h: [-1, -18, -8] }, 1000, 500),
    st("Hinge down with a flat back to a gentle stretch.", { f: 0, y: 52, lean: 118, L: [-42, 9, 6], R: [-42, 9, 6], h: [-18, -4, -8] }, 1500, 400),
    st("Squeeze the glutes up to a straight line. No higher.", { f: 0, y: 52, lean: 45, L: [-42, 9, 6], R: [-42, 9, 6], h: [-1, -18, -8] }, 1100, 500),
  ]),
  v3a_ath_calf: fig(25, [{ kind: "box", x: 12, w: 26, h: 14, d: 40 }, { kind: "post", x: 34, z: -14 }, ...DB], [
    st("Balls of both feet on the edge, one hand on the rack. Heels drop to a full stretch.", { f: 0, y: 75, L: [-6, 12, 7], R: [-6, 12, 7], toes: 5, lh: { at: [34, 96, -14] } }, 1800, 500),
    st("Rise up, knees straight. Pause at the top.", { f: 2, y: 87, L: [-3, 24, 7], R: [-3, 24, 7], toes: -7, lh: { at: [34, 100, -14] } }, 1300, 900),
  ]),

  // ── Day 5 ──
  v3b_w5: fig(25, [{ kind: "dome", x: 22 }], [
    st("On the floor: 10 slow calf raises, both feet.", { x: -26, y: 72, L: [0, 9, 6], R: [0, 9, 6], h: HIPS }, 900, 600),
    st("Lower slowly.", { x: -26, h: HIPS }, 1100, 200),
    st("Then stand on the Bosu on one leg. Hold 20-30 seconds.", { x: 22, y: 73, L: [10, 32, 6], R: [0, 15, 1], h: [8, -26, 26] }, 1200, 2200),
  ]),
  fc5_w_sidesteps: fig(12, [{ kind: "band", a: "lk", b: "rk" }], [
    st("Quarter squat, band tight.", { turn: 0, s: -12, f: -5, y: 51, lean: 24, L: [0, 2, -3], R: [0, 2, 21], h: CHEST }, 900, 400),
    st("Step out with the lead foot.", { turn: 0, f: -5, y: 50, lean: 24, L: [0, 2, 21], R: [0, 2, 21], h: CHEST }, 600, 200),
    st("Follow slowly. Keep tension on the band.", { turn: 0, s: 12, f: -5, y: 51, lean: 24, L: [0, 2, 21], R: [0, 2, -3], h: CHEST }, 900, 400),
  ]),
  v3b_fc5_1: fig(25, DBS, [
    st("Heavy DBs at your sides.", stand, 900, 500),
    st("Step back into a long lunge, knee just above the floor.", { f: -14, y: 34, lean: 12, L: [-52, 7, 6], lk: [0.4, -1, 0], R: [8, 2, 6], h: [0, -44, 3] }, 1200, 400),
    st("Drive through the front heel to come back.", stand, 900, 200),
  ]),
  v3b_fc5_3: broad(true, DB),
  v3b_fc5_4: fig(20, [{ kind: "box", x: -34, w: 34, h: 28, d: 44 }], [
    st("Stand on the box.", { x: -34, y: 90, L: [4, 30, 6], R: [4, 30, 6] }, 1000, 600),
    st("Step off. Don't jump.", { x: -4, y: 78, L: [8, 16, 6], R: [-12, 28, 6], h: [6, -36, 10] }, 380, 0),
    st("Land on both feet in a quarter squat and freeze.", { ...land, x: 20 }, 260, 1900),
  ]),
  v3b_fc3_1: fig(12, [{ kind: "box", x: 20, w: 34, h: 24, d: 40 }, ...DBS], [
    st("Side-on, near foot on the block.", { turn: 0, s: -2, y: 58, lean: 10, L: [0, 26, 16], R: [0, 2, 12] }, 900, 500),
    st("Drive through that leg to stand tall. Trail leg stays off.", { turn: 0, s: 12, y: 86, L: [0, 26, 16], R: [0, 30, 6] }, 900, 700),
    st("Lower under control.", { turn: 0, s: -2, y: 58, lean: 10, L: [0, 26, 16], R: [0, 2, 12] }, 1300, 100),
  ]),
  v3b_fc3_2: sideways([], ["Load the outside leg.", "Bound sideways as far as you can.", "Stick it on the outside leg. Hold 2 full seconds.", "Then back the other way."], 1900, 340),
  v3b_fc3_3: fig(12, [{ kind: "wall", x: 84 }, BALL], [
    st("Ball low in front of the thighs.", { turn: 0, h: [10, -43, -8] }, 900, 400),
    st("Step wide into a lateral lunge, hips back.", { turn: 0, s: -20, y: 38, lean: 36, L: [0, 2, 26], R: [0, 2, 36], h: [8, -44, -8] }, 800, 200),
    st("Drive off that leg and scoop up across the body.", { turn: 0, s: 4, y: 60, twist: 60, hipTwist: 45, L: [0, 2, 20], R: [0, 6, 16], h: [36, 6, -9] }, 380, 0),
    st("Let it go into the wall. Reset.", { turn: 0, s: 6, y: 60, twist: 70, hipTwist: 50, L: [0, 2, 20], R: [0, 7, 16], h: [38, 20, -8] }, 180, 700, [74, 116, 4]),
  ], { turn: "floor" }),
  v3b_fc3_4: firstStep(true),
  v3c_fc3_1: fig(22, [{ kind: "box", x: 14, w: 34, h: 24, d: 40 }, ...DBS], [
    st("Heavy DBs, lead foot on the box.", { y: 58, lean: 14, L: [-16, 4, 6], R: [12, 26, 6] }, 900, 500),
    st("Drive up tall and punch the other knee to hip height. Pause.", { f: 12, y: 86, L: [34, 58, 6], lk: [1, 1, 0], R: [12, 26, 6] }, 750, 1000),
    st("Step down under control.", { y: 58, lean: 14, L: [-16, 4, 6], R: [12, 26, 6] }, 1200, 100),
  ]),
  v3c_fc3_2: fig(20, [{ kind: "box", x: 30, w: 38, h: 16, d: 44 }], [
    st("Stand on one leg. Load it, arms back.", { ...load, x: -28, y: 48, L: [-22, 20, 6] }, 900, 500),
    st("Jump off that leg.", { x: 4, y: 80, lean: 14, L: [14, 38, 6], R: [-2, 30, 6], h: [32, 14, 0] }, 320, 0),
    st("Land on the same leg. Hold 2 seconds, then step down.", { ...land, x: 28, y: 65, L: [-20, 38, 6], R: [2, 18, 4] }, 280, 1900),
  ]),
  v3c_fc3_3: fig(25, [], [
    st("Stand tall, hands at the chest.", { h: CHEST }, 900, 400),
    st("Step back into a lunge and turn toward the front leg.", { f: -14, y: 35, lean: 8, twist: -45, L: [-52, 7, 6], lk: [0.4, -1, 0], R: [8, 2, 6], h: CHEST }, 1000, 500),
    st("Drive up and hop off the front leg.", { f: 4, y: 76, L: [22, 42, 6], lk: [1, 1, 0], R: [6, 16, 6], h: [22, 0, -4] }, 420, 0),
    st("Land on it and stick for 1 second.", { f: -4, y: 51, lean: 26, L: [-20, 20, 6], R: [6, 2, 4], h: READY }, 300, 1100),
  ], { turn: "floor" }),
  v3a_fc3_4: fig(18, [{ kind: "line", x: 0 }], [
    st("Feet together beside the line.", { turn: 0, x: -14, y: 58, lean: 8, L: [0, 5, 4], R: [0, 5, 4], h: [12, -28, 8] }, 170, 60),
    st("Quick, low hops over it.", { turn: 0, y: 65, lean: 8, L: [0, 15, 4], R: [0, 15, 4], h: [12, -28, 8] }, 140, 0),
    st("Both feet, short quiet contacts.", { turn: 0, x: 14, y: 58, lean: 8, L: [0, 5, 4], R: [0, 5, 4], h: [12, -28, 8] }, 140, 60),
    st("Straight back over. 10 seconds.", { turn: 0, y: 65, lean: 8, L: [0, 15, 4], R: [0, 15, 4], h: [12, -28, 8] }, 140, 0),
  ]),
  v3b_ath3: fig(15, [cable([-84, 8, 6], "lf")], [
    st("Cuffed ankle farthest from the stack. Stand tall.", { turn: 0, R: [0, 2, 4], L: [6, 4, 4], h: HIPS }, 900, 500),
    st("Sweep the leg out to the side, then return slowly.", { turn: 0, tilt: -4, R: [0, 2, 4], L: [4, 20, 44], h: HIPS }, 900, 700),
    st("Turn around. Same leg, now nearest the stack.", { turn: 180, R: [0, 2, 4], L: [6, 12, 34], h: HIPS }, 1400, 500),
    st("Sweep it across in front of the standing leg.", { turn: 180, R: [0, 2, 4], L: [18, 10, -18], h: HIPS }, 900, 700),
  ], { anchor: "low, at your side" }),
};
