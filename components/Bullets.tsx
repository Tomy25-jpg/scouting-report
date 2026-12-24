"use client";

import { useLayoutEffect, useRef } from "react";
import type { ChangeEvent, KeyboardEvent, ReactNode, RefObject } from "react";
import type { NotePoint } from "../lib/types";
import { bulletLines, lineStart, normalizeBullets, pointLabel } from "../lib/utils";

// The one maximum font size for every notes box and the pros and cons. Change this single number to change it everywhere.
export const MAX_FONT = 10;
const MIN_FONT = 1;

function fits(el: HTMLElement): boolean {
  return el.scrollHeight <= el.clientHeight + 1;
}

// Uses the biggest font size (up to max) at which all the text still fits inside its box. There is no minimum.
function fitText(el: HTMLElement, max: number) {
  el.style.fontSize = max + "px";
  if (fits(el)) return;
  let lo = MIN_FONT;
  let hi = max;
  for (let i = 0; i < 12; i++) {
    const mid = (lo + hi) / 2;
    el.style.fontSize = mid + "px";
    if (fits(el)) lo = mid;
    else hi = mid;
  }
  el.style.fontSize = lo + "px";
}

export function useFit(ref: RefObject<HTMLElement | null>, max: number, deps: unknown[]) {
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const run = () => fitText(el, max);
    run();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(run);
    ro.observe(el);
    return () => ro.disconnect();
  }, deps);
}

// The notes boxes: a list of points shown as "Attribute (rating/10) - note".
export function PointsView({ points }: { points: NotePoint[] }) {
  const ref = useRef<HTMLDivElement>(null);
  useFit(ref, MAX_FONT, [JSON.stringify(points)]);
  const shown = points.filter((p) => p.attr || p.text);
  return (
    <div className="rend" ref={ref}>
      {shown.map((p) => {
        const l = pointLabel(p);
        return (
          <div className="bl pt" key={p.id}>
            <span className="bd">{"\u2022"}</span>
            <span>{l ? <b>{l}</b> : null}{l && p.text ? " - " : ""}{p.text}</span>
          </div>
        );
      })}
    </div>
  );
}

interface NoteProps { icon: ReactNode; label: string; points: NotePoint[]; }

export function NoteBox({ icon, label, points }: NoteProps) {
  return (
    <div className="box note">
      <div className="cap">{icon}{label}</div>
      <PointsView points={points} />
    </div>
  );
}

// A text box that shrinks its text to fit (used for the scout recommendation).
interface FitProps { value: string; onChange: (v: string) => void; edit: boolean; label: string; max: number; className: string; }

export function FitArea({ value, onChange, edit, label, max, className }: FitProps) {
  const ta = useRef<HTMLTextAreaElement>(null);
  const dv = useRef<HTMLDivElement>(null);
  useFit(edit ? ta : dv, max, [value, edit]);
  if (!edit) return <div ref={dv} className={className}>{value}</div>;
  return <textarea ref={ta} className={className} value={value} onChange={(e) => onChange(e.target.value.replace(/\n/g, " "))} aria-label={label} placeholder={label} rows={1} />;
}

// The pros and cons: bullet text you can type, shrinking to fit.
interface TextProps { value: string; onChange: (v: string) => void; edit: boolean; label: string; }

export function BulletText({ value, onChange, edit, label }: TextProps) {
  const ta = useRef<HTMLTextAreaElement>(null);
  const dv = useRef<HTMLDivElement>(null);
  useFit(edit ? ta : dv, MAX_FONT, [value, edit]);

  if (!edit) {
    return (
      <div className="rend" ref={dv}>
        {bulletLines(value).map((l, i) =>
          l.bullet ? (
            <div className="bl" key={i}><span className="bd">{"\u2022"}</span><span>{l.text}</span></div>
          ) : l.text.trim() === "" ? (
            <div className="gap" key={i} />
          ) : (
            <div key={i}>{l.text}</div>
          )
        )}
      </div>
    );
  }

  function handleChange(e: ChangeEvent<HTMLTextAreaElement>) {
    const t = e.target;
    const next = normalizeBullets(t.value);
    const pos = t.selectionStart;
    onChange(next);
    if (next !== t.value) requestAnimationFrame(() => t.setSelectionRange(pos, pos));
  }

  function handleKey(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key !== "Enter") return;
    const t = e.currentTarget;
    const v = t.value;
    const p = t.selectionStart;
    const ls = lineStart(v, p);
    const line = v.slice(ls, p);
    if (!line.startsWith("\u2022 ")) return;
    e.preventDefault();
    let next: string;
    let caret: number;
    if (line === "\u2022 ") {
      next = v.slice(0, ls) + v.slice(p);
      caret = ls;
    } else {
      const ins = "\n\u2022 ";
      next = v.slice(0, p) + ins + v.slice(t.selectionEnd);
      caret = p + ins.length;
    }
    onChange(next);
    requestAnimationFrame(() => t.setSelectionRange(caret, caret));
  }

  return <textarea ref={ta} className="ta" value={value} onChange={handleChange} onKeyDown={handleKey} aria-label={label} placeholder={label} />;
}
