import type { Report } from "./types";
import { COUNTRIES, CURRENCIES, INTERVAL_SHORT } from "./data";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export function toNum(s: string): number | null {
  const n = parseFloat(s);
  return isNaN(n) ? null : n;
}

export function validUrl(s: string): boolean {
  return /^https?:\/\/.+/i.test((s || "").trim());
}

export function parseDate(s: string): number[] | null {
  if (!s) return null;
  const p = s.split("-").map(Number);
  if (p.length !== 3 || p.some((x) => isNaN(x))) return null;
  return p;
}

export function fmtDate(s: string): string {
  const a = parseDate(s);
  return a ? `${a[2]} ${MONTHS[a[1] - 1]} ${a[0]}` : "-";
}

export function diffYMD(from: number[], to: number[]): { y: number; m: number; d: number } {
  let y = to[0] - from[0];
  let m = to[1] - from[1];
  let d = to[2] - from[2];
  if (d < 0) { m -= 1; d += new Date(to[0], to[1] - 1, 0).getDate(); }
  if (m < 0) { y -= 1; m += 12; }
  return { y, m, d };
}

function ymdText(x: { y: number; m: number; d: number }): string {
  return `${x.y}y ${x.m}m ${x.d}d`;
}

export function ageText(dob: string, reportDate: string): string {
  const a = parseDate(dob);
  const r = parseDate(reportDate);
  if (!a || !r) return "-";
  return ymdText(diffYMD(a, r));
}

export function ageYears(dob: string, reportDate: string): number | null {
  const a = parseDate(dob);
  const r = parseDate(reportDate);
  if (!a || !r) return null;
  return diffYMD(a, r).y;
}

export function quarterOf(dob: string): number {
  const a = parseDate(dob);
  return a ? Math.floor((a[1] - 1) / 3) : -1;
}

export function contractText(exp: string, reportDate: string): string {
  const e = parseDate(exp);
  const r = parseDate(reportDate);
  if (!e || !r) return "";
  const ek = e[0] * 10000 + e[1] * 100 + e[2];
  const rk = r[0] * 10000 + r[1] * 100 + r[2];
  if (ek < rk) return "(expired)";
  return `(${ymdText(diffYMD(r, e))} left)`;
}

function trimZeros(s: string): string {
  return s.replace(/\.?0+$/, "");
}

export function abbr(n: number): string {
  if (n >= 1e6) return trimZeros((n / 1e6).toFixed(2)) + "M";
  if (n >= 1e3) return trimZeros((n / 1e3).toFixed(1)) + "K";
  return String(Math.round(n));
}

export function salaryText(r: Report): string {
  const lo = toNum(r.salaryMin);
  const hi = toNum(r.salaryMax);
  if (lo === null && hi === null) return "-";
  const x = lo === null ? (hi as number) : lo;
  const y = hi === null ? x : hi;
  const min = Math.min(x, y);
  const max = Math.max(x, y);
  const sym = CURRENCIES[r.currency] ?? "";
  const iv = INTERVAL_SHORT[r.interval] ?? "";
  if (min === max) return `${sym}${abbr(min)} ${iv}`;
  return `${sym}${abbr(min)} \u2013 ${sym}${abbr(max)} ${iv}`;
}

export function fileBase(name: string, reportDate: string): string {
  const words = name.trim().split(/\s+/).map((w) => w.replace(/[^\p{L}\p{N}]/gu, "")).filter(Boolean);
  const base = words.length ? words.join("-") : "Player-Name";
  const d = parseDate(reportDate);
  const dt = d ? `${String(d[2]).padStart(2, "0")}-${String(d[1]).padStart(2, "0")}-${d[0]}` : "DATE";
  return `${base}-REPORT-${dt}`;
}

export function proxied(u: string): string {
  return /^https?:\/\//i.test(u) ? "/api/img?u=" + encodeURIComponent(u) : u;
}

export function flagUrl(country: string): string {
  const key = Object.keys(COUNTRIES).find((k) => k.toLowerCase() === country.trim().toLowerCase());
  return key ? `https://flagcdn.com/w80/${COUNTRIES[key]}.png` : "";
}

export function lineStart(v: string, pos: number): number {
  return pos <= 0 ? 0 : v.lastIndexOf("\n", pos - 1) + 1;
}

export function normalizeBullets(v: string): string {
  return v.replace(/(^|\n)([ \t]*)[-*] /g, "$1$2\u2022 ");
}

export function toggleBullet(value: string, pos: number): { value: string; pos: number } {
  const ls = lineStart(value, pos);
  if (value.slice(ls, ls + 2) === "\u2022 ") {
    return { value: value.slice(0, ls) + value.slice(ls + 2), pos: Math.max(ls, pos - 2) };
  }
  return { value: value.slice(0, ls) + "\u2022 " + value.slice(ls), pos: pos + 2 };
}

export function bulletLines(text: string): { bullet: boolean; text: string }[] {
  return text.split("\n").map((l) => (l.startsWith("\u2022 ") ? { bullet: true, text: l.slice(2) } : { bullet: false, text: l }));
}

export function firstSentence(t: string): string {
  const s = t.replace(/\u2022 /g, "").trim();
  const m = s.match(/^[^.!?\n]*[.!?]?/);
  return m ? m[0].trim() : "";
}

export function localSuggest(r: Report): { pros: string; cons: string } {
  const age = ageYears(r.dob, r.reportDate);
  const pros: string[] = [];
  const cons: string[] = [];
  const add = (list: string[], label: string, t: string) => {
    const s = firstSentence(t);
    if (s) list.push(`\u2022 ${label}: ${s}`);
  };
  add(pros, "Technical", r.technical);
  add(pros, "Tactical", r.tactical);
  add(pros, "Social", r.social);
  if (age !== null && age <= 21) pros.push(`\u2022 Age ${age}: room to improve and strong resale value`);
  if (age !== null && age >= 33) cons.push(`\u2022 Age ${age}: short career runway and little resale value`);
  add(cons, "Physical", r.physical);
  return { pros: pros.join("\n"), cons: cons.join("\n") };
}

export function fileToDataUrl(file: File, max: number): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * k);
      c.height = Math.round(img.height * k);
      const ctx = c.getContext("2d");
      if (!ctx) { URL.revokeObjectURL(url); reject(new Error("canvas")); return; }
      ctx.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL("image/png"));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("load")); };
    img.src = url;
  });
}
