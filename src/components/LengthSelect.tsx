import { Card, Button } from "../ui/Primitives";
import type { SessionLength } from "../engine/plans";

const LENGTHS: { id: SessionLength; name: string; time: string; what: string }[] = [
  { id: "short", name: "Short", time: "30-35 min", what: "Warm-up, block 1, treadmill. Counts as a full day." },
  { id: "standard", name: "Standard", time: "45-50 min", what: "Warm-up, core, blocks 1-2, finisher, treadmill." },
  { id: "full", name: "Full", time: "52-60 min", what: "Standard plus block 3." },
];

export default function LengthSelect({
  dayTitle,
  optionalDay,
  onSelect,
  onSkipDay,
}: {
  dayTitle: string;
  optionalDay: boolean;
  onSelect: (l: SessionLength) => void;
  onSkipDay: () => void;
}) {
  return (
    <Card>
      <div style={{ display: "grid", gap: 12 }}>
        <div style={{ fontSize: 22, fontWeight: 900, letterSpacing: "-0.01em" }}>{dayTitle}</div>
        {optionalDay && (
          <div style={{ fontSize: 14, fontWeight: 700, opacity: 0.75, lineHeight: 1.35 }}>
            Optional day. Lift, just walk, or skip it.
          </div>
        )}

        {LENGTHS.map((l) => (
          <div key={l.id} style={{ display: "grid", gap: 6 }}>
            <Button variant={l.id === "standard" ? undefined : "ghost"} onClick={() => onSelect(l.id)}>
              {l.name} · {l.time}
            </Button>
            <div style={{ fontSize: 13, opacity: 0.75, lineHeight: 1.35 }}>{l.what}</div>
          </div>
        ))}

        {optionalDay && (
          <div style={{ display: "grid", gap: 10, marginTop: 8 }}>
            <Button variant="ghost" onClick={() => onSelect("walk")}>
              Just walk · 30 min
            </Button>
            <Button variant="ghost" onClick={onSkipDay}>
              Skip to Day 1
            </Button>
          </div>
        )}
      </div>
    </Card>
  );
}
