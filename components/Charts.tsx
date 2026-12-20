import type { RadarCfg } from "../lib/data";
import { COLORS, FORMATIONS, PALETTE } from "../lib/data";
import type { Theme } from "../lib/types";
import { clamp } from "../lib/utils";

// Foot icon: "Foot" by Templarian (public domain), from SVG Repo. Left foot as drawn, right foot mirrored.
const FOOT_PATH = "M 44.5,18.5C 45.8807,18.5 47,20.2909 47,22.5C 47,24.7091 45.8807,26.5 44.5,26.5C 43.1193,26.5 42,24.7091 42,22.5C 42,20.2909 43.1193,18.5 44.5,18.5 Z M 39.25,19.75C 40.0784,19.75 40.75,20.8693 40.75,22.25C 40.75,23.6307 40.0784,24.75 39.25,24.75C 38.4216,24.75 37.75,23.6307 37.75,22.25C 37.75,20.8693 38.4216,19.75 39.25,19.75 Z M 35,21C 35.8284,21 36.5,21.8954 36.5,23C 36.5,24.1046 35.8284,25 35,25C 34.1716,25 33.5,24.1046 33.5,23C 33.5,21.8954 34.1716,21 35,21 Z M 31.5,23.25C 32.3284,23.25 33,24.1454 33,25.25C 33,26.3546 32.3284,27.25 31.5,27.25C 30.6716,27.25 30,26.3546 30,25.25C 30,24.1454 30.6716,23.25 31.5,23.25 Z M 28.75,26.75C 29.3023,26.75 29.75,27.4216 29.75,28.25C 29.75,29.0784 29.3023,29.75 28.75,29.75C 28.1977,29.75 27.75,29.0784 27.75,28.25C 27.75,27.4216 28.1977,26.75 28.75,26.75 Z M 34,27.5C 43,23 49.2428,31.3086 42,40C 37,46 51.1334,55.5428 42,57.5C 35,59 37.1925,49.8978 35,46C 26,30 34,27.5 34,27.5 Z";

export function FootIcon({ color, mirror, theme }: { color: string; mirror?: boolean; theme: Theme }) {
  const c = COLORS[theme];
  return (
    <svg viewBox="24 16 28 46" width={34} height={56} aria-hidden="true">
      <g transform={mirror ? "translate(76,0) scale(-1,1)" : undefined}>
        <path d={FOOT_PATH} fill={color} stroke={c.borderStrong} strokeWidth={0.5} strokeLinejoin="round" />
      </g>
    </svg>
  );
}

export function QuarterBar({ q, theme }: { q: number; theme: Theme }) {
  const c = COLORS[theme];
  return (
    <svg viewBox="0 0 30 9" width={28} height={9} aria-hidden="true">
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={i * 7.6} y={0.5} width={6.8} height={8} rx={1.2} fill={i === q ? c.accent : c.neutral} stroke={c.borderStrong} strokeWidth={0.6} />
      ))}
    </svg>
  );
}

const MARK_FILL = ["", "#3BA55C", "#F2C94C"];
const MARK_STROKE = ["", "#1d6b38", "#b8901a"];
const MARK_NAME = ["not selected", "best position", "secondary position"];

interface PitchProps { formation: string; marks: number[]; label: string; theme: Theme; onToggle?: (i: number) => void; }

export function Pitch({ formation, marks, label, theme, onToggle }: PitchProps) {
  const c = COLORS[theme];
  const pts = FORMATIONS[formation] || [];
  const line = { stroke: c.borderStrong, strokeWidth: 0.8, fill: "none" };
  return (
    <svg viewBox="0 0 100 140" className="pitch-svg" role="group" aria-label={label}>
      <rect x="2" y="2" width="96" height="136" rx="2" fill={c.neutral} stroke={c.borderStrong} strokeWidth="0.8" />
      <line x1="2" y1="70" x2="98" y2="70" {...line} />
      <circle cx="50" cy="70" r="11" {...line} />
      <rect x="22" y="2" width="56" height="20" {...line} />
      <rect x="38" y="2" width="24" height="7" {...line} />
      <rect x="22" y="118" width="56" height="20" {...line} />
      <rect x="38" y="131" width="24" height="7" {...line} />
      {pts.map((p, i) => {
        const m = marks[i] || 0;
        return (
          <circle
            key={i}
            cx={p[1]}
            cy={p[2]}
            r={6}
            fill={m === 0 ? c.surface2 : MARK_FILL[m]}
            stroke={m === 0 ? c.borderStrong : MARK_STROKE[m]}
            strokeWidth={1.2}
            className={onToggle ? "dot" : undefined}
            role={onToggle ? "button" : undefined}
            tabIndex={onToggle ? 0 : undefined}
            aria-label={`${p[0]}, ${MARK_NAME[m]}`}
            onClick={onToggle ? () => onToggle(i) : undefined}
            onKeyDown={onToggle ? (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onToggle(i); } } : undefined}
          >
            <title>{p[0]}</title>
          </circle>
        );
      })}
    </svg>
  );
}

const CX = 79;
const CY = 62;
const R = 36;

function pt(a: number, r: number): number[] {
  const t = (a * Math.PI) / 180;
  return [CX + r * Math.cos(t), CY + r * Math.sin(t)];
}

function f1(n: number): string {
  return n.toFixed(1);
}

interface RadarProps { cfg: RadarCfg; values: string[]; theme: Theme; }

export function Radar({ cfg, values, theme }: RadarProps) {
  const pal = PALETTE[theme];
  const c = COLORS[theme];
  const n = cfg.attrs.length;
  const step = 360 / n;
  const ang = (k: number): number => -90 + k * step;

  const vals: (number | null)[] = cfg.attrs.map((_, i) => {
    const raw = values[i];
    if (raw === undefined || raw === "") return null;
    const x = parseFloat(raw);
    return isNaN(x) ? null : clamp(x, 0, 10);
  });
  const any = vals.some((v) => v !== null);

  const runs: { s: number; e: number; cat: string }[] = [];
  cfg.attrs.forEach((at, i) => {
    const last = runs[runs.length - 1];
    if (last && last.cat === at.cat) last.e = i;
    else runs.push({ s: i, e: i, cat: at.cat });
  });

  const poly = vals.map((v, k) => {
    const q = pt(ang(k), (R * (v || 0)) / 10);
    return f1(q[0]) + "," + f1(q[1]);
  }).join(" ");

  return (
    <div className="radar-wrap">
      <svg viewBox="0 0 158 124" preserveAspectRatio="xMidYMid meet" className="radar-svg" role="img" aria-label={cfg.title}>
        {cfg.attrs.map((at, i) => {
          const p0 = pt(ang(i) - step / 2, R);
          const p1 = pt(ang(i) + step / 2, R);
          return <path key={"s" + i} d={`M${CX} ${CY} L${f1(p0[0])} ${f1(p0[1])} A${R} ${R} 0 0 1 ${f1(p1[0])} ${f1(p1[1])} Z`} fill={pal[at.cat]} fillOpacity={0.12} />;
        })}
        {[1, 2, 3, 4, 5].map((i) => (
          <circle key={"r" + i} cx={CX} cy={CY} r={(R * i) / 5} fill="none" stroke={c.borderStrong} strokeWidth={0.4} strokeDasharray="1.5 1.5" />
        ))}
        <circle cx={CX} cy={CY} r={R} fill="none" stroke={c.borderStrong} strokeWidth={0.6} />
        {cfg.attrs.map((_, i) => {
          const e = pt(ang(i), R);
          return <line key={"a" + i} x1={CX} y1={CY} x2={f1(e[0])} y2={f1(e[1])} stroke={c.borderStrong} strokeWidth={0.4} />;
        })}
        {runs.map((run, i) => {
          const a0 = ang(run.s) - step / 2;
          const a1 = ang(run.e) + step / 2;
          const q0 = pt(a0, R + 3);
          const q1 = pt(a1, R + 3);
          return <path key={"c" + i} d={`M${f1(q0[0])} ${f1(q0[1])} A${R + 3} ${R + 3} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${f1(q1[0])} ${f1(q1[1])}`} fill="none" stroke={pal[run.cat]} strokeOpacity={0.85} strokeWidth={2} />;
        })}
        {any ? (
          <polygon points={poly} fill="#5B7DB8" fillOpacity={0.3} stroke={c.text} strokeOpacity={0.85} strokeWidth={1.1} strokeLinejoin="round" />
        ) : (
          <text x={CX} y={CY + 2} textAnchor="middle" fontSize={6.5} fill={c.textMuted}>Enter ratings to build the chart</text>
        )}
        {cfg.attrs.map((at, i) => {
          const col = pal[at.cat];
          const a = ang(i);
          const sn = Math.sin((a * Math.PI) / 180);
          const lp = pt(a, R + (sn > 0.95 ? 11 : sn < -0.95 ? 10 : 8));
          const cs = Math.cos((a * Math.PI) / 180);
          const anchor = cs > 0.25 ? "start" : cs < -0.25 ? "end" : "middle";
          const y0 = lp[1] - (at.lines.length - 1) * 3.6 + 2.2;
          const v = vals[i];
          const q = v === null ? null : pt(a, (R * v) / 10);
          const tg = v === null ? null : pt(a, (R * v) / 10 + 7);
          const txt = v === null ? "" : v % 1 === 0 ? String(v) : v.toFixed(1);
          return (
            <g key={"l" + i}>
              {at.lines.map((ln, k) => (
                <text key={k} x={f1(lp[0])} y={f1(y0 + k * 7)} textAnchor={anchor} fontSize={6.1} fontWeight={600} fill={col}>{ln}</text>
              ))}
              {q && tg ? (
                <g>
                  <circle cx={f1(q[0])} cy={f1(q[1])} r={2} fill={col} stroke={c.surface2} strokeWidth={0.8} />
                  <rect x={f1(tg[0] - 5.5)} y={f1(tg[1] - 3.5)} width={11} height={7} rx={1.5} fill={c.surface2} stroke={col} strokeWidth={0.6} />
                  <text x={f1(tg[0])} y={f1(tg[1] + 2)} textAnchor="middle" fontSize={5.2} fontWeight={700} fill={col}>{txt}</text>
                </g>
              ) : null}
            </g>
          );
        })}
      </svg>
      <div className="legend">
        {cfg.cats.map((k) => (
          <span key={k[0]} className="lg-item"><span className="lg-sw" style={{ background: pal[k[0]] }} />{k[1]}</span>
        ))}
      </div>
    </div>
  );
}
