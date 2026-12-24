"use client";

import { useEffect, useRef, useState } from "react";
import { Download, Share2, Trash2 } from "lucide-react";
import ReportSheet from "../components/ReportSheet";
import ControlPanel from "../components/ControlPanel";
import { FORMATIONS, LEVELS, RADARS, blankReport, sampleReport } from "../lib/data";
import type { FileKind, Layout, NotePoint, PitchState, ProItem, Report, Theme, ViewMode } from "../lib/types";
import { ageText, contractText, fileBase, localSuggest, newId, pointText, salaryText, toPoints, toProItems } from "../lib/utils";
import { buildFile, saveFile, shareFile } from "../lib/export";

const KEY = "scouting-report-v1";

function todayISO(): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

function toItems(a: { cat?: string; text?: string }[] | undefined): ProItem[] {
  return (a || []).map((x) => ({ id: newId(), cat: x.cat || "Other", text: x.text || "" }));
}
function mergeReport(saved: Partial<Report>): Report {
  const base = sampleReport();
  const raw = saved as Record<string, unknown>;
  const pick = (k: string, fallback: NotePoint[]): NotePoint[] => (raw[k] === undefined ? fallback : toPoints(raw[k]));
  const merged: Report = {
    ...base,
    ...saved,
    technical: pick("technical", base.technical),
    tactical: pick("tactical", base.tactical),
    social: pick("social", base.social),
    physical: pick("physical", base.physical),
    pros: raw.pros === undefined ? base.pros : toProItems(raw.pros),
    cons: raw.cons === undefined ? base.cons : toProItems(raw.cons),
    ratings: { ...base.ratings, ...(saved.ratings || {}) },
    pitchIn: saved.pitchIn || base.pitchIn,
    pitchOut: saved.pitchOut || base.pitchOut
  };
  if (!merged.reportDate) merged.reportDate = todayISO();
  return merged;
}

function posText(p: PitchState): string {
  const pts = FORMATIONS[p.formation] || [];
  const marks = p.marks[p.formation] || [];
  const best = pts.filter((_, i) => marks[i] === 1).map((x) => x[0]);
  const sec = pts.filter((_, i) => marks[i] === 2).map((x) => x[0]);
  return `${p.formation}; best positions: ${best.join(", ") || "none marked"}; secondary positions: ${sec.join(", ") || "none marked"}`;
}

function groupText(label: string, pts: NotePoint[]): string {
  const t = pts.map(pointText).filter(Boolean).join(" | ");
  return `${label} notes: ${t || "none"}`;
}

// Everything on the report, written out for the AI.
function buildSummary(r: Report): string {
  const lines: string[] = [];
  lines.push(`Player: ${r.name || "unknown"}`);
  lines.push(`Nationality: ${r.nationality || "unknown"}`);
  lines.push(`Age: ${ageText(r.dob, r.reportDate)}`);
  lines.push(`Team: ${r.team || "unknown"} (${r.league || "unknown league"})`);
  lines.push(`Primary positional profile: ${r.profile || "unknown"}`);
  lines.push(`Club model rating: ${r.modelRating || "n/a"} out of 100`);
  lines.push(`Club model similarity to the profile: ${r.modelSimilarity || "n/a"} percent`);
  lines.push(`Contract expiry: ${r.contractExpiry || "unknown"} ${contractText(r.contractExpiry, r.reportDate)}`);
  lines.push(`Estimated salary: ${salaryText(r)}`);
  lines.push(`Foot ability: left foot ${LEVELS[r.footL].name}, right foot ${LEVELS[r.footR].name}`);
  lines.push(`Scout recommendation grade: ${r.grade} (A best, F worst). Note: ${r.gradeNote || "none"}`);
  lines.push(`Club context from the scout: ${r.aiContext || "none given"}`);
  lines.push(`DNA fit in possession: ${posText(r.pitchIn)}`);
  lines.push(`DNA fit out of possession: ${posText(r.pitchOut)}`);
  RADARS.forEach((c) => {
    const parts = c.attrs.map((at, i) => {
      const v = (r.ratings[c.id] || [])[i];
      return v ? `${at.name} ${v}/10` : "";
    }).filter(Boolean);
    if (parts.length) lines.push(`${c.title} (0 = lowest competition level at the club, 10 = highest): ${parts.join(", ")}`);
  });
  lines.push(groupText("Technical", r.technical));
  lines.push(groupText("Tactical", r.tactical));
  lines.push(groupText("Social", r.social));
  lines.push(groupText("Physical", r.physical));
  return lines.join("\n");
}

export default function Page() {
  const [report, setReport] = useState<Report>(sampleReport());
  const [ready, setReady] = useState<boolean>(false);
  const [mode, setMode] = useState<ViewMode>("edit");
  const [theme, setTheme] = useState<Theme>("dark");
  const [showExport, setShowExport] = useState<boolean>(false);
  const [kind, setKind] = useState<FileKind>("pdf");
  const [layout, setLayout] = useState<Layout>("portrait");
  const [busy, setBusy] = useState<boolean>(false);
  const [suggesting, setSuggesting] = useState<boolean>(false);
  const [msg, setMsg] = useState<string>("");
  const [scale, setScale] = useState<number>(1);
  const stageRef = useRef<HTMLDivElement>(null);
  const exportRef = useRef<HTMLDivElement>(null);

  const sw = layout === "portrait" ? 560 : 792;
  const sh = layout === "portrait" ? 792 : 560;

  useEffect(() => {
    try {
      const s = localStorage.getItem(KEY);
      if (s) setReport(mergeReport(JSON.parse(s)));
      else setReport((r) => ({ ...r, reportDate: todayISO() }));
    } catch {
      setReport((r) => ({ ...r, reportDate: todayISO() }));
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(report));
    } catch {
      // storage full or blocked, the report still works
    }
  }, [report, ready]);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const update = () => setScale(Math.min(1, el.clientWidth / sw));
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [sw]);

  const patch = (p: Partial<Report>) => setReport((r) => ({ ...r, ...p }));
  const base = fileBase(report.name, report.reportDate);
  const radarsOn = report.showRadars !== false;

  function clearAll() {
    if (!window.confirm("Clear everything on this report? This can't be undone.")) return;
    setReport({ ...blankReport(), reportDate: todayISO(), showRadars: radarsOn });
    setMsg("");
  }

  async function suggest() {
    setSuggesting(true);
    let done = false;
    try {
      const res = await fetch("/api/suggest", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ summary: buildSummary(report) })
      });
      if (res.ok) {
        const j = await res.json();
        patch({ pros: toItems(j.pros), cons: toItems(j.cons) });
        setMsg("Key pros and cons suggested by Claude from the whole report. Edit anything you like.");
        done = true;
      }
    } catch {
      // fall through to the simple suggestion
    }
    if (!done) {
      patch(localSuggest(report));
      setMsg("Key pros and cons suggested from the report's numbers. Add an Anthropic API key in Vercel for a fuller Claude analysis.");
    }
    setSuggesting(false);
  }

  async function run(share: boolean) {
    if (!exportRef.current) return;
    setBusy(true);
    setMsg("");
    try {
      const bg = theme === "dark" ? "#141414" : "#ffffff";
      const file = await buildFile(exportRef.current, kind, layout, bg, `${base}.${kind.toUpperCase()}`);
      if (share) {
        const ok = await shareFile(file);
        if (!ok) {
          saveFile(file);
          setMsg("Sharing isn't available on this device, so the file was downloaded instead.");
        }
      } else {
        saveFile(file);
      }
    } catch (e) {
      setMsg("The export failed. If an image is missing, try uploading it instead of using a link.");
    }
    setBusy(false);
  }

  return (
    <main className={"app" + (layout === "landscape" ? " wide" : "")}>
      <h1>Scouting report builder</h1>

      <div className="panel toolbar">
        <div className="seg">
          <span>View</span>
          <button type="button" className={"btn" + (mode === "edit" ? " on" : "")} onClick={() => setMode("edit")}>Editing view</button>
          <button type="button" className={"btn" + (mode === "output" ? " on" : "")} onClick={() => setMode("output")}>PNG output</button>
        </div>
        <div className="seg">
          <span>Background</span>
          <button type="button" className={"btn" + (theme === "dark" ? " on" : "")} onClick={() => setTheme("dark")}>Dark</button>
          <button type="button" className={"btn" + (theme === "light" ? " on" : "")} onClick={() => setTheme("light")}>White</button>
        </div>
        <div className="seg">
          <span>Radar charts</span>
          <button type="button" className={"btn" + (radarsOn ? " on" : "")} onClick={() => patch({ showRadars: true })}>Show radars</button>
          <button type="button" className={"btn" + (!radarsOn ? " on" : "")} onClick={() => patch({ showRadars: false })}>Hide radars</button>
        </div>
        <div className="seg">
          <button type="button" className="btn primary" onClick={() => setShowExport(!showExport)}><Download size={13} /> Download / share</button>
          <button type="button" className="btn" onClick={clearAll}><Trash2 size={13} /> Clear report</button>
          <button type="button" className="btn" onClick={() => { if (window.confirm("Load the Lionel Messi example? This replaces the current report.")) setReport({ ...sampleReport(), reportDate: todayISO(), showRadars: radarsOn }); }}>Load example</button>
        </div>
      </div>

      {showExport ? (
        <div className="panel">
          <div className="seg">
            <span>File type</span>
            <button type="button" className={"btn" + (kind === "pdf" ? " on" : "")} onClick={() => setKind("pdf")}>PDF</button>
            <button type="button" className={"btn" + (kind === "png" ? " on" : "")} onClick={() => setKind("png")}>PNG</button>
          </div>
          <div className="seg">
            <span>Layout</span>
            <button type="button" className={"btn" + (layout === "portrait" ? " on" : "")} onClick={() => setLayout("portrait")}>Portrait</button>
            <button type="button" className={"btn" + (layout === "landscape" ? " on" : "")} onClick={() => setLayout("landscape")}>Landscape</button>
          </div>
          <div className="fname"><small>File will save as</small><strong>{base}.{kind.toUpperCase()}</strong></div>
          <div className="seg">
            <button type="button" className="btn primary" disabled={busy} onClick={() => run(false)}><Download size={13} /> {busy ? "Working..." : "Download"}</button>
            <button type="button" className="btn" disabled={busy} onClick={() => run(true)}><Share2 size={13} /> Share</button>
          </div>
          <div className="hint">The file uses the clean PNG output look. Portrait and landscape are two separate page layouts, and the report below switches to whichever you pick.</div>
        </div>
      ) : null}

      {msg ? <div className="note-msg">{msg}</div> : null}

      {mode === "edit" ? <ControlPanel report={report} onChange={patch} /> : null}

      <div className="stage" ref={stageRef} style={{ maxWidth: sw, height: sh * scale }}>
        <div style={{ width: sw, height: sh, transform: `scale(${scale})`, transformOrigin: "top left" }}>
          <ReportSheet report={report} mode={mode} theme={theme} orientation={layout} onChange={patch} onSuggest={suggest} suggesting={suggesting} />
        </div>
      </div>

      <div className="offscreen" aria-hidden="true">
        <ReportSheet ref={exportRef} report={report} mode="output" theme={theme} orientation={layout} />
      </div>
    </main>
  );
}
