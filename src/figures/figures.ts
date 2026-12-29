import type { Pose, V3 } from "./rig";
import { MOVES } from "./moves";
import { SOLID } from "./solid";

export type Prop =
  | { kind: "kb"; at: "lh" | "rh" | "both" }
  | { kind: "db"; at: "lh" | "rh" }
  | { kind: "ball" | "bag" }
  | { kind: "cable"; from: V3; to: "lh" | "rh" | "both" | "hip" | "lf"; post?: boolean }
  | { kind: "landmine"; from: V3; to: "lh" | "rh" | "both" }
  | { kind: "bar"; x: number; y: number; r?: number; len?: number }
  | { kind: "barbell"; at: "hands" | "neck" | "hip"; plates?: boolean }
  | { kind: "band"; a: "lf" | "rf" | "lk" | "lh"; b: "neck" | "rk" | "rh" }
  | { kind: "pad"; a: [number, number]; b: [number, number] }
  | { kind: "post"; x: number; z: number }
  | { kind: "dome" | "line"; x: number }
  | { kind: "box"; x: number; w: number; h: number; d: number }
  | { kind: "wall"; x: number };

export type Step = {
  say: string;
  pose: Pose;
  /** ms to get into this pose, then ms to stay there. */
  move: number;
  hold: number;
  /** Ball position once it leaves the hands. */
  ball?: V3;
};

export type Figure = {
  /** Starting camera angle in degrees. The user can drag to spin from there. */
  spin: number;
  /** Show where the chest points: an arrow on the floor, or on the chest for lying moves. */
  turn?: "floor" | "chest";
  /** Where the cable, band or landmine is fixed. Shown on the figure. */
  anchor?: string;
  props: Prop[];
  steps: Step[];
};

// ── Shared poses ──
const kneelR = { rf: [-8, 3, -31] as V3, rk: [0, -1, 0.6] as V3 };

const wmBase = { ...kneelR, hipTurn: 0, chestTurn: 0, lf: [42, 2, 6] as V3, lk: [0.3, 1, 0.6] as V3 };
const wmTall: Pose = { ...wmBase, hip: [0, 33, 0], neck: [0, 79, 0], lh: [15, 125, 0], rh: [-24, 38, 4] };
const wmMid: Pose = { ...wmBase, hip: [6, 32, -2], neck: [-20, 70, 2], lh: [-9, 122, 2], rh: [-30, 21, 8] };
const wmLow: Pose = { ...wmBase, hip: [7, 32, -2], neck: [-33, 53, 6], lh: [-26, 108, 9], rh: [-20, 3, 10] };

const sideStand: Pose = {
  hipTurn: 0, chestTurn: 0, hip: [0, 62, 0], neck: [0, 108, 0], lh: [19, 63, 4], rh: [-19, 63, 4], lf: [6, 2, 0], rf: [-6, 2, 0],
};

const kneeDrive: Pose = {
  hipTurn: 90, chestTurn: 50, hip: [20, 63, 0], neck: [18, 109, 0], rh: [12, 80, 14], re: [-1, 0, 0.2], lh: [40, 90, -10],
  lf: [22, 2, -6], rf: [46, 30, 6], rk: [1, 1, 0],
};
const rowKneel: Pose = {
  hipTurn: 0, chestTurn: 50, hip: [0, 33, -4], neck: [4, 79, 0], rh: [34, 54, 19], lh: [22, 44, -14],
  lf: [8, 2, 28], lk: [0, 1, 1], rf: [-8, 3, -36], rk: [0, -1, 0.6],
};
const rowStand: Pose = {
  hipTurn: 90, chestTurn: 125, hip: [4, 62, 0], neck: [8, 108, 0], rh: [54, 94, 8], lh: [14, 64, -14], lf: [20, 2, -6], rf: [-18, 6, 6],
};

// Under a bar, feet on the floor, right hand fixed overhead.
const plane = {
  hipTurn: 0, chestTurn: 0, rh: [26, 93.9, -11] as V3, lf: [-56, 2, 8] as V3, rf: [-56, 2, -8] as V3,
  lk: [0, 1, 0] as V3, rk: [0, 1, 0] as V3, lt: -90, rt: -90, le: [-0.6, -0.4, 1] as V3,
};

const swingBack: Pose = {
  hipTurn: -25, chestTurn: -45, hip: [-8, 57, 0], neck: [-13, 102, 5], lh: [-27, 64, 20], rh: [-32, 64, 16], lf: [14, 2, 0], rf: [-16, 2, 0], lt: 0, rt: -10,
};

const split = { lf: [8, 2, 22] as V3, rf: [-8, 6, -26] as V3 };
const lunge = { ...split, hipTurn: 0, hip: [0, 45, 0] as V3, neck: [0, 91, 2] as V3 };

const throwBase = { ...kneelR, hipTurn: 0, hip: [0, 33, 0] as V3, lf: [10, 2, 30] as V3, lk: [0, 1, 0.6] as V3 };
const throwEnd: Pose = { ...throwBase, chestTurn: 80, hipTurn: 25, neck: [-1, 79, -4], lh: [33, 100, -6], rh: [31, 100, 4] };

const serve = {
  hipTurn: 90, chestTurn: 90, hip: [-6, 33, 0] as V3, neck: [-5, 79, 0] as V3, lh: [2, 40, -14] as V3,
  lf: [26, 2, -6] as V3, lk: [1, 1, 0] as V3, rf: [-38, 3, 6] as V3, rk: [0.6, -1, 0] as V3, re: [0, -1, 1] as V3,
};
const serveUp: Pose = { ...serve, rh: [-4, 103, 35] };
const servePull: Pose = { ...serve, rh: [14, 97, 34] };

const ballTall: Pose = { ...split, hipTurn: 0, chestTurn: 0, hip: [0, 56, 0], neck: [0, 102, 0], lh: [7, 84, 18], rh: [-7, 84, 18] };
const curtsyTall: Pose = {
  hipTurn: 0, chestTurn: 0, hip: [0, 62, -26], neck: [0, 108, -26], lh: [4, 90, -10], rh: [-4, 90, -10], lf: [6, 2, -26], rf: [-6, 2, -26],
};

const wallSit = {
  hipTurn: 90, chestTurn: 90, hip: [-14, 40, 0] as V3, neck: [-14, 86, 0] as V3, lh: [-8, 46, -14] as V3, rh: [-8, 46, 14] as V3,
  le: [0, -0.2, -1] as V3, re: [0, -0.2, 1] as V3, lf: [17, 2, -6] as V3, lk: [1, 1, 0] as V3, rk: [1, 1, 0] as V3,
};
const calfBase = { hipTurn: 90, chestTurn: 90, lh: [37, 92, -10] as V3, rh: [37, 92, 10] as V3 };
const calfDown: Pose = { ...calfBase, hip: [-4, 53, 0], neck: [0, 99, 0], lf: [-2, 2, -6], rf: [-2, 2, 6] };
const calfUp: Pose = { ...calfBase, hip: [-2, 60, 0], neck: [2, 106, 0], lf: [0, 9, -6], rf: [0, 9, 6] };

/** Keyed by exercise id. */
export const FIGURES: Record<string, Figure> = {
  ...MOVES,
  // Stick versions, for a device that can't draw the solid body.
  ...Object.fromEntries(Object.entries(SOLID).map(([id, m]) => [id, m.fig])),

  // ── Already in the plan ──
  v3a_ca5: {
    spin: 15,
    props: [{ kind: "kb", at: "lh" }],
    steps: [
      { say: "Kneel tall. Bell locked out overhead.", pose: wmTall, move: 900, hold: 900 },
      { say: "Push the hips toward the bell side.", pose: wmMid, move: 900, hold: 500 },
      { say: "Slide the free hand to the floor. Bell arm stays vertical.", pose: wmLow, move: 900, hold: 1100 },
      { say: "Reverse it and come back up tall.", pose: wmTall, move: 1400, hold: 500 },
    ],
  },
  v3a_ath2: {
    spin: 20,
    props: [{ kind: "db", at: "lh" }],
    steps: [
      { say: "Stand on one leg, soft knee.", pose: sideStand, move: 800, hold: 700 },
      { say: "Lift the other leg straight out to the side.", pose: { ...sideStand, hip: [2, 62, 0], neck: [2, 108, 0], lh: [21, 63, 4], rh: [-17, 63, 4], rf: [-44, 20, 0] }, move: 800, hold: 500 },
      { say: "Hinge sideways over the standing leg.", pose: { ...sideStand, hip: [-4, 55, -3], neck: [36, 77, 0], lh: [42, 22, 2], rh: [-4, 64, 6], rf: [-70, 38, -2] }, move: 1100, hold: 1000 },
      { say: "Stand back up.", pose: sideStand, move: 1100, hold: 400 },
    ],
  },
  v3b_ath1b: {
    spin: 15,
    turn: "floor",
    anchor: "low, at your side",
    props: [{ kind: "cable", from: [84, 12, 14], to: "rh" }],
    steps: [
      { say: "Half-kneel side-on, inside leg forward. Far hand reaches across to the cable.", pose: rowKneel, move: 1100, hold: 800 },
      { say: "Row and turn away from the cable as you stand up.", pose: { hipTurn: 0, chestTurn: 0, hip: [0, 57, 6], neck: [0, 103, 8], rh: [-2, 82, 24], lh: [20, 66, 12], lf: [6, 2, 24], rf: [-8, 8, -22] }, move: 500, hold: 60 },
      { say: "Finish tall: handle at the far ribs, back knee up to hip height.", pose: { hipTurn: 0, chestTurn: -35, hip: [2, 63, 20], neck: [0, 109, 20], rh: [-16, 80, 28], re: [-1, 0, -0.6], lh: [24, 72, 26], lf: [6, 2, 24], rf: [-8, 30, 46], rk: [0, 1, 1] }, move: 400, hold: 1200 },
      { say: "Lower back to the knee under control.", pose: rowKneel, move: 1500, hold: 300 },
    ],
  },
  v3a_ath1b: {
    spin: 25,
    turn: "floor",
    anchor: "chest height, in front",
    props: [{ kind: "cable", from: [84, 92, 4], to: "rh" }],
    steps: [
      { say: "Slight stagger, arm long toward the cable.", pose: rowStand, move: 1000, hold: 800 },
      { say: "Row to the ribs and drive the knee up together.", pose: kneeDrive, move: 450, hold: 1200 },
      { say: "Step back down under control.", pose: rowStand, move: 1200, hold: 300 },
    ],
  },
  v3c_ath1b: {
    spin: 20,
    turn: "floor",
    props: [{ kind: "bag" }],
    steps: [
      { say: "Stand sideways. Load the back hip, bag at the back shoulder.", pose: { hipTurn: -10, chestTurn: -35, hip: [-14, 56, 0], neck: [-20, 101, 0], rh: [-48, 92, 6], lh: [-40, 92, 14], lf: [20, 2, 0], rf: [-28, 2, 0], lt: 20, rt: 0 }, move: 1100, hold: 900 },
      { say: "Drive the hips and throw toward the target. Don't let go.", pose: { hipTurn: 70, chestTurn: 65, hip: [0, 56, 0], neck: [8, 101, 0], rh: [44, 110, 4], lh: [44, 110, -4], lf: [28, 2, -4], rf: [-24, 5, 6], lt: 80, rt: 60 }, move: 350, hold: 0 },
      { say: "Stop the bag dead. Stick it for 1 second.", pose: { hipTurn: 90, chestTurn: 110, hip: [6, 55, 0], neck: [22, 98, 0], rh: [60, 77, 3], lh: [58, 77, -6], lf: [30, 2, -5], rf: [-18, 7, 6], lt: 85, rt: 80 }, move: 220, hold: 1500 },
    ],
  },
  // Drawn from the saved video: instagram.com/danoneill_/reel/DeC4Ohbonxs ("Shoulder airplanes").
  v3b_ath1: {
    spin: 45,
    turn: "chest",
    props: [{ kind: "bar", x: 26, y: 94 }],
    steps: [
      { say: "Lie back under the bar. One straight arm, knees bent, feet flat.", pose: { ...plane, chest: [-0.33, 0.945, 0], hips: [-0.33, 0.945, 0], hip: [-17, 31, 0], neck: [26, 46, 0], lh: [12, 51, 2] }, move: 1200, hold: 900 },
      { say: "Keep that arm still. Let the free shoulder drop and roll the chest open.", pose: { ...plane, chest: [-0.165, 0.47, 0.866], hips: [-0.29, 0.82, 0.5], hip: [-15, 28, -3], neck: [29, 37, -5.5], lh: [17, 38, 4] }, move: 1500, hold: 900 },
      { say: "Pull the shoulder blade back and roll up past the start.", pose: { ...plane, chest: [-0.27, 0.775, -0.57], hips: [-0.31, 0.9, -0.3], hip: [-19, 34, -2], neck: [24, 52, -2], lh: [11, 56, -5] }, move: 1700, hold: 900 },
    ],
  },

  // ── Proposed from the saved folders ──
  ig_pull_press: {
    spin: 15,
    turn: "floor",
    anchor: "chest height. Start facing it",
    props: [{ kind: "cable", from: [84, 88, 14], to: "lh" }],
    steps: [
      { say: "Face the band, arms long, weight on that leg.", pose: { hipTurn: 60, chestTurn: 90, hip: [8, 57, 0], neck: [11, 103, 0], lh: [54, 90, 2], rh: [54, 90, 7], lf: [24, 2, 0], rf: [-22, 2, 0], lt: 60, rt: 50 }, move: 900, hold: 700 },
      { say: "Pull to the chest and pivot the feet.", pose: { hipTurn: 0, chestTurn: 0, hip: [0, 57, 0], neck: [0, 103, 0], lh: [4, 90, 15], rh: [-4, 90, 15], lf: [23, 2, 0], rf: [-23, 2, 0] }, move: 350, hold: 60 },
      { say: "Keep turning and punch it away.", pose: { hipTurn: -65, chestTurn: -90, hip: [-8, 57, 0], neck: [-11, 103, 0], lh: [-54, 95, 9], rh: [-54, 95, 3], lf: [21, 4, 0], rf: [-24, 2, 0], lt: -60, rt: -55 }, move: 300, hold: 900 },
    ],
  },
  ig_windmill_press: {
    spin: 15,
    props: [{ kind: "kb", at: "lh" }],
    steps: [
      { say: "Kneel tall, bell racked at the shoulder.", pose: { ...wmTall, lh: [16, 88, 12], le: [0.6, -1, 0.3] }, move: 900, hold: 800 },
      { say: "Push the hips to the bell side and start to press.", pose: { ...wmMid, lh: [-4, 100, 8], le: [1, -0.4, 0.2] }, move: 900, hold: 100 },
      { say: "Hand to the floor as the bell locks out.", pose: wmLow, move: 700, hold: 1100 },
      { say: "Come up tall, then lower the bell to the shoulder.", pose: wmTall, move: 1300, hold: 500 },
    ],
  },
  ig_curtsy: {
    spin: 40,
    anchor: "floor, straight ahead",
    props: [{ kind: "landmine", from: [0, 2, 112], to: "both" }],
    steps: [
      { say: "Face the anchor. Bar end at your chest, both hands.", pose: curtsyTall, move: 900, hold: 700 },
      { say: "Step the other leg behind and across.", pose: { hipTurn: 0, chestTurn: 0, hip: [-1, 48, -28], neck: [1, 94, -24], lh: [5, 77, -7], rh: [-3, 77, -7], lf: [6, 2, -24], rf: [28, 6, -54], rt: 20, rk: [0, -0.6, 1] }, move: 900, hold: 100 },
      { say: "Sink until the back knee is near the floor.", pose: { hipTurn: 0, chestTurn: 0, hip: [-2, 35, -30], neck: [2, 80, -21], lh: [6, 64, -3], rh: [-2, 64, -3], lf: [6, 2, -22], rf: [34, 6, -58], rt: 20, rk: [0, -1, 0.6] }, move: 800, hold: 800 },
      { say: "Drive through the front heel to stand.", pose: curtsyTall, move: 700, hold: 400 },
    ],
  },
  ig_iso_pallof: {
    spin: 35,
    turn: "floor",
    anchor: "chest height, at your side",
    props: [{ kind: "cable", from: [-84, 84, 8], to: "rh" }],
    steps: [
      { say: "Low lunge, leg nearest the cable behind you. Turn the chest and reach toward the cable.", pose: { ...lunge, chestTurn: -60, rh: [-41, 83, 11], lh: [-37, 83, 15] }, move: 1000, hold: 700 },
      { say: "Turn the chest to the front and pull to the sternum. Hips stay still.", pose: { ...lunge, chestTurn: 0, rh: [-4, 71, 16], lh: [4, 71, 16] }, move: 800, hold: 500 },
      { say: "Press straight out in front. Hold 1 second.", pose: { ...lunge, chestTurn: 0, rh: [-3, 78, 44], lh: [3, 78, 44] }, move: 500, hold: 1200 },
      { say: "Back to the chest, then turn to the cable.", pose: { ...lunge, chestTurn: 0, rh: [-4, 71, 16], lh: [4, 71, 16] }, move: 600, hold: 200 },
    ],
  },
  ig_back_throw: {
    spin: 20,
    turn: "floor",
    props: [{ kind: "wall", x: 80 }, { kind: "ball" }],
    steps: [
      { say: "Half-kneel beside the wall. Load the ball low, away from it.", pose: { ...throwBase, chestTurn: -40, neck: [-16, 73, 14], rh: [-36, 38, 16], lh: [-27, 38, 24] }, move: 900, hold: 700 },
      { say: "Squeeze the back glute, extend and turn.", pose: { ...throwBase, chestTurn: 15, neck: [-1, 79, 0], rh: [-4, 74, 20], lh: [8, 74, 19] }, move: 280, hold: 0 },
      { say: "Throw it back into the wall over the shoulder.", pose: throwEnd, move: 220, hold: 0 },
      { say: "Watch it hit. Catch the rebound and reset.", pose: throwEnd, move: 200, hold: 700, ball: [70, 116, -4] },
    ],
  },
  ig_9090_pulse: {
    spin: 35,
    anchor: "hand height, in front",
    props: [{ kind: "cable", from: [84, 104, 35], to: "rh" }],
    steps: [
      { say: "Half-kneel. Elbow out at shoulder height, forearm up, like a serve.", pose: serveUp, move: 700, hold: 1000 },
      { say: "Let the band pull the hand forward a few inches.", pose: servePull, move: 200, hold: 60 },
      { say: "Snap it back and stop it. Small, fast pulses.", pose: serveUp, move: 200, hold: 120 },
      { say: "Keep pulsing. Elbow stays at shoulder height.", pose: servePull, move: 200, hold: 60 },
    ],
  },
  ig_lunge_turn: {
    spin: 30,
    turn: "floor",
    props: [{ kind: "ball" }],
    steps: [
      { say: "Split stance, back heel up, ball at the chest.", pose: ballTall, move: 900, hold: 600 },
      { say: "Sink straight down onto the front leg.", pose: { ...lunge, chestTurn: 0, lh: [7, 73, 20], rh: [-7, 73, 20] }, move: 800, hold: 200 },
      { say: "Turn the ball toward the front hip. Feel that glute load.", pose: { ...lunge, chestTurn: 60, neck: [4, 90, 6], lh: [34, 66, 10], rh: [28, 66, 22] }, move: 700, hold: 900 },
      { say: "Turn back and stand up.", pose: ballTall, move: 900, hold: 300 },
    ],
  },
  ig_step_swing: {
    spin: 15,
    turn: "floor",
    props: [{ kind: "kb", at: "both" }],
    steps: [
      { say: "Turn away and let the bell swing back past the hip.", pose: swingBack, move: 700, hold: 300 },
      { say: "Step out. Hips start to turn, chest stays back.", pose: { hipTurn: 35, chestTurn: -20, hip: [4, 54, 0], neck: [0, 99, 5], lh: [-16, 63, 24], rh: [-22, 63, 22], lf: [32, 2, 4], rf: [-18, 2, 0], lt: 45, rt: 10 }, move: 350, hold: 60 },
      { say: "Snap the hips through, then the chest. The bell floats up.", pose: { hipTurn: 80, chestTurn: 75, hip: [12, 57, 0], neck: [12, 103, 0], lh: [51, 98, -2], rh: [51, 98, 4], lf: [32, 2, 4], rf: [-18, 6, 4], lt: 75, rt: 70 }, move: 330, hold: 250 },
      { say: "Let it swing back as you step in. Keep the rhythm.", pose: swingBack, move: 800, hold: 100 },
    ],
  },
  ig_turn_box_jump: {
    spin: 15,
    turn: "floor",
    props: [{ kind: "box", x: 48, w: 40, h: 24, d: 44 }],
    steps: [
      { say: "Stand side-on to the box. Dip and swing the arms back.", pose: { hipTurn: 0, chestTurn: 0, hip: [-32, 42, -8], neck: [-32, 82, 14], lh: [-18, 50, -12], rh: [-46, 50, -12], lf: [-24, 2, 2], rf: [-40, 2, 2] }, move: 900, hold: 500 },
      { say: "Jump and turn a quarter in the air.", pose: { hipTurn: 45, chestTurn: 50, hip: [6, 82, 0], neck: [10, 128, 0], lh: [36, 142, -4], rh: [28, 142, 18], lf: [14, 34, -6], rf: [2, 34, 8] }, move: 330, hold: 0 },
      { say: "Land soft, facing the box. Stick it.", pose: { hipTurn: 90, chestTurn: 90, hip: [32, 64, 0], neck: [48, 107, 0], lh: [72, 82, -8], rh: [72, 82, 8], lf: [46, 26, -7], rf: [46, 26, 7] }, move: 280, hold: 1100 },
      { say: "Step down. Don't jump down. Do both directions.", pose: { hipTurn: 90, chestTurn: 90, hip: [40, 87, 0], neck: [42, 133, 0], lh: [46, 88, -13], rh: [46, 88, 13], lf: [44, 26, -7], rf: [44, 26, 7] }, move: 700, hold: 500 },
    ],
  },
  ig_wall_sit: {
    spin: 25,
    props: [{ kind: "wall", x: -22 }],
    steps: [
      { say: "Back flat on the wall. Slide down to a half-sit.", pose: { ...wallSit, rf: [17, 2, 6] }, move: 1200, hold: 700 },
      { say: "Lift one foot. Hold 20-30 seconds. Knee stays over the foot.", pose: { ...wallSit, rf: [40, 14, 6] }, move: 700, hold: 2200 },
      { say: "Foot down, then push up with both legs. Switch sides.", pose: { ...wallSit, hip: [-14, 57, 0], neck: [-14, 103, 0], lh: [-8, 63, -14], rh: [-8, 63, 14], rf: [17, 2, 6] }, move: 1200, hold: 700 },
    ],
  },
  ig_calf_hold: {
    spin: 20,
    props: [{ kind: "wall", x: 42 }],
    steps: [
      { say: "Fingertips on the wall. Both knees bent.", pose: calfDown, move: 900, hold: 700 },
      { say: "Heels up, knees still bent. Hold 30 seconds.", pose: calfUp, move: 900, hold: 2200 },
      { say: "Lower the heels slowly.", pose: calfDown, move: 1500, hold: 400 },
    ],
  },
};
