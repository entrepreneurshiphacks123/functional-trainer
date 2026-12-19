import React, { useMemo, useState } from "react";
import { Card, Button, Screen } from "../ui/Primitives";
import { getAllPlans, loadUserPlans, saveUserPlans, upsertUserPlan, validateUploadedPlan } from "../engine/plans";
import { Theme } from "../ui/theme";
import { resetAllAppData } from "../engine/storage";
import { buildBackup, inspectBackup, restoreBackup } from "../engine/backup";
import { isNative, shareFile } from "../native/bridge";

function downloadJson(filename: string, obj: any) {
  const blob = new Blob([JSON.stringify(obj, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export default function Settings({
  theme,
  onThemeToggle,
  onBack,
  trainingDaysPerWeek,
  onTrainingDaysChange,
  wristNotifications,
  onWristNotificationsChange,
}: {
  theme: Theme;
  onThemeToggle: () => void;
  onBack: () => void;
  trainingDaysPerWeek: 3 | 4;
  onTrainingDaysChange: (days: 3 | 4) => void;
  wristNotifications: boolean;
  onWristNotificationsChange: (on: boolean) => void;
}) {
  const [refresh, setRefresh] = useState(0);
  const plans = useMemo(() => getAllPlans(), [refresh]);
  const userPlanIds = useMemo(() => new Set(loadUserPlans().map((p: any) => p.id)), [refresh]);

  const onUpload = async (file: File) => {
    const text = await file.text();
    let parsed: any;
    try {
      parsed = JSON.parse(text);
    } catch {
      alert("Invalid JSON file.");
      return;
    }
    const err = validateUploadedPlan(parsed);
    if (err) {
      alert(err);
      return;
    }
    upsertUserPlan(parsed);
    setRefresh((x) => x + 1);
  };

  const exportData = () => {
    const now = new Date();
    const name = `trainer-backup-${now.toISOString().split('T')[0]}.json`;
    const backup = buildBackup(localStorage, now);
    if (isNative()) void shareFile(name, JSON.stringify(backup, null, 2));
    else downloadJson(name, backup);
  };

  const importData = async (file: File) => {
    const text = await file.text();
    try {
      const parsed = JSON.parse(text);
      const count = Object.keys(inspectBackup(parsed)).length;
      if (confirm(`This will overwrite ${count} saved item${count === 1 ? "" : "s"} (history, plans, loads, settings) with the backup. Continue?`)) {
        restoreBackup(localStorage, parsed);
        window.location.reload();
      }
    } catch {
      alert("Invalid backup file.");
    }
  };

  const resetData = () => {
    if (confirm("Are you sure? This will delete all your workout history and custom plans.")) {
      resetAllAppData();
      window.location.reload();
    }
  };

  return (
    <Screen title="Settings">
      <div style={{ display: "grid", gap: 20 }}>

        <Card title="Appearance">
          <Button onClick={onThemeToggle}>
            Switch to {theme === "dark" ? "Light" : "Dark"} Mode
          </Button>
        </Card>

        <Card title="Training Schedule">
          <div style={{ display: "grid", gap: 12 }}>
            <div style={{ fontSize: 14, fontWeight: 700, opacity: 0.8 }}>
              Training days per week
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              {([3, 4] as const).map((d) => (
                <button
                  key={d}
                  onClick={() => onTrainingDaysChange(d)}
                  style={{
                    padding: "14px",
                    background: trainingDaysPerWeek === d ? "var(--accent)" : "var(--bg)",
                    color: trainingDaysPerWeek === d ? "var(--accent-text)" : "var(--text)",
                    border: "var(--bw) solid var(--border)",
                    fontWeight: 950,
                    fontSize: 16,
                  }}
                >
                  {d === 3 ? "3 days" : "All days"}
                </button>
              ))}
            </div>
            <div style={{ fontSize: 12, opacity: 0.6 }}>
              3 days = the first 3 days of your plan. All days = every day in the plan.
            </div>
          </div>
        </Card>

        {isNative() && (
          <Card title="Wrist notifications">
            <div style={{ display: "grid", gap: 12 }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                {([true, false] as const).map((on) => (
                  <button
                    key={String(on)}
                    onClick={() => onWristNotificationsChange(on)}
                    style={{
                      padding: "14px",
                      background: wristNotifications === on ? "var(--accent)" : "var(--bg)",
                      color: wristNotifications === on ? "var(--accent-text)" : "var(--text)",
                      border: "var(--bw) solid var(--border)",
                      fontWeight: 950,
                      fontSize: 16,
                    }}
                  >
                    {on ? "On" : "Off"}
                  </button>
                ))}
              </div>
              <div style={{ fontSize: 12, opacity: 0.6 }}>
                In Mi Fitness, allow notifications from Functional Trainer.
              </div>
            </div>
          </Card>
        )}

        <Card title="Workout Plans">
          <div style={{ display: "grid", gap: 12 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              <label style={{
                border: "var(--bw) solid var(--border)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: 12,
                fontWeight: 950,
                textTransform: "uppercase",
                fontSize: 14,
                cursor: "pointer"
              }}>
                Upload Plan
                <input type="file" accept="application/json" style={{ display: "none" }} onChange={e => e.target.files?.[0] && onUpload(e.target.files[0])} />
              </label>
              <Button variant="ghost" onClick={() => downloadJson("example-plan.json", { id: "ex", name: "Example" })}>
                Example JSON
              </Button>
            </div>

            <div style={{ display: "grid", gap: 8, marginTop: 12 }}>
              {plans.map((p: any) => (
                <div key={p.id} style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "12px 14px",
                  border: "1px solid var(--border-light)",
                  background: "var(--card2)"
                }}>
                  <div style={{ fontWeight: 800 }}>{p.icon} {p.name}</div>
                  <div style={{ fontSize: 11, opacity: 0.6, textTransform: "uppercase" }}>
                    {userPlanIds.has(p.id) ? "Custom" : "System"}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Card>

        <Card title="Data Management">
          <div style={{ display: "grid", gap: 12 }}>
            <Button onClick={exportData}>Export History (JSON)</Button>
            <label style={{
              border: "var(--bw) solid var(--border)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: 12,
              fontWeight: 950,
              textTransform: "uppercase",
              fontSize: 14,
              cursor: "pointer",
              background: "var(--bg)"
            }}>
              Import Backup
              <input type="file" accept="application/json" style={{ display: "none" }} onChange={e => e.target.files?.[0] && importData(e.target.files[0])} />
            </label>
            <div style={{ height: 8 }} />
            <Button variant="danger" onClick={resetData}>Reset All Data</Button>
          </div>
        </Card>

        <Button variant="ghost" onClick={() => window.location.reload()}>
          Refresh App
        </Button>

        <div style={{ padding: "0 12px", opacity: 0.5, fontSize: 12, textAlign: "center", marginBottom: 40 }}>
          Functional Trainer v1.1 • Mobile-Only Block Design
        </div>
      </div>
    </Screen>
  );
}
