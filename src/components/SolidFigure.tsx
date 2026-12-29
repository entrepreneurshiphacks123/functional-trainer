// A solid 3D body drawn from the same rig as the stick figures. One full-screen shader, no library.
import React from "react";
import StickFigure from "./StickFigure";
import { SOLID, type SolidMove } from "../figures/solid";
import { add, between, cross, dot, unit, type Joints, type V3 } from "../figures/rig";

const VERT = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";
const FRAG = `precision highp float;
uniform vec2 R;uniform vec3 J[17];uniform vec3 cA,cU,cF,pA,pU,pF,sq,eye,cr,cu,cd,bg,db;uniform float roller,turned,high;
const float FL=-1.;
float cap(vec3 p,vec3 a,vec3 b,float ra,float rb,float bulge){vec3 q=p-a,v=b-a;float h=clamp(dot(q,v)/dot(v,v),0.,1.);return length(q-v*h)-mix(ra,rb,h)-bulge*sin(3.1416*h);}
float ell(vec3 p,vec3 c,vec3 A,vec3 U,vec3 F,vec3 r){vec3 q=p-c;q=vec3(dot(q,A),dot(q,U),dot(q,F));float k=length(q/r);return k*(k-1.)/max(length(q/(r*r)),.001);}
float cyl(vec3 p,vec3 a,vec3 b,float r){vec3 v=b-a;float l=length(v);v/=l;float y=dot(p-a,v);float x=length(p-a-v*y)-r;y=abs(y-l*.5)-l*.5;return min(max(x,y),0.)+length(max(vec2(x,y),0.));}
float sm(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float arrow(vec3 p,vec3 d){vec3 o=high>.5?mix(J[2],J[1],.62)+d*5.:J[2]+d*6.;float k=high>.5?1.25:1.;return min(cap(p,o,o+d*25.,1.5*k,1.5*k,0.),cap(p,o+d*25.,o+d*(24.+12.*k),4.6*k,.2,0.));}
float shirt(vec3 p){float d=ell(p,mix(J[2],J[1],.70),cA,cU,cF,vec3(9.6,13.5,6.4));
 d=sm(d,ell(p,mix(J[2],J[1],.32),normalize(cA+pA),cU,normalize(cF+pF),vec3(7.6,12.,5.6)),6.);
 vec3 dn=cU*2.6;d=sm(d,cap(p,J[1]-cU*1.,J[3]-dn,3.2,3.7,0.),5.);d=sm(d,cap(p,J[1]-cU*1.,J[4]-dn,3.2,3.7,0.),5.);
 d=sm(d,cap(p,J[3]-dn,mix(J[3],J[7],.58),4.1,3.8,.3),4.);return sm(d,cap(p,J[4]-dn,mix(J[4],J[8],.58),4.1,3.8,.3),4.);}
float shorts(vec3 p){float d=ell(p,J[2]+pU*1.,pA,pU,pF,vec3(9.2,7.6,7.2));
 return min(sm(d,cap(p,J[5],mix(J[5],J[11],.62),6.6,6.3,0.),4.),sm(d,cap(p,J[6],mix(J[6],J[12],.62),6.6,6.3,0.),4.));}
float leg(vec3 p,vec3 h,vec3 k,vec3 a){return min(cap(p,h,k,5.6,4.1,.5),cap(p,k,a+vec3(0.,1.,0.),4.0,2.4,1.1));}
float skin(vec3 p){float d=ell(p,J[0],cA,cU,cF,vec3(5.9,7.8,6.9));d=sm(d,length(p-J[0]-cF*6.5+cU*.8)-.8,1.6);
 d=sm(d,cap(p,J[1]-cU*1.,J[0]-cU*3.,3.4,3.2,0.),2.);
 d=min(d,min(cap(p,mix(J[3],J[7],.3),J[7],3.1,2.8,.3),cap(p,J[7],J[9],2.8,2.,.5)));d=min(d,min(cap(p,mix(J[4],J[8],.3),J[8],3.1,2.8,.3),cap(p,J[8],J[10],2.8,2.,.5)));
 d=min(d,min(length(p-J[9])-2.9,length(p-J[10])-2.9));
 return min(d,min(leg(p,J[5],J[11],J[13]),leg(p,J[6],J[12],J[14])));}
float shoe1(vec3 p,vec3 a,vec3 t){vec3 d=normalize(t-a);return cap(p,a-d*2.6,t-d*1.5,3.1,2.5,0.);}
float shoes(vec3 p){return min(shoe1(p,J[13],J[15]),shoe1(p,J[14],J[16]));}
float bell(vec3 p,vec3 h){return min(cyl(p,h-db*6.,h+db*6.,1.2),min(cyl(p,h-db*10.5,h-db*4.8,4.6),cyl(p,h+db*4.8,h+db*10.5,4.6))-.4);}
float gear(vec3 p){if(roller>.5){vec3 a=J[12]+vec3(4.3,0.,0.);vec3 b=vec3(57.5,a.y,a.z);float g=.35*smoothstep(-.2,.6,sin(p.x*1.5));return cyl(p,a,b,6.2)-g;}return min(bell(p,J[9]),bell(p,J[10]));}
float mark(vec3 p){return arrow(p,pF);}
float ghost(vec3 p){return arrow(p,sq);}
float body(vec3 p){return min(min(shirt(p),shorts(p)),min(skin(p),shoes(p)));}
float solid(vec3 p){return min(body(p),gear(p));}
float map(vec3 p){float d=min(solid(p),mark(p));if(turned>.12)d=min(d,ghost(p));return d;}
vec3 color(vec3 p){float best=shirt(p);vec3 c=vec3(.17,.18,.2);if(high>.5){vec3 w=p-J[2];if(dot(w,cF)>1.5&&abs(dot(w,cA))<2.3)c=vec3(.93);}float d=shorts(p);if(d<best){best=d;c=vec3(.07,.40,1.);if(dot(p-J[2],pU)>6.0&&dot(p-J[2],pF)<7.6)c=vec3(1.);}
 d=skin(p);if(d<best){best=d;c=vec3(.80,.60,.47);vec3 q=p-J[0];if(length(q)<9.&&dot(q,cF)<2.+dot(q,cU)*.25&&dot(q,cU)>-3.5||length(q)<9.&&dot(q,cU)>5.)c=vec3(.16,.12,.1);}
 d=shoes(p);if(d<best){best=d;c=vec3(.95);if(p.y<-.0)c=vec3(.3);}
 d=gear(p);if(d<best){best=d;c=vec3(1.,.35,0.);}
 d=mark(p);if(d<best){best=d;c=vec3(.07,.40,1.);}
 if(turned>.12){d=ghost(p);if(d<best)c=vec3(.62,.65,.7);}return c;}
vec3 nor(vec3 p){vec2 e=vec2(.05,-.05);return normalize(e.xyy*map(p+e.xyy)+e.yyx*map(p+e.yyx)+e.yxy*map(p+e.yxy)+e.xxx*map(p+e.xxx));}
float shadow(vec3 o,vec3 l){float r=1.,t=1.2;for(int i=0;i<26;i++){float h=body(o+l*t);h=min(h,gear(o+l*t));r=min(r,9.*h/t);t+=clamp(h,1.4,9.);if(r<.01||t>130.)break;}return clamp(r,0.,1.);}
void main(){vec2 u=(2.*gl_FragCoord.xy-R)/R.y;vec3 rd=normalize(cr*u.x+cu*u.y+cd*4.2);vec3 l=normalize(cr*-.45+vec3(0.,1.15,0.)-cd*.75);
 vec3 col=bg;float tf=(FL-eye.y)/rd.y;float t=max(dot(J[2]-eye,rd)-125.,1.);bool hit=false;
 for(int i=0;i<110;i++){float d=map(eye+rd*t);if(d<.04){hit=true;break;}t+=d*.86;if(t>dot(J[2]-eye,rd)+140.||(tf>0.&&t>tf))break;}
 if(hit){vec3 p=eye+rd*t,n=nor(p);vec3 c=color(p);float s=shadow(p+n*.6,l);float df=max(dot(n,l),0.)*mix(.3,1.,s);
  float ao=clamp(solid(p+n*4.)/4.,.35,1.);float rim=pow(1.-max(dot(n,-rd),0.),3.);
  col=c*(.50*ao*(.75+.25*n.y)+.72*df)+rim*.10+pow(max(dot(reflect(rd,n),l),0.),24.)*.10*s;col=pow(col,vec3(.92));if(high>.5&&mark(p)<.08)col=mix(col,vec3(.10,.46,1.),.6);}
 else if(roller>.5&&rd.x>0.&&eye.x<58.&&(tf<0.||(58.-eye.x)/rd.x<tf)){vec3 p=eye+rd*((58.-eye.x)/rd.x);
  float s=shadow(p-vec3(.4,0.,0.),l);float ao=clamp(solid(p-vec3(4.,0.,0.))/9.+.2,0.,1.);vec3 w=p.y<9.?bg*1.02:bg*vec3(.84,.87,.905);if(abs(p.y-9.)<.35)w*=.86;
  col=mix(w*mix(.70,1.,s)*mix(.8,1.,ao),bg,smoothstep(130.,420.,length(p-J[2])));}
 else if(tf>0.){vec3 p=eye+rd*tf;float r=length(p.xz);float s=shadow(p+vec3(0.,.3,0.),l);float ao=clamp(solid(p+vec3(0.,3.,0.))/9.+.25,.0,1.);
  float f=1.-smoothstep(58.,92.,r);vec3 g=bg*mix(1.,.93,f);col=mix(bg,g*mix(.62,1.,s)*mix(.8,1.,ao),f);}
 gl_FragColor=vec4(col,1.);}`;

/** Clock value for a step shown already in position. */
const ARRIVED = 1e6;
const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const sub = (a: V3, b: V3) => add(a, b, -1);

/** A lifted foot points its toes down and away, not flat in the air. */
const liftedToe = (knee: V3, ankle: V3, toe: V3): V3 => {
  if (ankle[1] < 20) return toe;
  const shin = unit(sub(ankle, knee));
  const down: V3 = [0, -1, 0];
  return add(ankle, unit(add(add(down, shin, -dot(down, shin)), shin, 0.5)), 10);
};

class Painter {
  gl: WebGLRenderingContext;
  prog: WebGLProgram;
  private slots: Record<string, WebGLUniformLocation | null> = {};
  constructor(public canvas: HTMLCanvasElement) {
    const gl = canvas.getContext("webgl", { preserveDrawingBuffer: true, antialias: false })!;
    if (!gl) throw new Error("no webgl");
    this.gl = gl;
    this.prog = gl.createProgram()!;
    for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? "shader");
      gl.attachShader(this.prog, s);
    }
    gl.linkProgram(this.prog); gl.useProgram(this.prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.bindAttribLocation(this.prog, 0, "a");
    gl.vertexAttribPointer(gl.getAttribLocation(this.prog, "a"), 2, gl.FLOAT, false, 0, 0);
  }
  private at(name: string) {
    return (this.slots[name] ??= this.gl.getUniformLocation(this.prog, name));
  }
  draw(m: SolidMove, step: number, ms: number, spin: number, bg: V3) {
    const { gl, canvas } = this;
    const n = m.fig.steps.length;
    const s = m.fig.steps[step];
    const before = (step + n - 1) % n;
    const part = ease(Math.min(ms / s.move, 1));
    const j: Joints = m.at ? m.at(before, step, part) : between(m.fig.steps[before].pose, s.pose, part);
    const v = (k: string, x: V3) => gl.uniform3f(this.at(k), ...x);
    const U = unit(sub(j.neck, j.hip));
    const frame = (left: V3, right: V3) => { const A = unit(sub(left, right)); return [A, unit(cross(A, U))] as const; };
    const [cA, cF] = frame(j.ls, j.rs);
    const [pA, pF] = frame(j.lp, j.rp);
    const all = [j.head, j.neck, j.hip, j.ls, j.rs, j.lp, j.rp, j.le, j.re, j.lh, j.rh, j.lk, j.rk, j.lf, j.rf, liftedToe(j.lk, j.lf, j.lToe), liftedToe(j.rk, j.rf, j.rToe)];
    gl.uniform3fv(this.at("J"), new Float32Array(all.flat()));
    // "Square" is the hips before they turn, tipped by the same hinge.
    const sq = m.at ? m.square : unit(add(m.square, U, -dot(m.square, U)));
    v("cA", cA); v("cU", U); v("cF", cF); v("pA", pA); v("pU", U); v("pF", pF); v("sq", sq);
    gl.uniform1f(this.at("high"), m.mark === "chest" ? 1 : 0); v("bg", bg);
    v("db", unit([cF[0], 0, cF[2]]));
    gl.uniform1f(this.at("turned"), m.at && step < 2 ? 0 : Math.acos(Math.min(dot(pF, sq), 1)));
    gl.uniform1f(this.at("roller"), m.gear === "roller" ? 1 : 0);
    const { el } = m;
    const [high, dist] = [0, 1].map((i) => m.cams[before][i] + (m.cams[step][i] - m.cams[before][i]) * part);
    const a = (spin * Math.PI) / 180;
    const back: V3 = [-Math.sin(a) * Math.cos(el), Math.sin(el), Math.cos(a) * Math.cos(el)];
    const cd: V3 = [-back[0], -back[1], -back[2]];
    const cr: V3 = [Math.cos(a), 0, Math.sin(a)];
    const wide = canvas.width / canvas.height;
    v("eye", add([m.aim[0], high, m.aim[1]], back, dist * Math.max(1, 1.12 / wide))); v("cd", cd); v("cr", cr); v("cu", cross(cr, cd));
    gl.uniform2f(this.at("R"), canvas.width, canvas.height);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}

/** The card behind the figure, so it follows the app's theme. Lifted in dark mode, or the black shirt disappears. */
const cardColor = (el: Element): V3 => {
  const [r, g, b] = (getComputedStyle(el).backgroundColor.match(/[\d.]+/g) ?? ["248", "249", "250"]).map(Number);
  const lift = r + g + b < 200 ? 62 : 0;
  return [(r + lift) / 255, (g + lift) / 255, (b + lift) / 255];
};

const swatch = (color: string): React.CSSProperties => ({ display: "inline-block", width: 12, height: 12, marginRight: 6, verticalAlign: -1, background: color });

export default function SolidFigure({ id }: { id: string }) {
  const move = SOLID[id];
  const { fig } = move;
  const [playing, setPlaying] = React.useState(() => !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
  const [step, setStep] = React.useState(0);
  const [thumbs, setThumbs] = React.useState<string[]>([]);
  const [failed, setFailed] = React.useState(false);
  // A phone can drop the drawing context in the background. A new canvas gets a new one.
  const [canvasKey, setCanvasKey] = React.useState(0);
  const box = React.useRef<HTMLDivElement>(null);
  const canvas = React.useRef<HTMLCanvasElement>(null);
  const live = React.useRef({ step: 0, ms: ARRIVED, spin: fig.spin, playing, seen: true, dirty: true });
  const drag = React.useRef<{ x: number; spin: number; moved: boolean } | null>(null);
  live.current.playing = playing;

  React.useEffect(() => {
    const el = canvas.current;
    if (!el || !box.current) return;
    const card = box.current;
    let painter: Painter;
    try {
      painter = new Painter(el);
    } catch {
      setFailed(true);
      return;
    }
    el.width = 264;
    el.height = 220;
    setThumbs(fig.steps.map((_, i) => { painter.draw(move, i, ARRIVED, fig.spin, cardColor(card)); return el.toDataURL(); }));

    const size = () => {
      const k = Math.min(window.devicePixelRatio || 1, 1.6);
      el.width = Math.max(1, Math.round(el.clientWidth * k));
      el.height = Math.max(1, Math.round(el.clientHeight * k));
      live.current.dirty = true;
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => { live.current.seen = e.isIntersecting; });
    io.observe(el);
    const lost = () => setCanvasKey((k) => k + 1);
    el.addEventListener("webglcontextlost", lost);
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const c = live.current;
      const dt = Math.min(now - last, 100);
      last = now;
      if (c.playing && c.seen) {
        const s = fig.steps[c.step];
        c.ms = (c.ms === ARRIVED ? s.move : c.ms) + dt;
        c.dirty = true;
        if (c.ms >= s.move + s.hold) {
          c.step = (c.step + 1) % fig.steps.length;
          c.ms = 0;
          setStep(c.step);
        }
      }
      if (c.dirty && c.seen) {
        painter.draw(move, c.step, c.ms, c.spin, cardColor(card));
        c.dirty = false;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      el.removeEventListener("webglcontextlost", lost);
    };
  }, [move, fig, canvasKey]);

  if (failed) return <StickFigure id={id} />;

  const turnTo = (spin: number) => Object.assign(live.current, { spin, dirty: true });

  return (
    <div ref={box} style={{ border: "var(--bw) solid var(--border)", background: "var(--card2)" }}>
      <button
        onPointerDown={(e) => {
          drag.current = { x: e.clientX, spin: live.current.spin, moved: false };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d) return;
          const dx = e.clientX - d.x;
          if (Math.abs(dx) > 6) d.moved = true;
          if (d.moved) turnTo(d.spin + dx * 0.6);
        }}
        onPointerCancel={() => { drag.current = null; }}
        onClick={() => {
          const dragged = drag.current?.moved;
          drag.current = null;
          if (!dragged) setPlaying((p) => !p);
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") turnTo(live.current.spin - 15);
          if (e.key === "ArrowRight") turnTo(live.current.spin + 15);
        }}
        aria-label={`${playing ? "Pause" : "Play"} the demo. Drag or use the arrow keys to spin it.`}
        // The swipe that changes workout screens must not see a spin drag.
        onTouchStart={(e) => e.stopPropagation()}
        onTouchEnd={(e) => e.stopPropagation()}
        style={{ display: "block", width: "100%", padding: 0, border: "none", background: "none", cursor: "grab", position: "relative", touchAction: "pan-y", userSelect: "none", WebkitUserSelect: "none" }}
      >
        <canvas key={canvasKey} ref={canvas} style={{ display: "block", width: "100%", height: 340 }} />
        <span style={{ position: "absolute", left: 12, bottom: 8, fontSize: 13, fontWeight: 800, opacity: 0.7, color: "var(--text)", pointerEvents: "none" }}>
          {playing ? "Tap to pause, drag to spin" : "Tap to play, drag to spin"}
        </span>
      </button>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "2px 16px", padding: "8px 12px", borderTop: "var(--bw) solid var(--border)", fontSize: 13, fontWeight: 800 }}>
        <span><span style={swatch("#1f7aff")} />{move.key}</span>
        <span><span style={swatch("#9ea5b2")} />Where you started</span>
      </div>
      {fig.steps.map((s, i) => {
        const on = i === step;
        return (
          <button
            key={i}
            onClick={() => { setPlaying(false); setStep(i); Object.assign(live.current, { step: i, ms: ARRIVED, dirty: true }); }}
            aria-pressed={on}
            style={{ display: "grid", gridTemplateColumns: "108px 1fr", gap: 14, alignItems: "center", width: "100%", minHeight: 90, padding: "0 12px 0 0", border: "none", borderTop: "var(--bw) solid var(--border)", background: on ? "var(--text)" : "transparent", color: on ? "var(--bg)" : "var(--text)", textAlign: "left", fontFamily: "inherit", fontSize: 15, lineHeight: 1.4, fontWeight: 800, cursor: "pointer" }}
          >
            {thumbs[i] ? <img src={thumbs[i]} alt="" style={{ display: "block", width: 108, height: 90, objectFit: "cover" }} /> : <span />}
            <span>{i + 1}. {s.say}</span>
          </button>
        );
      })}
    </div>
  );
}
