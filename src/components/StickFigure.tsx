import React from "react";
import { FIGURES, type Figure, type Prop } from "../figures/figures";
import { between, facing, mix, project, solve, type Joints, type V3 } from "../figures/rig";

const GEAR = "#ff5a00";
const TURN = "#1f7aff";
/** Clock value for a step shown already in position. */
const ARRIVED = 1e6;
const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const pts = (list: V3[]) => list.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");

/** One drawn moment: `ms` into the given step, seen from camera angle `spin`. */
export function Frame({ fig, step: index, ms, spin }: { fig: Figure; step: number; ms: number; spin: number }) {
  const n = fig.steps.length;
  const step = fig.steps[index];
  const prev = fig.steps[(index + n - 1) % n];
  const t = ease(Math.min(ms / step.move, 1));
  const j: Joints = between(prev.pose, step.pose, t);
  const at = (p: V3) => project(p, spin);

  const held = (s: typeof step): V3 => {
    const k = solve(s.pose);
    return s.ball ?? mix(k.lh, k.rh, 0.5);
  };
  const ball = prev.ball || step.ball ? mix(held(prev), held(step), t) : mix(j.lh, j.rh, 0.5);

  // Everything goes in one list, sorted so closer things are drawn over farther ones.
  const parts: { depth: number; el: React.ReactNode }[] = [];
  const put = (depth: number, el: React.ReactNode) =>
    parts.push({ depth, el: <React.Fragment key={parts.length}>{el}</React.Fragment> });

  const bone = (a: V3, b: V3, width = 5) => {
    const A = at(a);
    const B = at(b);
    const depth = (A[2] + B[2]) / 2;
    // Far bones fade; the outline keeps crossing bones readable.
    const solid = Math.round(40 + 60 * Math.min(Math.max((depth + 28) / 34, 0), 1));
    put(depth, (
      <g strokeLinecap="round">
        <line x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke="var(--card2)" strokeWidth={width + 3} strokeLinecap="butt" />
        <line x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} style={{ stroke: `color-mix(in srgb, var(--text) ${solid}%, var(--card2))` }} strokeWidth={width} />
      </g>
    ));
  };

  bone(j.lp, j.lk); bone(j.lk, j.lf); bone(j.lf, j.lToe, 4);
  bone(j.rp, j.rk); bone(j.rk, j.rf); bone(j.rf, j.rToe, 4);
  bone(j.ls, j.le); bone(j.le, j.lh);
  bone(j.rs, j.re); bone(j.re, j.rh);
  bone(j.lp, j.rp); bone(j.ls, j.rs); bone(j.hip, j.neck);

  const chest = [j.ls, j.rs, j.rp, j.lp].map(at);
  put(at(mix(j.hip, j.neck, 0.5))[2] - 0.5, <polygon points={pts(chest)} fill="var(--text)" opacity={0.14} />);

  const head = at(j.head);
  const nose = at(j.nose);
  put(head[2], <circle cx={head[0]} cy={head[1]} r={9} fill="var(--text)" stroke="var(--card2)" strokeWidth={1.5} />);
  put(nose[2] >= head[2] ? head[2] + 0.1 : head[2] - 0.1, <circle cx={nose[0]} cy={nose[1]} r={3.2} fill="var(--text)" stroke="var(--card2)" strokeWidth={1.2} />);

  const gear = (p: Prop) => {
    switch (p.kind) {
      case "kb": {
        const [x, y, d] = at(p.at === "both" ? mix(j.lh, j.rh, 0.5) : j[p.at]);
        return put(d + 6, (
          <g>
            <path d={`M${x - 5},${y + 5} Q${x},${y - 7} ${x + 5},${y + 5}`} fill="none" stroke={GEAR} strokeWidth={3} />
            <circle cx={x} cy={y + 10} r={8} fill={GEAR} />
          </g>
        ));
      }
      case "db": {
        const [x, y, d] = at(j[p.at]);
        return put(d + 6, (
          <g fill={GEAR}>
            <rect x={x - 9} y={y - 1.5} width={18} height={3} />
            <rect x={x - 11} y={y - 6} width={5} height={12} rx={1} />
            <rect x={x + 6} y={y - 6} width={5} height={12} rx={1} />
          </g>
        ));
      }
      case "ball": {
        const [x, y, d] = at(ball);
        return put(d + 4, <circle cx={x} cy={y} r={9} fill={GEAR} stroke="var(--card2)" strokeWidth={1.5} />);
      }
      case "bag": {
        const [x, y, d] = at(ball);
        return put(d + 4, <rect x={x - 14} y={y - 7} width={28} height={14} rx={6} fill={GEAR} />);
      }
      case "cable": {
        const a = at(p.from);
        const b = at(p.to === "both" ? mix(j.lh, j.rh, 0.5) : j[p.to]);
        const [foot, top] = [at([p.from[0], 0, p.from[2]]), at([p.from[0], 132, p.from[2]])];
        return put((a[2] + b[2]) / 2 + 4, (
          <g>
            {p.post !== false && <line x1={foot[0]} y1={foot[1]} x2={top[0]} y2={top[1]} stroke="var(--text)" strokeWidth={3} opacity={0.35} />}
            <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={GEAR} strokeWidth={2} />
            <rect x={a[0] - 4} y={a[1] - 7} width={8} height={14} fill={GEAR} />
          </g>
        ));
      }
      case "landmine": {
        const a = at(p.from);
        const end = p.to === "both" ? mix(j.lh, j.rh, 0.5) : j[p.to];
        const b = at(end);
        const plate = at(mix(end, p.from, 0.2));
        return put(b[2] + 6, (
          <g>
            <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={GEAR} strokeWidth={4} strokeLinecap="round" />
            <circle cx={plate[0]} cy={plate[1]} r={10} fill={GEAR} />
            <rect x={a[0] - 7} y={a[1] - 4} width={14} height={8} fill={GEAR} />
          </g>
        ));
      }
      case "bar": {
        const a = at([p.x, p.y, -(p.len ?? 58)]);
        const b = at([p.x, p.y, p.len ?? 58]);
        return put(-200, <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={GEAR} strokeWidth={p.r ?? 5} strokeLinecap="round" />);
      }
      case "barbell": {
        // Runs across the body, through the hands, the upper back or the hips.
        const [l, r] = p.at === "hands" ? [j.lh, j.rh] : p.at === "neck" ? [j.ls, j.rs] : [j.lp, j.rp];
        const mid = mix(l, r, 0.5);
        const len = Math.hypot(r[0] - l[0], r[1] - l[1], r[2] - l[2]) || 1;
        const end = (k: number): V3 => [mid[0] + ((r[0] - l[0]) / len) * k, mid[1] + ((r[1] - l[1]) / len) * k + (p.at === "hip" ? 7 : 0), mid[2] + ((r[2] - l[2]) / len) * k];
        const half = p.plates === false ? 32 : 46;
        const [a, b] = [at(end(-half)), at(end(half))];
        const bar = <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={GEAR} strokeWidth={3.5} strokeLinecap="round" />;
        put(at(mid)[2] + (p.at === "neck" ? -4 : 6), bar);
        if (p.plates !== false) {
          for (const c of [at(end(-half + 6)), at(end(half - 6))]) {
            put(c[2], <ellipse cx={c[0]} cy={c[1]} rx={6} ry={13} fill={GEAR} stroke="var(--card2)" strokeWidth={1.5} />);
          }
        }
        return;
      }
      case "band": {
        const a = at(j[p.a]);
        const b = at(j[p.b]);
        return put((a[2] + b[2]) / 2 + 6, <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={GEAR} strokeWidth={2.5} />);
      }
      case "pad": {
        const c = ([[p.a, -11], [p.b, -11], [p.b, 11], [p.a, 11]] as const).map(([[x, y], z]) => at([x, y, z]));
        const legs = [0.15, 0.85].map((k) => {
          const x = p.a[0] + (p.b[0] - p.a[0]) * k;
          return [at([x, p.a[1] + (p.b[1] - p.a[1]) * k, 0]), at([x, 0, 0])];
        });
        return put(-200, (
          <g>
            {legs.map(([a, b], i) => <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={GEAR} strokeWidth={3} opacity={0.6} />)}
            <polygon points={pts(c)} fill={GEAR} stroke={GEAR} strokeWidth={5} strokeLinejoin="round" />
          </g>
        ));
      }
      case "post": {
        const a = at([p.x, 0, p.z]);
        const b = at([p.x, 140, p.z]);
        return put(a[2], <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={GEAR} strokeWidth={4} />);
      }
      case "dome": {
        const [x, y] = at([p.x, 0, 0]);
        return put(-200, <path d={`M${x - 24},${y + 4} Q${x - 22},${y - 13} ${x},${y - 13} Q${x + 22},${y - 13} ${x + 24},${y + 4} Q${x},${y + 14} ${x - 24},${y + 4}Z`} fill={GEAR} />);
      }
      case "line": {
        const a = at([p.x, 0, -40]);
        const b = at([p.x, 0, 40]);
        return put(-200, <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={GEAR} strokeWidth={4} />);
      }
      case "box": {
        const [l, r, n, f] = [p.x - p.w / 2, p.x + p.w / 2, p.d / 2, -p.d / 2];
        const sides: V3[][] = [
          [[l, 0, f], [r, 0, f], [r, p.h, f], [l, p.h, f]],
          [[l, 0, n], [r, 0, n], [r, p.h, n], [l, p.h, n]],
          [[l, 0, f], [l, 0, n], [l, p.h, n], [l, p.h, f]],
          [[r, 0, f], [r, 0, n], [r, p.h, n], [r, p.h, f]],
          [[l, p.h, f], [r, p.h, f], [r, p.h, n], [l, p.h, n]],
        ];
        const depth = (s: V3[]) => s.reduce((sum, c) => sum + at(c)[2], 0);
        const top = sides.pop()!;
        return put(-200, (
          <g stroke="var(--card2)" strokeWidth={1.5} strokeLinejoin="round">
            {[...sides.sort((a, b) => depth(a) - depth(b)), top].map((s, i) => (
              <polygon key={i} points={pts(s.map(at))} style={{ fill: i === 4 ? GEAR : `color-mix(in srgb, ${GEAR} 70%, #000)` }} />
            ))}
          </g>
        ));
      }
      case "wall": {
        const c = ([[0, -40], [0, 40], [140, 40], [140, -40]] as const).map(([y, z]) => at([p.x, y, z]));
        return put(-200, <polygon points={pts(c)} fill={GEAR} opacity={0.3} stroke={GEAR} strokeWidth={1.5} />);
      }
    }
  };
  fig.props.forEach(gear);

  if (fig.turn === "chest") {
    const from = mix(j.hip, j.neck, 0.72);
    const a = at(from);
    const b = at([from[0] + j.chest[0] * 42, from[1] + j.chest[1] * 42, from[2] + j.chest[2] * 42]);
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const [ux, uy] = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
    const back = (k: number, wide: number): V3 => [b[0] - ux * k - uy * wide, b[1] - uy * k + ux * wide, 0];
    put(60, (
      <g>
        <polyline points={pts([a, back(10, 0)])} stroke={TURN} strokeWidth={4} fill="none" />
        <polygon points={pts([b, back(13, 7), back(13, -7)])} fill={TURN} />
      </g>
    ));
  }
  parts.sort((a, b) => a.depth - b.depth);

  // Floor ring, plus an arrow for where the chest points.
  const ring = Array.from({ length: 48 }, (_, i) => {
    const f = facing(i * 7.5);
    return at([f[0] * 62, 0, f[2] * 62]);
  });
  const f = facing(j.chestTurn);
  const side = facing(j.chestTurn + 90);
  const spot = (out: number, wide: number): V3 => at([f[0] * out + side[0] * wide, 0, f[2] * out + side[2] * wide]);

  return (
    <svg viewBox="0 0 200 200" role="img" aria-label={fig.steps.map((s) => s.say).join(" ")} style={{ display: "block", width: "100%", maxHeight: 340 }}>
      <polygon points={pts(ring)} fill="none" stroke="var(--text)" strokeWidth={1.2} opacity={0.3} />
      {fig.turn === "floor" && (
        <g>
          <polyline points={pts([spot(20, 0), spot(56, 0)])} stroke={TURN} strokeWidth={5} fill="none" />
          <polygon points={pts([spot(82, 0), spot(54, 17), spot(54, -17)])} fill={TURN} />
        </g>
      )}
      {parts.map((p) => p.el)}
    </svg>
  );
}

const corner: React.CSSProperties = { position: "absolute", top: 8, fontSize: 12, fontWeight: 800, opacity: 0.65, pointerEvents: "none" };

export default function StickFigure({ id }: { id: string }) {
  const fig = FIGURES[id];
  const [playing, setPlaying] = React.useState(
    () => !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
  );
  // Which step we are in, and how many ms into it (move first, then hold).
  const [clock, setClock] = React.useState({ step: 0, ms: ARRIVED });
  const [spin, setSpin] = React.useState(fig?.spin ?? 0);
  const drag = React.useRef<{ x: number; spin: number; moved: boolean } | null>(null);

  React.useEffect(() => {
    if (!fig || !playing) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(now - last, 100);
      last = now;
      setClock((c) => {
        const s = fig.steps[c.step];
        const ms = (c.ms === ARRIVED ? s.move : c.ms) + dt;
        return ms >= s.move + s.hold ? { step: (c.step + 1) % fig.steps.length, ms: 0 } : { step: c.step, ms };
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [fig, playing]);

  if (!fig) return null;

  const step = fig.steps[clock.step];

  return (
    <div style={{ border: "var(--bw) solid var(--border)", background: "var(--card2)" }}>
      <button
        onPointerDown={(e) => {
          drag.current = { x: e.clientX, spin, moved: false };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d) return;
          const dx = e.clientX - d.x;
          if (Math.abs(dx) > 6) d.moved = true;
          if (d.moved) setSpin(d.spin + dx * 0.7);
        }}
        onPointerCancel={() => { drag.current = null; }}
        onClick={() => {
          const dragged = drag.current?.moved;
          drag.current = null;
          if (!dragged) setPlaying((p) => !p);
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") setSpin((s) => s - 15);
          if (e.key === "ArrowRight") setSpin((s) => s + 15);
        }}
        aria-label={`${playing ? "Pause" : "Play"} the demo. Drag or use the arrow keys to spin it.`}
        // The swipe that changes workout screens must not see a spin drag.
        onTouchStart={(e) => e.stopPropagation()}
        onTouchEnd={(e) => e.stopPropagation()}
        style={{ display: "block", width: "100%", padding: 0, border: "none", background: "none", cursor: "grab", position: "relative", touchAction: "pan-y", userSelect: "none", WebkitUserSelect: "none" }}
      >
        <Frame fig={fig} step={clock.step} ms={clock.ms} spin={spin} />
        <span style={{ ...corner, left: 10, color: "var(--text)" }}>Drag to spin</span>
        <span style={{ ...corner, right: 10, color: "var(--text)" }}>{playing ? "Tap to pause" : "Tap to play"}</span>
        {(fig.anchor || fig.turn) && (
          <span style={{ display: "flex", flexWrap: "wrap", gap: "2px 14px", padding: "0 10px 8px", fontSize: 12, fontWeight: 800, color: "var(--text)", textAlign: "left" }}>
            {fig.anchor && <span><span style={{ color: GEAR }}>■</span> Anchor: {fig.anchor}</span>}
            {fig.turn && <span><span style={{ color: TURN }}>➤</span> Chest direction</span>}
          </span>
        )}
      </button>
      <div style={{ display: "flex", borderTop: "var(--bw) solid var(--border)" }}>
        {fig.steps.map((s, i) => {
          const on = i === clock.step;
          return (
            <button
              key={i}
              onClick={() => { setPlaying(false); setClock({ step: i, ms: ARRIVED }); }}
              aria-label={`Step ${i + 1}: ${s.say}`}
              aria-pressed={on}
              style={{ flex: 1, height: 44, border: "none", borderLeft: i ? "var(--bw) solid var(--border)" : "none", background: on ? "var(--text)" : "transparent", color: on ? "var(--bg)" : "var(--text)", fontWeight: 900, fontSize: 16, cursor: "pointer" }}
            >
              {i + 1}
            </button>
          );
        })}
      </div>
      <div style={{ padding: "10px 12px", minHeight: 66, boxSizing: "border-box", borderTop: "var(--bw) solid var(--border)", fontSize: 15, lineHeight: 1.5, fontWeight: 800 }}>
        {step.say}
      </div>
    </div>
  );
}
