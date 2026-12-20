"use client";

import { useRef } from "react";
import type { ChangeEvent, KeyboardEvent, ReactNode, RefObject } from "react";
import { bulletLines, lineStart, normalizeBullets, toggleBullet } from "../lib/utils";

interface TextProps { value: string; onChange: (v: string) => void; edit: boolean; label: string; taRef?: RefObject<HTMLTextAreaElement | null>; }

export function BulletText({ value, onChange, edit, label, taRef }: TextProps) {
  if (!edit) {
    return (
      <div className="rend">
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

  return <textarea ref={taRef} className="ta" value={value} onChange={handleChange} onKeyDown={handleKey} aria-label={label} placeholder={label} />;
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
