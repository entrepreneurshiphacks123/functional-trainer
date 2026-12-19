import { generateWorkoutV1 } from "./generateWorkout";
import { Mode, SorenessMap } from "./storage";
import { BUILTIN_PLANS } from "./builtinPlans";
import { WorkoutItem } from "../../types/WorkoutItem";
import { DayType } from "./library";
export { BUILTIN_PLANS };

export type GeneratedPlan = {
  id: string;
  name: string;
  icon?: string; // emoji / short label
  kind: "generated_v1";
  dayKeys: string[]; // for UI (A-D)
};

export type StaticPlanDay = {
  title: string;
  items: WorkoutItem[];
};

export type StaticPlan = {
  id: string;
  name: string;
  icon?: string; // emoji / short label
  kind: "static";
  dayKeys: string[];
  days: Record<string, StaticPlanDay>;

  // ✅ Plan-specific add-on only for high_performance mode
  highPerformanceExtraByDay?: Partial<Record<string, any>>;

  // Which day to skip when a joint is flagged red in the soreness check (defaults: shoulder C, knee B)
  sorenessDays?: { shoulder: string; knee: string };

  // Offer Short / Standard / Full instead of Base / High Performance
  hasLengths?: boolean;

  // A day that can be skipped, or swapped for insteadItems (the "walk" length)
  optionalDay?: { key: string; insteadItems: WorkoutItem[] };
};

export type SessionLength = "short" | "standard" | "full" | "walk";

export type WorkoutPlan = GeneratedPlan | StaticPlan;

function isNonEmptyString(x: any): x is string {
  return typeof x === "string" && x.trim().length > 0;
}

function isPlanShapeSafe(p: any): p is WorkoutPlan {
  if (!p || typeof p !== "object") return false;
  if (!isNonEmptyString(p.id) || !isNonEmptyString(p.name)) return false;

  if (p.kind === "generated_v1") {
    return Array.isArray(p.dayKeys) && p.dayKeys.length > 0;
  }

  if (p.kind === "static") {
    if (!Array.isArray(p.dayKeys) || p.dayKeys.length === 0) return false;
    if (!p.days || typeof p.days !== "object") return false;
    for (const k of p.dayKeys) {
      const d = p.days[k];
      if (!d || typeof d !== "object") return false;
      if (!isNonEmptyString(d.title)) return false;
      if (!Array.isArray(d.items)) return false;
    }
    return true;
  }

  return false;
}

const PLANS_KEY = "training_os_plans_v1";
const PLAN_ORDER_KEY = "training_os_plan_order_v1";

export function loadUserPlans(): WorkoutPlan[] {
  try {
    const raw = localStorage.getItem(PLANS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isPlanShapeSafe);
  } catch {
    return [];
  }
}

export function saveUserPlans(plans: WorkoutPlan[]) {
  try {
    localStorage.setItem(PLANS_KEY, JSON.stringify(plans));
  } catch {
    // ignore
  }
}

export function loadPlanOrder(): string[] {
  try {
    const raw = localStorage.getItem(PLAN_ORDER_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((x) => typeof x === "string");
  } catch {
    return [];
  }
}

export function savePlanOrder(orderedIds: string[]) {
  try {
    localStorage.setItem(PLAN_ORDER_KEY, JSON.stringify(orderedIds));
  } catch {
    // ignore
  }
}

export function getAllPlans(): WorkoutPlan[] {
  const user = loadUserPlans();
  const byId = new Map<string, WorkoutPlan>();
  for (const p of BUILTIN_PLANS) byId.set(p.id, p);
  for (const p of user) byId.set(p.id, p);

  const order = loadPlanOrder();
  if (order.length === 0) return Array.from(byId.values());

  // Apply saved order, append plans not in saved order at the end so new plans don't disappear.
  const consumed = new Set<string>();
  const ordered: WorkoutPlan[] = [];
  for (const id of order) {
    const p = byId.get(id);
    if (p) {
      ordered.push(p);
      consumed.add(id);
    }
  }
  for (const [id, p] of byId) {
    if (!consumed.has(id)) ordered.push(p);
  }
  return ordered;
}

export function findPlan(planId?: string | null): WorkoutPlan {
  const plans = getAllPlans();
  const found = plans.find((p) => p.id === planId);
  return found ?? BUILTIN_PLANS[0];
}

export function validateUploadedPlan(plan: any): string | null {
  if (!plan || typeof plan !== "object") return "Plan must be a JSON object";
  if (typeof plan.id !== "string" || !plan.id.trim()) return "Plan requires string id";
  if (typeof plan.name !== "string" || !plan.name.trim()) return "Plan requires string name";
  if (plan.icon != null && typeof plan.icon !== "string") return "Plan.icon must be a string if provided";
  if (plan.kind !== "static") return "Only static plans are supported for upload (kind: 'static')";
  if (!Array.isArray(plan.dayKeys) || plan.dayKeys.length < 1) return "Plan requires dayKeys array";
  if (!plan.days || typeof plan.days !== "object") return "Plan requires days object";
  for (const k of plan.dayKeys) {
    const d = plan.days[k];
    if (!d) return `Missing days['${k}']`;
    if (typeof d.title !== "string") return `days['${k}'].title must be a string`;
    if (!Array.isArray(d.items)) return `days['${k}'].items must be an array`;
  }
  return null;
}

export function upsertUserPlan(plan: WorkoutPlan) {
  const existing = loadUserPlans();
  const idx = existing.findIndex((p) => p.id === plan.id);
  if (idx >= 0) existing[idx] = plan;
  else existing.unshift(plan);
  saveUserPlans(existing);
}

function insertBeforeFinish(items: any[], extra: any) {
  const idxFinish = items.map((x) => x.slot).lastIndexOf("cooldown");
  if (idxFinish >= 0) return [...items.slice(0, idxFinish), extra, ...items.slice(idxFinish)];
  return [...items, extra];
}

export function sorenessDays(plan: WorkoutPlan): { shoulder: string; knee: string } {
  return (plan.kind === "static" && plan.sorenessDays) || { shoulder: "C", knee: "B" };
}

// "3 days a week" trains the plan's first three days; otherwise use all of them
export function dayKeysFor(plan: WorkoutPlan, trainingDaysPerWeek: 3 | 4): string[] {
  const keys = Array.isArray(plan.dayKeys) && plan.dayKeys.length ? plan.dayKeys : ["A", "B", "C", "D"];
  return trainingDaysPerWeek === 3 ? keys.slice(0, 3) : keys;
}

function itemsForLength(items: WorkoutItem[], length: SessionLength): WorkoutItem[] {
  if (length === "short") {
    return items.filter((i) => i.slot === "prep" || i.fcBlock === 1 || i.slot === "cardio");
  }
  if (length === "standard") return items.filter((i) => !i.optional);
  return items;
}

export function getWorkoutForPlan(args: {
  plan: WorkoutPlan;
  dayKey: string;
  mode: Mode;
  soreness?: SorenessMap;
  lastDay?: string;
  length?: SessionLength;
}): { day: string; items: any[] } {
  const { plan, dayKey, mode, soreness, lastDay, length } = args;

  if (plan.kind === "static") {
    const fallbackKey = plan.dayKeys?.[0] ?? Object.keys(plan.days)[0] ?? dayKey;
    const d = plan.days[dayKey] ?? plan.days[fallbackKey];

    if (length === "walk" && plan.optionalDay?.key === dayKey) {
      return { day: dayKey, items: plan.optionalDay.insteadItems };
    }

    let items = [...d.items];
    if (plan.hasLengths && length) items = itemsForLength(items, length);

    if (mode === "base") {
      // Base mode: remove hpOnly items, keep individuals
      items = items.filter((it: any) => !it.hpOnly);
    } else {
      // HP mode: remove individual-slot items (they're base-only), keep hpOnly items
      items = items.filter((it: any) => it.slot !== "individual");

      // Legacy: insert highPerformanceExtraByDay if defined
      const extra = plan.highPerformanceExtraByDay?.[dayKey];
      if (extra) items = insertBeforeFinish(items, extra);
    }

    return { day: dayKey, items };
  }

  // generated_v1
  const keys = plan.dayKeys;
  const idx = keys.indexOf(dayKey);
  const prevKey = idx <= 0 ? keys[keys.length - 1] : keys[idx - 1];
  const w = generateWorkoutV1({ lastDay: (prevKey as DayType) ?? lastDay, mode, soreness });
  return w;
}

const GENERATED_V1_DAY_TITLES: Record<string, string> = {
  A: "Accel + Rotation 🔥",
  B: "Decel + Single-leg",
  C: "Shoulders + Control",
  D: "Elastic + Footwork 🔥",
};

export function getDayTitleForPlan(plan: WorkoutPlan, dayKey: string): string {
  if (plan.kind === "static") {
    const fallbackKey = plan.dayKeys?.[0] ?? Object.keys(plan.days)[0] ?? dayKey;
    return (plan.days[dayKey] ?? plan.days[fallbackKey])?.title ?? `Day ${dayKey}`;
  }
  return GENERATED_V1_DAY_TITLES[dayKey] ?? `Day ${dayKey}`;
}
