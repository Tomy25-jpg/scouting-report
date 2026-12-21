"use client";

import { useLayoutEffect, useRef } from "react";
import type { ChangeEvent, KeyboardEvent, ReactNode, RefObject } from "react";
import { bulletLines, lineStart, normalizeBullets, toggleBullet } from "../lib/utils";

// The one maximum font size for every notes box and the pros and cons. Change this single number to change it everywhere.
const MAX_FONT = 10;
const MIN_FONT = 1;

function fits(el: HTMLElement): boolean {
  return el.scrollHeight <= el.clientHeight + 1;
}

// Uses the biggest font size (up to MAX_FONT) at which all the text still fits inside its box.
function fitText(el: HTMLElement) {
  el.style.fontSize = MAX_FONT + "px";
  if (fits(el)) return;
  let lo = MIN_FONT;
  let hi = MAX_FONT;
  for (let i = 0; i < 12; i++) {
    const mid = (lo + hi) / 2;
    el.style.fontSize = mid + "px";
    if (fits(el)) lo = mid;
    else hi = mid;
  }
  el.style.fontSize = lo + "px";
}

interface TextProps { value: string; onChange: (v: string) => void; edit: boolean; label: string; taRef?: RefObject<HTMLTextAreaElement | null>; }

export function BulletText({ value, onChange, edit, label, taRef }: TextProps) {
  const own = useRef<HTMLTextAreaElement>(null);
  const areaRef = taRef || own;
  const divRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el: HTMLElement | null = edit ? areaRef.current : divRef.current;
    if (!el) return;
    const run = () => fitText(el);
    run();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(run);
    ro.observe(el);
    return () => ro.disconnect();
  }, [value, edit]);

  if (!edit) {
    return (
      <div className="rend" ref={divRef}>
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

  return <textarea ref={areaRef} className="ta" value={value} onChange={handleChange} onKeyDown={handleKey} aria-label={label} placeholder={label} />;
}

interface NoteProps { icon: ReactNode; label: string; value: string; onChange: (v: string) => void; edit: boolean; }

export function NoteBox({ icon, label, value, onChange, edit }: NoteProps) {
  const ref = useRef<HTMLTextAreaElement>(null);

  function bullet() {
    const ta = ref.current;
    const r = toggleBullet(value, ta ? ta.selectionStart : value.length);
    onChange(r.value);
    requestAnimationFrame(() => {
      if (ta) { ta.focus(); ta.setSelectionRange(r.pos, r.pos); }
    });
  }

  return (
    <div className="box note">
      <div className="cap">
        {icon}
        {label}
        {edit ? <button type="button" className="bt" onClick={bullet} title="Add or remove a bullet point on this line">{"\u2022"}</button> : null}
      </div>
      <BulletText value={value} onChange={onChange} edit={edit} label={label + " notes"} taRef={ref} />
    </div>
  );
}
