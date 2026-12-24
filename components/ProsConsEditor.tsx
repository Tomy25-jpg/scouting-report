"use client";

import { Plus, X } from "lucide-react";
import type { ProItem, Report } from "../lib/types";
import { PC_CATEGORIES } from "../lib/data";
import { newId } from "../lib/utils";

interface Props { report: Report; onChange: (patch: Partial<Report>) => void; }

export default function ProsConsEditor({ report, onChange }: Props) {
  const groups: { key: "pros" | "cons"; label: string }[] = [
    { key: "pros", label: "Pros" },
    { key: "cons", label: "Cons" }
  ];

  function update(key: string, next: ProItem[]) {
    onChange({ [key]: next } as Partial<Report>);
  }

  return (
    <div className="notes-editor">
      <div className="rate-head">
        <b>Pros and cons</b>
        <span>Click Add point, choose a category, then write a one-line note. The report shows the category icon next to your note. The Suggest with AI button on the sheet can fill these in for you.</span>
      </div>
      {groups.map((g) => {
        const items = report[g.key];
        const edit = (i: number, patch: Partial<ProItem>) => update(g.key, items.map((p, k) => (k === i ? { ...p, ...patch } : p)));
        return (
          <div key={g.key} className="ng">
            <div className="ng-head">
              <span>{g.label}</span>
              <button type="button" className="btn small" onClick={() => update(g.key, [...items, { id: newId(), cat: "", text: "" }])} aria-label={"Add a " + g.label + " point"}><Plus size={12} /> Add point</button>
            </div>
            {items.length === 0 ? <div className="hint">No points yet.</div> : null}
            {items.map((p, i) => (
              <div className="pc-row" key={p.id}>
                <select value={p.cat} onChange={(e) => edit(i, { cat: e.target.value })} aria-label={g.label + " category"}>
                  <option value="">Choose a category</option>
                  {PC_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
                <button type="button" className="btn small" onClick={() => update(g.key, items.filter((_, k) => k !== i))} aria-label="Remove this point"><X size={12} /></button>
                <input className="pt-text" type="text" value={p.text} onChange={(e) => edit(i, { text: e.target.value })} placeholder="One-line note" aria-label={g.label + " note"} />
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
}
