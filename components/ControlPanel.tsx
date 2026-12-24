"use client";

import type { ChangeEvent, ReactNode } from "react";
import { Upload, X } from "lucide-react";
import type { Interval, Report } from "../lib/types";
import { COUNTRIES, CURRENCIES, PALETTE, RADARS } from "../lib/data";
import { fileToDataUrl } from "../lib/utils";
import NotesEditor from "./NotesEditor";
import ProsConsEditor from "./ProsConsEditor";

interface PanelProps { report: Report; onChange: (patch: Partial<Report>) => void; }
interface ImageFieldProps { label: string; value: string; onChange: (v: string) => void; max: number; }

function Field({ label, children, full }: { label: string; children: ReactNode; full?: boolean }) {
  return (
    <div className={"field" + (full ? " full" : "")}>
      <span className="lbl">{label}</span>
      {children}
    </div>
  );
}

function ImageField({ label, value, onChange, max }: ImageFieldProps) {
  const isData = value.startsWith("data:");

  async function onFile(e: ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    try {
      onChange(await fileToDataUrl(f, max));
    } catch {
      // ignore unreadable files
    }
  }

  return (
    <Field label={label} full>
      <div className="img-row">
        <input type="text" value={isData ? "" : value} placeholder={isData ? "Uploaded image" : "Paste an image link"} onChange={(e) => onChange(e.target.value)} aria-label={label + " link"} />
        <label className="btn small"><Upload size={12} /> Upload<input type="file" accept="image/*" hidden onChange={onFile} /></label>
        {value ? <button type="button" className="btn small" onClick={() => onChange("")} aria-label={"Clear " + label}><X size={12} /></button> : null}
      </div>
    </Field>
  );
}

export default function ControlPanel({ report, onChange }: PanelProps) {
  const set = onChange;

  function setRating(id: string, i: number, v: string) {
    const cur = (report.ratings[id] || []).slice();
    cur[i] = v;
    onChange({ ratings: { ...report.ratings, [id]: cur } });
  }

  return (
    <div className="panel">
      <div className="grid">
        <Field label="Player name" full><input type="text" value={report.name} onChange={(e) => set({ name: e.target.value })} /></Field>
        <ImageField label="Player photo" value={report.photo} onChange={(v) => set({ photo: v })} max={700} />
        <Field label="Nationality">
          <input type="text" list="countries" value={report.nationality} onChange={(e) => set({ nationality: e.target.value })} placeholder="Start typing a country" />
          <datalist id="countries">{Object.keys(COUNTRIES).map((c) => <option key={c} value={c} />)}</datalist>
        </Field>
        <Field label="Scout (report written by)"><input type="text" value={report.scout} onChange={(e) => set({ scout: e.target.value })} /></Field>
        <ImageField label="Flag image (optional, replaces the automatic flag)" value={report.flagImage} onChange={(v) => set({ flagImage: v })} max={200} />
        <Field label="Team"><input type="text" value={report.team} onChange={(e) => set({ team: e.target.value })} /></Field>
        <ImageField label="Team logo" value={report.teamLogo} onChange={(v) => set({ teamLogo: v })} max={300} />
        <Field label="League / competition"><input type="text" value={report.league} onChange={(e) => set({ league: e.target.value })} /></Field>
        <ImageField label="League / competition logo" value={report.leagueLogo} onChange={(v) => set({ leagueLogo: v })} max={300} />
        <Field label="Date of birth"><input type="date" value={report.dob} onChange={(e) => set({ dob: e.target.value })} /></Field>
        <Field label="Report date"><input type="date" value={report.reportDate} onChange={(e) => set({ reportDate: e.target.value })} /></Field>
        <Field label="Contract expiry date"><input type="date" value={report.contractExpiry} onChange={(e) => set({ contractExpiry: e.target.value })} /></Field>
        <Field label="Est. salary from"><input type="number" min={0} step="any" value={report.salaryMin} onChange={(e) => set({ salaryMin: e.target.value })} /></Field>
        <Field label="Est. salary to"><input type="number" min={0} step="any" value={report.salaryMax} onChange={(e) => set({ salaryMax: e.target.value })} /></Field>
        <Field label="Currency">
          <select value={report.currency} onChange={(e) => set({ currency: e.target.value })}>
            {Object.keys(CURRENCIES).map((c) => <option key={c} value={c}>{c} ({CURRENCIES[c].trim()})</option>)}
          </select>
        </Field>
        <Field label="Salary interval">
          <select value={report.interval} onChange={(e) => set({ interval: e.target.value as Interval })}>
            <option value="week">Weekly</option>
            <option value="month">Monthly</option>
            <option value="year">Yearly</option>
          </select>
        </Field>
        <Field label="Transfermarkt profile link" full><input type="text" value={report.tmUrl} onChange={(e) => set({ tmUrl: e.target.value })} placeholder="https://www.transfermarkt.com/..." /></Field>
        <Field label="Video link (highlights, video evidence or coded match footage)" full><input type="text" value={report.videoUrl} onChange={(e) => set({ videoUrl: e.target.value })} placeholder="https://..." /></Field>
        <Field label="Club context for the AI (optional: budget, what you need)" full><input type="text" value={report.aiContext} onChange={(e) => set({ aiContext: e.target.value })} placeholder="e.g. Budget $2M a year, we need a left-footed centre-back" /></Field>
      </div>

      <NotesEditor report={report} onChange={onChange} />
      <ProsConsEditor report={report} onChange={onChange} />
      <div className="rate-head">
        <b>Attribute ratings</b>
        <span>Rate each from 0 to 10. 0 is the lowest competition level at the club and 10 is the highest. The technical or tactical and mental or psychological attribute names are placeholders until you send your real lists.</span>
      </div>
      {RADARS.map((cfg, gi) => (
        <details key={cfg.id} open={gi === 0}>
          <summary>{cfg.title}</summary>
          <div className="rate-grid">
            {cfg.attrs.map((at, i) => (
              <div key={at.name} className="rate-item">
                <span className="sw" style={{ background: PALETTE.light[at.cat] }} />
                <span className="rn">{at.name}</span>
                <input type="number" min={0} max={10} step={0.5} value={(report.ratings[cfg.id] || [])[i] || ""} onChange={(e) => setRating(cfg.id, i, e.target.value)} aria-label={at.name + " rating from 0 to 10"} />
              </div>
            ))}
          </div>
        </details>
      ))}
      <div className="hint">The model rating, model similarity, recommendation grade and note, pros and cons, formations, and foot ability are edited directly on the sheet below.</div>    </div>
  );
}
