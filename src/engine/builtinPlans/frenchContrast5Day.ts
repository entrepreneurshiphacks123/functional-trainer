import type { StaticPlan } from "../plans";
import type { WorkoutItem } from "../../../types/WorkoutItem";
import { frenchContrastV3 } from "./frenchContrastV3";

// ═══════════════════════════════════════════════════════════════
// FRENCH CONTRAST 5-DAY
// Days 1, 3, 5 jump. Days 2, 4 are upper body with no ground jumps.
// Each day = 4 warm-up, 4 core (max ONE mat move), 3 contrast blocks (block 3
// optional), standing finisher (2 sets each), treadmill, cooldown on 2 and 4.
// Single-leg work sits in block 2 on Days 1 and 3, because Day 5 may get skipped.
// Session lengths (Short / Standard / Full) are filtered in plans.ts.
// V3 exercises are reused by id, so saved loads carry over between the two plans.
// ═══════════════════════════════════════════════════════════════

const V3_ITEMS = Object.values(frenchContrastV3.days).flatMap((d) => d.items);

function v3(id: string, changes: Partial<WorkoutItem> = {}): WorkoutItem {
  const item = V3_ITEMS.find((i) => i.id === id);
  if (!item) throw new Error(`V3 item not found: ${id}`);
  return { ...item, ...changes };
}

function block(n: number, items: WorkoutItem[], optional?: boolean): WorkoutItem[] {
  return items.map((item, i) => ({
    ...item,
    slot: "fc_block",
    fcBlock: n,
    fcPosition: (i + 1) as 1 | 2 | 3 | 4,
    restAfter: i === 3 ? 150 : 20,
    optional,
  }));
}

// ── Warm-up ──
const goodMornings: WorkoutItem = {
  id: "fc5_w_gm",
  slot: "prep",
  name: "Banded good mornings",
  dose: "2x10",
  equipment: "Long band",
  description: "Posterior-chain activation",
  howTo:
    "**Setup:** Stand on a long band and loop it over your upper back. Feet hip-width.\n\n**Move:**\n1. Soften the knees and push the hips straight back.\n2. Stop when the torso is near parallel or the hamstrings are stretched.\n3. Drive the hips forward to stand tall.\n\n**Feel:** Glutes and hamstrings wake up, not the low back. Keep the back flat.",
};

const miniBandSideLunge: WorkoutItem = {
  id: "fc5_w_sidelunge",
  slot: "prep",
  name: "Mini-band side lunges",
  dose: "8/side",
  equipment: "Mini band",
  description: "Outer hips and inner thighs",
  howTo:
    "**Setup:** Mini band just above the knees. Feet hip-width, light tension on the band.\n\n**Move:**\n1. Step out to the side as far as the band allows.\n2. Sit the hips back over that foot. Keep the other leg long.\n3. Push off and return to the start under control.\n4. Finish one side, then switch.\n\n**Feel:** The outer hip of the working leg. Push the knee out against the band so it doesn't cave in.",
};

const miniBandSideSteps: WorkoutItem = {
  id: "fc5_w_sidesteps",
  slot: "prep",
  name: "Mini-band side steps",
  dose: "10 steps/side",
  equipment: "Mini band",
  description: "Outer hips",
  howTo:
    "**Setup:** Mini band just above the knees or around the ankles. Quarter squat, feet hip-width.\n\n**Move:**\n1. Step sideways with the lead foot.\n2. Follow slowly with the back foot. Keep tension on the band the whole time.\n3. Do 10 steps one way, then 10 back.\n\n**Feel:** The sides of the glutes. Stay low and keep the toes forward.",
};

// ── Core ──
const hangingKneeRaise: WorkoutItem = {
  id: "fc5_c_kneeraise",
  slot: "core_activation",
  name: "Hanging knee raise",
  dose: "8",
  equipment: "Pull-up bar or captain's chair",
  description: "Lower abs",
  howTo:
    "**Setup:** Hang from a bar, or rest your forearms on a captain's chair. Shoulders pulled down.\n\n**Move:**\n1. Exhale and curl the knees toward your chest.\n2. Finish by tucking the pelvis under.\n3. Lower for 3 seconds until the legs are long.\n\n**Feel:** Lower abs, not just the hip flexors. If you swing, pause at the bottom before the next rep.",
};

const overheadCarry: WorkoutItem = {
  id: "fc5_c_ohcarry",
  slot: "core_activation",
  name: "One-arm overhead carry",
  dose: "20m/side",
  equipment: "KB or DB",
  description: "Core + shoulder stability",
  suggestedLoad: "25-30 lb KB",
  howTo:
    "**Setup:** Press a KB or DB overhead with one hand. Arm straight, biceps near the ear.\n\n**Move:**\n1. Pull the ribs down and stand tall.\n2. Walk 20 meters slowly.\n3. Switch hands and walk back.\n\n**Feel:** The side of the trunk and the back of the shoulder hold you steady. Go lighter if the low back arches.",
};

const suitcaseMarch: WorkoutItem = {
  id: "fc5_c_march",
  slot: "core_activation",
  name: "Suitcase march (in place)",
  dose: "8 steps/side",
  equipment: "KB or DB",
  description: "Anti-lean",
  suggestedLoad: "35-50 lb KB",
  howTo:
    "**Setup:** Hold a heavy KB or DB in one hand at your side. Stand near a rack in case you need a fingertip.\n\n**Move:**\n1. Stand tall with level shoulders.\n2. Lift one knee to hip height and pause 1 second.\n3. Put it down quietly and lift the other.\n4. Finish all steps, then switch hands.\n\n**Feel:** The obliques opposite the weight. Don't lean or rush the pause.",
};

const splitStancePallof: WorkoutItem = {
  id: "fc5_c_splitpallof",
  slot: "core_activation",
  name: "Split-stance Pallof press",
  dose: "8/side",
  equipment: "Band or cable",
  description: "Anti-rotation",
  suggestedLoad: "15 lb",
  howTo:
    "**Setup:** Band or cable at chest height, anchored to your side. Take a short lunge stance with the inside leg back.\n\n**Move:**\n1. Hold the handle at your chest and sink a few inches.\n2. Press straight out and hold 2 seconds.\n3. Bring it back slowly. Finish the side, then turn around.\n\n**Feel:** The trunk and front hip resist the pull. Nothing should twist.",
};

// ── Contrast moves ──
const bandChop: WorkoutItem = {
  id: "fc5_fc_bandchop",
  slot: "fc_block",
  name: "Band chop, high to low (fast)",
  dose: "6/side",
  equipment: "Band",
  description: "Fast",
  howTo:
    "**Setup:** Anchor a band above head height. Stand side-on and hold it in both hands.\n\n**Move:**\n1. Turn the hips toward the anchor and load the inside leg.\n2. Snap the hips through and pull the band down to the opposite hip.\n3. Let the back foot pivot.\n4. Return under control and reset every rep.\n\n**Feel:** The hips start it and the arms follow. The band snaps back quickly, so stay braced.",
};

const bandRow: WorkoutItem = {
  id: "fc5_fc_bandrow",
  slot: "fc_block",
  name: "Split-stance heavy band row (explosive)",
  dose: "5/side",
  equipment: "Heavy band",
  description: "Loaded speed",
  howTo:
    "**Setup:** Anchor a heavy band at chest height. Split stance, opposite foot forward. Step back until the band is tight with your arm straight.\n\n**Move:**\n1. Reach long and let the shoulder blade slide forward.\n2. Rip the elbow back to your ribs as fast as you can.\n3. Let the band pull the arm out again, under control.\n\n**Feel:** Lat and upper back fire fast. The band recoils right away, so you don't wait on a weight stack.",
};

const deadStopRow: WorkoutItem = {
  id: "fc5_fc_deadstop",
  slot: "fc_block",
  name: "Dead-stop single-arm DB row (explosive)",
  dose: "4/side",
  equipment: "DB + bench",
  description: "Loaded speed",
  suggestedLoad: "45-55 lb DB",
  howTo:
    "**Setup:** One hand on a bench, back flat, DB on the floor under your shoulder. Use a load you can move fast.\n\n**Move:**\n1. Let the DB rest fully on the floor.\n2. Brace, then rip it to your hip as fast as you can.\n3. Lower it under control and let it settle. Reset before the next rep.\n\n**Feel:** Every rep starts from zero. Lat and upper back do the work, the trunk doesn't twist.",
};

const landminePress: WorkoutItem = {
  id: "fc5_fc_lmpress",
  slot: "fc_block",
  name: "Half-kneeling landmine press (heavy)",
  dose: "5/side",
  equipment: "Landmine",
  description: "Heavy",
  suggestedLoad: "45-55 lb added",
  howTo:
    "**Setup:** Kneel on the knee under your pressing arm. Hold the end of the bar at that shoulder. Squeeze the back glute.\n\n**Move:**\n1. Press up and forward until the arm is straight.\n2. Reach at the top so the shoulder blade slides around the ribs.\n3. Lower for 2-3 seconds.\n\n**Feel:** Shoulder, upper chest and abs. Don't lean back to finish the rep.",
};

const chestPass: WorkoutItem = {
  id: "fc5_fc_chestpass",
  slot: "fc_block",
  name: "Med-ball chest pass to wall",
  dose: "5",
  equipment: "Med ball",
  description: "Plyo",
  suggestedLoad: "10 lb",
  howTo:
    "**Setup:** Face a solid wall from about 4-6 feet away. Ball at your chest, knees soft.\n\n**Move:**\n1. Dip slightly.\n2. Drive through the floor and throw the ball hard into the wall.\n3. Let it bounce or pick it up, then reset.\n\n**Feel:** Legs, chest and triceps snap together. Every throw is a max effort.",
};

const landminePushPress: WorkoutItem = {
  id: "fc5_fc_lmpush",
  slot: "fc_block",
  name: "Landmine push press (split stance)",
  dose: "4/side",
  equipment: "Landmine",
  description: "Loaded speed",
  suggestedLoad: "25-35 lb added",
  howTo:
    "**Setup:** Split stance with the opposite foot forward. Hold the end of the bar at your shoulder.\n\n**Move:**\n1. Dip a few inches through both legs.\n2. Drive up hard and punch the bar up and forward.\n3. Catch it at the shoulder with soft knees. Both feet stay down.\n\n**Feel:** The legs start the rep and the arm finishes it, like a serve.",
};

const overheadBandPull: WorkoutItem = {
  id: "fc5_fc_ohpull",
  slot: "fc_block",
  name: "Overhead band pull, one arm (fast)",
  dose: "6/side",
  equipment: "Light band",
  description: "Fast, serve pattern",
  howTo:
    "**Setup:** Anchor a light band behind you, above head height. Split stance, hand up by your ear like the top of a serve.\n\n**Move:**\n1. Rotate the chest forward.\n2. Let the arm follow, up and over, then down across your body.\n3. Return slowly to the start.\n\n**Feel:** Trunk first, arm second. Stay light and stop if the shoulder pinches.",
};

const cableLift: WorkoutItem = {
  id: "fc5_fc_lift",
  slot: "fc_block",
  name: "Cable lift, low to high (heavy)",
  dose: "5/side",
  equipment: "Cable",
  description: "Heavy rotation - leave 1-2 reps in the tank",
  howTo:
    "**Setup:** Set the cable at the bottom. Stand side-on with both hands on the handle.\n\n**Move:**\n1. Squat slightly toward the stack.\n2. Push through the inside leg and turn the hips away.\n3. Bring the handle up across your body to above the far shoulder.\n4. Lower for 2-3 seconds.\n\n**Feel:** Legs and hips lift it, the trunk passes it on. Smooth and strong, not fast.",
};

// ── Treadmill (description shows on the workout screen) ──
const inclineWalk: WorkoutItem = {
  id: "fc5_t_walk",
  slot: "cardio",
  name: "Incline walk",
  dose: "20 min",
  equipment: "Treadmill",
  suggestedLoad: "6-10% at 3.0-3.5 mph",
  description:
    "0-2 min: flat, easy\n2-18 min: incline up, steady pace\n18-20 min: flat, slow down\n\nPace check: you can talk in full sentences but couldn't sing.",
  howTo:
    "**Setup:** Start flat, then raise the incline until your breathing picks up.\n\n**Move:**\n1. Walk tall and let the arms swing.\n2. If you need to hold the rails, lower the incline or the speed.\n3. Use the last 2 minutes to bring the heart rate down.\n\n**Feel:** Steady work you could keep doing. Add a little incline before you add speed.",
};

const longWalk: WorkoutItem = {
  ...inclineWalk,
  id: "fc5_t_walk30",
  name: "Incline walk (instead of lifting)",
  dose: "30 min",
  description:
    "0-3 min: flat, easy\n3-27 min: incline up, steady pace\n27-30 min: flat, slow down\n\nPace check: you can talk in full sentences but couldn't sing.",
};

const longIntervals: WorkoutItem = {
  id: "fc5_t_3min",
  slot: "cardio",
  name: "Uphill intervals: 3 min hard / 2 min easy",
  dose: "4 rounds, 20 min",
  equipment: "Treadmill",
  description:
    "0-3 hard · 3-5 easy\n5-8 hard · 8-10 easy\n10-13 hard · 13-15 easy\n15-18 hard · 18-20 easy\n\nHard = 8-12% fast walk or 3-5% jog. You can only say a few words.\nEasy = flat, slow walk.\nFirst 2 weeks: do 3 rounds.",
  howTo:
    "**Setup:** Pick an uphill fast walk or an easy uphill jog. Start the first round a little easier than you think.\n\n**Move:**\n1. Go hard for 3 minutes at a pace you can repeat.\n2. Drop to a flat, slow walk for 2 minutes.\n3. Make the last round as fast as the first.\n\n**Feel:** Breathing hard by the second minute. Stop if you get chest pain, dizziness or unusual shortness of breath, and get checked.",
};

const shortIntervals: WorkoutItem = {
  id: "fc5_t_30s",
  slot: "cardio",
  name: "Short intervals: 30s hard / 60s walk",
  dose: "8 rounds, 15 min",
  equipment: "Treadmill",
  description:
    "0-3 min: easy walk, building up\n3-15 min: 8 rounds of 30s hard, 60s walk\n\nHard = 3-5% run or 10-12% fast walk.\nStart speeding the belt up about 10 seconds early.\nFirst 2 weeks: do 6 rounds.",
  howTo:
    "**Setup:** Walk for 3 minutes first. Pick a hard pace you can hold for all 8 rounds.\n\n**Move:**\n1. Run or power walk uphill for 30 seconds.\n2. Slow the belt and walk for 60 seconds.\n3. Keep walking until the belt has slowed. Don't jump to the side rails.\n\n**Feel:** Fast but in control, not a full sprint. Stop if you get chest pain, dizziness or unusual shortness of breath, and get checked.",
};

export const frenchContrast5Day: StaticPlan = {
  id: "french-contrast-5day",
  name: "French Contrast 5-Day",
  icon: "🎾",
  kind: "static",
  dayKeys: ["1", "2", "3", "4", "5"],
  sorenessDays: { shoulder: "2", knee: "3" },
  hasLengths: true,
  optionalDay: { key: "5", insteadItems: [longWalk] },
  days: {
    "1": {
      title: "Hinge + Linear",
      items: [
        v3("v3a_w1"),
        v3("v3a_w2"),
        goodMornings,
        miniBandSideLunge,
        v3("v3a_ca4"),
        v3("v3a_ca2"),
        hangingKneeRaise,
        v3("v3a_ca7"),
        ...block(1, [v3("v3a_fc1_1"), v3("v3a_fc1_2"), v3("v3a_fc1_3"), v3("v3a_fc1_4")]),
        ...block(2, [v3("v3a_fc5_1"), v3("v3a_fc5_2"), v3("v3a_fc5_3"), v3("v3a_fc5_4")]),
        ...block(3, [v3("v3a_fc2_1"), v3("v3a_fc2_2"), v3("v3a_fc2_3"), v3("v3a_fc2_4")], true),
        v3("v3a_ath1b", { dose: "2x6/side" }),
        v3("v3a_ath1", { dose: "2x6/side" }),
        inclineWalk,
      ],
    },
    "2": {
      title: "Push + Rotation",
      items: [
        v3("v3b_w1"),
        v3("v3b_w2"),
        v3("v3b_w7"),
        v3("v3b_w6"),
        v3("v3b_ca1"),
        v3("v3a_ca5"),
        v3("v3b_ca2"),
        overheadCarry,
        ...block(1, [v3("v3b_fc1_1"), v3("v3b_fc1_2"), v3("v3b_fc1_3"), v3("v3b_fc1_4")]),
        ...block(2, [v3("v3b_fc2_1"), v3("v3b_fc2_2"), v3("v3b_fc2_3"), bandChop]),
        ...block(3, [v3("v3b_fc4_1"), v3("v3b_fc4_2"), bandRow, v3("v3b_fc4_4")], true),
        v3("v3b_ath1", { dose: "2x3/side" }),
        v3("v3b_ath_rot"),
        longIntervals,
        v3("v3b_cd2"),
      ],
    },
    "3": {
      title: "Squat + Lateral",
      items: [
        v3("v3c_w1"),
        v3("v3c_w2"),
        v3("v3a_w3"),
        goodMornings,
        v3("v3c_ca4"),
        v3("v3c_ca2"),
        v3("v3a_ca5"),
        v3("v3a_ca7"),
        ...block(1, [v3("v3c_fc1_1"), v3("v3c_fc1_2"), v3("v3a_fc2_3"), v3("v3c_fc1_4")]),
        ...block(2, [v3("v3c_fc4_1"), v3("v3c_fc4_2"), v3("v3c_fc4_3"), v3("v3c_fc4_4")]),
        ...block(3, [v3("v3c_fc2_1"), v3("v3c_fc2_2"), v3("v3c_fc2_3"), v3("v3c_fc2_4")], true),
        v3("v3c_ath1b", { dose: "2x5/side" }),
        v3("v3c_ath5"),
        inclineWalk,
      ],
    },
    "4": {
      title: "Pull + Serve",
      items: [
        v3("v3b_w1"),
        v3("v3b_w2"),
        v3("v3b_w7"),
        v3("v3b_w4"),
        v3("v3a_ca6"),
        v3("v3a_ca2"),
        hangingKneeRaise,
        suitcaseMarch,
        ...block(1, [v3("v3a_fc4_1"), v3("v3a_fc4_2"), deadStopRow, v3("v3a_fc4_4")]),
        ...block(2, [landminePress, chestPass, landminePushPress, overheadBandPull]),
        ...block(3, [cableLift, v3("v3c_fc5_3"), bandChop, v3("v3b_fc1_4")], true),
        v3("v3b_ath1b", { dose: "2x6/side" }),
        v3("v3b_ath2", { dose: "2x10" }),
        v3("v3a_ath_calf", { dose: "2x12" }),
        shortIntervals,
        v3("v3b_cd2"),
      ],
    },
    "5": {
      title: "Single-Leg + First Step",
      items: [
        v3("v3b_w5"),
        v3("v3a_w2"),
        v3("v3a_w3"),
        miniBandSideSteps,
        v3("v3b_ca1"),
        splitStancePallof,
        v3("v3a_ca5"),
        v3("v3a_ca7"),
        ...block(1, [v3("v3b_fc5_1"), v3("v3b_fc5_2"), v3("v3b_fc5_3"), v3("v3b_fc5_4")]),
        ...block(2, [v3("v3b_fc3_1"), v3("v3b_fc3_2"), v3("v3b_fc3_3"), v3("v3b_fc3_4")]),
        ...block(3, [v3("v3c_fc3_1"), v3("v3c_fc3_2"), v3("v3c_fc3_3"), v3("v3a_fc3_4")], true),
        v3("v3a_ath2", { dose: "2x6/side" }),
        v3("v3b_ath3"),
        inclineWalk,
      ],
    },
  },
};
