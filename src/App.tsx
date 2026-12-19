import { useEffect, useMemo, useState } from "react";
import ModeSelect from "./components/ModeSelect";
import LengthSelect from "./components/LengthSelect";
import WorkoutPlayer from "./components/WorkoutPlayer";
import SorenessCheck from "./components/SorenessCheck";
import CalendarView from "./components/CalendarView";
import PlanControls from "./components/PlanControls";
import Settings from "./components/Settings";
import { loadState, saveState, Mode, Soreness, AppState } from "./engine/storage";
import { dayKeysFor, findPlan, getWorkoutForPlan, getDayTitleForPlan, sorenessDays, SessionLength } from "./engine/plans";
import { MovementPattern } from "../types/MovementPattern";
import { applyTheme, loadTheme, saveTheme, Theme } from "./ui/theme";
import { BottomNav } from "./ui/Primitives";
import { isNative, setWristNotifications } from "./native/bridge";

type Step = "mode" | "workout" | "soreness";
type Tab = "workout" | "calendar" | "settings";

function nextDayKey(order: string[], last?: string) {
  if (!Array.isArray(order) || order.length === 0) return "A";
  if (!last) return order[0];
  const idx = order.indexOf(last);
  if (idx < 0) return order[0];
  return order[(idx + 1) % order.length];
}

export default function App() {
  const persisted = useMemo(() => loadState(), []);
  const [activeTab, setActiveTab] = useState<Tab>("workout");
  const [step, setStep] = useState<Step>("mode");
  const [mode, setMode] = useState<Mode | null>(null);
  const [length, setLength] = useState<SessionLength | undefined>(undefined);

  const [lastDay, setLastDay] = useState(persisted.lastDay);
  const [soreness, setSoreness] = useState(persisted.soreness);
  const [workoutLog, setWorkoutLog] = useState(persisted.workoutLog ?? []);

  const [activePlanId, setActivePlanId] = useState<string | undefined>(
    persisted.activePlanId ?? "french-contrast-tennis"
  );
  const [dayOverride, setDayOverride] = useState<string | null>(persisted.dayOverride ?? null);
  const [trainingDaysPerWeek, setTrainingDaysPerWeek] = useState<3 | 4>(
    persisted.trainingDaysPerWeek ?? 4
  );

  const [wristNotifications, setWristNotificationsState] = useState<boolean>(
    persisted.wristNotifications ?? true
  );

  const [theme, setTheme] = useState<Theme>(() => loadTheme());

  useEffect(() => {
    applyTheme(theme);
    saveTheme(theme);
  }, [theme]);

  // Native reads this flag while JS sleeps (lock-screen Next), so push it down on start.
  useEffect(() => {
    if (isNative()) void setWristNotifications(wristNotifications);
  }, [wristNotifications]);

  const plan = useMemo(() => findPlan(activePlanId), [activePlanId]);
  const dayKeys = dayKeysFor(plan, trainingDaysPerWeek);

  const computedPlannedDay = dayOverride ?? nextDayKey(dayKeys, lastDay);

  const kneeRed = soreness?.single_leg === "red" || soreness?.deceleration === "red";
  const shoulderRed = soreness?.shoulder_stability === "red";

  let plannedDay = computedPlannedDay;
  const sore = sorenessDays(plan);
  if (shoulderRed && plannedDay === sore.shoulder) plannedDay = nextDayKey(dayKeys, sore.shoulder);
  if (kneeRed && plannedDay === sore.knee) plannedDay = nextDayKey(dayKeys, sore.knee);

  const workout = useMemo(() => {
    if (!mode) return null;
    return getWorkoutForPlan({ plan, dayKey: plannedDay, lastDay, mode, soreness, length });
  }, [lastDay, mode, soreness, plan, plannedDay, length]);

  const dayLabel = workout
    ? getDayTitleForPlan(plan, workout.day)
    : "";

  const modeLabel = mode === "high_performance" ? "🔥" : "🌱";

  // Equipment for the planned day (shown before mode selection)
  const plannedDayEquipment = useMemo(() => {
    if (plan.kind !== "static") return [];
    const d = plan.days[plannedDay];
    if (!d?.items) return [];
    const set = new Set<string>();
    for (const item of d.items) {
      if (item.equipment) {
        const parts = (item.equipment as string).split(/\s*[+,]\s*/);
        for (const p of parts) {
          const t = p.trim();
          if (t && t.toLowerCase() !== "none") set.add(t);
        }
      }
    }
    return [...set].sort();
  }, [plan, plannedDay]);

  const persist = (patch: Partial<AppState>) => {
    const prev = loadState();
    saveState({ ...prev, ...patch });
  };

  const start = (m: Mode, l?: SessionLength) => {
    setMode(m);
    setLength(l);
    setStep("workout");
  };

  const saveSorenessAndLogWorkout = (data: Partial<Record<MovementPattern, Soreness>>, dateISO: string) => {
    setSoreness(data);
    const prev: AppState = loadState();
    const nextSorenessLog = [
      ...(prev.sorenessLog ?? []).filter((e) => e.dateISO !== dateISO),
      { dateISO, soreness: data },
    ].sort((a, b) => (a.dateISO < b.dateISO ? 1 : -1));

    const workoutEntry =
      workout && mode
        ? {
          dateISO,
          planId: plan.id,
          day: workout.day,
          mode,
          title: length && length !== "standard" ? `${dayLabel} (${length})` : dayLabel,
          items: workout.items,
        }
        : null;

    const nextWorkoutLog = workoutEntry
      ? [...(prev.workoutLog ?? []).filter((e) => e.dateISO !== dateISO), workoutEntry].sort((a, b) =>
        a.dateISO < b.dateISO ? 1 : -1
      )
      : prev.workoutLog ?? [];

    const next: AppState = {
      ...prev,
      lastDay: workout?.day ?? lastDay,
      soreness: data,
      sorenessLog: nextSorenessLog,
      workoutLog: nextWorkoutLog,
      activePlanId: plan.id,
      dayOverride: null,
    };

    setLastDay(next.lastDay);
    setWorkoutLog(nextWorkoutLog);
    setDayOverride(null);
    saveState(next);
  };

  const onTabChange = (tab: Tab) => {
    setActiveTab(tab);
    // When switching to workout tab, if we were in soreness result, go back to mode selection
    if (tab === "workout" && step === "soreness") {
      setStep("mode");
      setMode(null);
    }
  };

  return (
    <>
      <main>
        {activeTab === "calendar" && (
          <CalendarView logs={workoutLog} onBack={() => setActiveTab("workout")} />
        )}

        {activeTab === "settings" && (
          <Settings
            theme={theme}
            onThemeToggle={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
            onBack={() => setActiveTab("workout")}
            trainingDaysPerWeek={trainingDaysPerWeek}
            onTrainingDaysChange={(d) => {
              setTrainingDaysPerWeek(d);
              persist({ trainingDaysPerWeek: d });
            }}
            wristNotifications={wristNotifications}
            onWristNotificationsChange={(on) => {
              setWristNotificationsState(on);
              persist({ wristNotifications: on });
            }}
          />
        )}

        {activeTab === "workout" && (
          <>
            {step === "mode" && (
              <div style={{ display: "grid", gap: 12 }}>
                {plan.kind === "static" && plan.hasLengths ? (
                  <LengthSelect
                    dayTitle={`Day ${plannedDay}: ${getDayTitleForPlan(plan, plannedDay)}`}
                    optionalDay={plan.optionalDay?.key === plannedDay}
                    onSelect={(l) => start("base", l)}
                    onSkipDay={() => {
                      setDayOverride(dayKeys[0]);
                      persist({ dayOverride: dayKeys[0] });
                    }}
                  />
                ) : (
                  <ModeSelect onSelect={start} equipment={plannedDayEquipment} />
                )}
                <PlanControls
                  activePlanId={plan.id}
                  onPlanChange={(id) => {
                    setActivePlanId(id);
                    setDayOverride(null);
                    persist({ activePlanId: id, dayOverride: null });
                  }}
                />
              </div>
            )}

            {step === "workout" && workout && mode && (
              <WorkoutPlayer
                workout={workout}
                workoutLabel={dayLabel}
                planName={plan.name}
                dayTitle={dayLabel}
                modeLabel={modeLabel}
                plannedDay={plannedDay}
                dayKeys={dayKeys}
                onPlannedDayChange={(d) => {
                  setDayOverride(d);
                  persist({ dayOverride: d });
                }}
                onFinish={() => setStep("soreness")}
                onBack={() => {
                  setMode(null);
                  setStep("mode");
                }}
              />
            )}

            {step === "soreness" && (
              <SorenessCheck
                initial={soreness}
                onSave={saveSorenessAndLogWorkout}
                onDone={() => {
                  setMode(null);
                  setStep("mode");
                }}
              />
            )}
          </>
        )}
      </main>

      <BottomNav active={activeTab} onTabChange={onTabChange} />
    </>
  );
}
