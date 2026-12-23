"use client";

import { Plus, X } from "lucide-react";
import type { NotePoint, Report } from "../lib/types";
import { NOTE_GROUPS } from "../lib/data";
import { newId } from "../lib/utils";

interface Props { report: Report; onChange: (patch: Partial<Report>) => void; }

export default function NotesEditor({ report, onChange }: Props) {
  function update(key: string, next: NotePoint[]) {
    onChange({ [key]: next } as Partial<Report>);
  }

  return (
    <div className="notes-editor">
      <div className="rate-head">
        <b>Notes</b>
        <span>Click Add point, choose the attribute and a rating from 0 to 10, then write a one-line note. It shows on the report like this: Jumping (9/10) - shows an exceptional jumping reach.</span>
      </div>
      {NOTE_GROUPS.map((g) => {
        const pts = report[g.key];
        const edit = (i: number, patch: Partial<NotePoint>) => update(g.key, pts.map((p, k) => (k === i ? { ...p, ...patch } : p)));
        return (
          <div key={g.key} className="ng">
            <div className="ng-head">
              <span>{g.label}</span>
              <button type="button" className="btn small" onClick={() => update(g.key, [...pts, { id: newId(), attr: "", rating: "", text: "" }])} aria-label={"Add a " + g.label + " point"}><Plus size={12} /> Add point</button>
            </div>
            {pts.length === 0 ? <div className="hint">No points yet.</div> : null}
            {pts.map((p, i) => (
              <div className="pt-row" key={p.id}>
                <select value={p.attr} onChange={(e) => edit(i, { attr: e.target.value })} aria-label={g.label + " attribute"}>
                  <option value="">No attribute</option>
                  {g.attrs.map((a) => <option key={a} value={a}>{a}</option>)}
                </select>
                <select value={p.rating} onChange={(e) => edit(i, { rating: e.target.value })} aria-label={g.label + " rating"}>
                  <option value="">No rating</option>
                  {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => <option key={n} value={String(n)}>{n}/10</option>)}
                </select>
                <button type="button" className="btn small" onClick={() => update(g.key, pts.filter((_, k) => k !== i))} aria-label="Remove this point"><X size={12} /></button>
                <input className="pt-text" type="text" value={p.text} onChange={(e) => edit(i, { text: e.target.value })} placeholder="One-line note" aria-label={g.label + " note"} />
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
}
