"use client";

import { forwardRef } from "react";
import type { ReactNode } from "react";
import { Banknote, Brain, Calendar, Compass, Dna, Dumbbell, FileText, Flag, Scale, Shield, Sparkles, Target, Trophy, User, Users, Video, Zap } from "lucide-react";
import type { Layout, Report, Theme, ViewMode } from "../lib/types";
import { FORMATIONS, GRADES, GRADE_COLORS, LEVELS, PROFILES, RADARS } from "../lib/data";
import { ageText, clamp, contractText, flagUrl, fmtDate, proxied, quarterOf, salaryText, toNum, validUrl } from "../lib/utils";
import { TM_LOGO } from "../lib/assets";
import { BulletText, NoteBox } from "./Bullets";
import { FootIcon, Pitch, QuarterBar, Radar } from "./Charts";

interface SheetProps { report: Report; mode: ViewMode; theme: Theme; orientation?: Layout; onChange?: (patch: Partial<Report>) => void; onSuggest?: () => void; suggesting?: boolean; }

const RADAR_ICONS: Record<string, ReactNode> = {
  phys: <Zap size={11} />,
  tech: <Target size={11} />,
  ment: <Brain size={11} />
};

const QNAMES = ["Jan to Mar", "Apr to Jun", "Jul to Sep", "Oct to Dec"];

function band(v: number | null): string {
  const x = v === null ? 0 : clamp(v, 0, 100);
  return LEVELS[Math.min(4, Math.floor(x / 20))].color;
}

const ReportSheet = forwardRef<HTMLDivElement, SheetProps>(function ReportSheet({ report, mode, theme, orientation, onChange, onSuggest, suggesting }, ref) {
  const landscape = orientation === "landscape";
  const edit = mode === "edit";
  const showRadars = report.showRadars !== false;
  const set = (patch: Partial<Report>) => { if (onChange) onChange(patch); };

  const q = quarterOf(report.dob);
  const tmOk = validUrl(report.tmUrl);
  const vidOk = validUrl(report.videoUrl);
  const flag = report.flagImage || flagUrl(report.nationality);
  const rate = toNum(report.modelRating);
  const sim = toNum(report.modelSimilarity);

  function toggleMark(key: "pitchIn" | "pitchOut", i: number) {
    const p = report[key];
    const pts = FORMATIONS[p.formation] || [];
    const cur = p.marks[p.formation] || pts.map(() => 0);
    const next = cur.slice();
    next[i] = ((next[i] || 0) + 1) % 3;
    set({ [key]: { formation: p.formation, marks: { ...p.marks, [p.formation]: next } } } as Partial<Report>);
  }

  function setFormation(key: "pitchIn" | "pitchOut", f: string) {
    set({ [key]: { ...report[key], formation: f } } as Partial<Report>);
  }

  const pitchBox = (title: string, key: "pitchIn" | "pitchOut") => {
    const p = report[key];
    const pts = FORMATIONS[p.formation] || [];
    const marks = p.marks[p.formation] || pts.map(() => 0);
    return (
      <div className="box pitchbox">
        <div className="cap sm">{title}</div>
        <Pitch formation={p.formation} marks={marks} label={title + " formation"} theme={theme} onToggle={edit ? (i) => toggleMark(key, i) : undefined} />
        {edit ? (
          <select className="fm" value={p.formation} onChange={(e) => setFormation(key, e.target.value)} aria-label={title + " formation"}>
            {Object.keys(FORMATIONS).map((f) => <option key={f} value={f}>{f}</option>)}
          </select>
        ) : (
          <div className="fmtext">{p.formation}</div>
        )}
      </div>
    );
  };

  const footCol = (side: "L" | "R") => {
    const level = side === "L" ? report.footL : report.footR;
    const name = side === "L" ? "Left" : "Right";
    const bump = () => set(side === "L" ? { footL: (report.footL + 1) % 5 } : { footR: (report.footR + 1) % 5 });
    return (
      <div
        className={"foot" + (edit ? " click" : "")}
        onClick={edit ? bump : undefined}
        role={edit ? "button" : undefined}
        tabIndex={edit ? 0 : undefined}
        aria-label={`${name} foot: ${LEVELS[level].name}`}
        onKeyDown={edit ? (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); bump(); } } : undefined}
      >
        <FootIcon color={LEVELS[level].color} mirror={side === "R"} theme={theme} />
        <div className="fl1">{name}</div>
        <div className="fl2">{LEVELS[level].name}</div>
      </div>
    );
  };

  const header = (
    <>
      <div className="s-head">
        <div className="s-title">Scouting report</div>
        <div className="s-meta">Scout: <b>{report.scout || "-"}</b> &nbsp;|&nbsp; Report date: {fmtDate(report.reportDate)}</div>
      </div>
      <div className="banner" style={{ background: GRADE_COLORS[report.grade] || "#B5D96B" }}>
        {edit ? (
          <select className="grade" value={report.grade} onChange={(e) => set({ grade: e.target.value })} aria-label="Scout recommendation grade, A is most positive and F is least">
            {GRADES.map((g) => <option key={g} value={g}>{g}</option>)}
          </select>
        ) : (
          <div className="grade">{report.grade}</div>
        )}
        <div className="banner-main">
          <div className="banner-label">Scout recommendation</div>
          {edit ? (
            <input className="banner-note" value={report.gradeNote} onChange={(e) => set({ gradeNote: e.target.value })} aria-label="Short recommendation note" placeholder="Short recommendation note" />
          ) : (
            <div className="banner-note">{report.gradeNote}</div>
          )}
        </div>
      </div>
    </>
  );

  const photoCol = (
    <div className="photo-col">
      <div className="photo">{report.photo ? <img src={proxied(report.photo)} alt={report.name} /> : <User size={26} />}</div>
      <div className="links">
        {tmOk ? (
          <a data-link="1" className="tm" href={report.tmUrl} target="_blank" rel="noopener noreferrer" title="Open Transfermarkt profile"><img src={TM_LOGO} alt="Transfermarkt" /></a>
        ) : edit ? (
          <span className="tm off" title="Add a Transfermarkt link"><img src={TM_LOGO} alt="Transfermarkt" /></span>
        ) : null}
        {vidOk ? (
          <a data-link="1" className="vid" href={report.videoUrl} target="_blank" rel="noopener noreferrer" title="Open video evidence" aria-label="Open video evidence"><Video size={14} /></a>
        ) : edit ? (
          <span className="vid off" title="Add a video link"><Video size={14} /></span>
        ) : null}
      </div>
    </div>
  );

  const infoCol = (
    <div className="info-col">
      <div className="pname">{report.name || "Player name"}</div>
      <div className="irow">
        <span className="ico">{flag ? <img src={proxied(flag)} alt="" /> : <Flag size={13} />}</span>
        <span className="lab">Nationality:</span><span>{report.nationality || "-"}</span>
      </div>
      <div className="irow">
        <span className="ico">{report.teamLogo ? <img src={proxied(report.teamLogo)} alt="" /> : <Shield size={13} />}</span>
        <span className="lab">Team:</span><span>{report.team || "-"}</span>
      </div>
      <div className="irow">
        <span className="ico">{report.leagueLogo ? <img src={proxied(report.leagueLogo)} alt="" /> : <Trophy size={13} />}</span>
        <span className="lab">League:</span><span>{report.league || "-"}</span>
      </div>
      <div className="irow wrap">
        <span className="ico"><Calendar size={13} /></span>
        <span className="lab">Date of birth:</span>
        <span>{report.dob ? `${fmtDate(report.dob)} (${ageText(report.dob, report.reportDate)})` : "-"}</span>
        {q >= 0 ? <span className="qbadge" title={`Born in Q${q + 1} (${QNAMES[q]})`}><QuarterBar q={q} theme={theme} /><span>Q{q + 1}</span></span> : null}
      </div>
      <div className="irow">
        <span className="ico"><FileText size={13} /></span>
        <span className="lab">Contract expiry:</span>
        <span>{report.contractExpiry ? `${fmtDate(report.contractExpiry)} ${contractText(report.contractExpiry, report.reportDate)}` : "-"}</span>
      </div>
      <div className="irow">
        <span className="ico"><Banknote size={13} /></span>
        <span className="lab">Est. salary:</span><span>{salaryText(report)}</span>
      </div>
    </div>
  );

  const footBox = (
    <div className="box foot-box">
      <div className="cap sm center">Foot ability</div>
      <div className="feet">{footCol("L")}{footCol("R")}</div>
    </div>
  );

  const profileBox = (
    <div className="box sbox">
      <div className="pl">Primary positional profile</div>
      {edit ? (
        <>
          <input className="pv prof" list="profiles" value={report.profile} onChange={(e) => set({ profile: e.target.value })} aria-label="Primary positional profile" placeholder="Choose or type a profile" />
          <datalist id="profiles">{PROFILES.map((p) => <option key={p} value={p} />)}</datalist>
        </>
      ) : (
        <div className="pv prof">{report.profile || "-"}</div>
      )}
    </div>
  );

  const rateBox = (
    <div className="box sbox" title="Club player model rating. 0.0 is extremely poor quality, 100.0 is the best possible quality.">
      <div className="pl">Club model rating</div>
      <div className="pv-row">
        {edit ? (
          <input className="pv num" type="number" min={0} max={100} step={0.1} value={report.modelRating} onChange={(e) => set({ modelRating: e.target.value })} aria-label="Club model rating from 0 to 100" />
        ) : (
          <span className="pv num">{rate === null ? "-" : rate.toFixed(1)}</span>
        )}
        <span className="unit">/ 100</span>
      </div>
      <div className="track"><div className="fill" style={{ width: (rate === null ? 0 : clamp(rate, 0, 100)) + "%", background: band(rate) }} /></div>
    </div>
  );

  const simBox = (
    <div className="box sbox" title="Club player model similarity. 0.0% is no similarity, 100.0% is an exact match.">
      <div className="pl">Model similarity</div>
      <div className="pv-row">
        {edit ? (
          <input className="pv num" type="number" min={0} max={100} step={0.1} value={report.modelSimilarity} onChange={(e) => set({ modelSimilarity: e.target.value })} aria-label="Model similarity percentage from 0 to 100" />
        ) : (
          <span className="pv num">{sim === null ? "-" : sim.toFixed(1)}</span>
        )}
        <span className="unit pct">%</span>
      </div>
      <div className="track"><div className="fill" style={{ width: (sim === null ? 0 : clamp(sim, 0, 100)) + "%", background: band(sim) }} /></div>
    </div>
  );

  const divider = <div className="divider"><span>Scout assessment</span><span className="rule" /></div>;

  const rhead = <div className="rhead"><b>Attribute ratings</b><span>Scale 0 to 10: 0 = lowest club competition level, 10 = highest</span></div>;

  const radarBoxes = RADARS.map((cfg) => (
    <div key={cfg.id} className="box rbox">
      <div className="cap tight">{RADAR_ICONS[cfg.id]}{cfg.short}</div>
      <Radar cfg={cfg} values={report.ratings[cfg.id] || []} theme={theme} />
    </div>
  ));

  const notesEl = (
    <div className="notes">
      <NoteBox icon={<Target size={11} />} label="Technical" value={report.technical} onChange={(v) => set({ technical: v })} edit={edit} />
      <NoteBox icon={<Compass size={11} />} label="Tactical" value={report.tactical} onChange={(v) => set({ tactical: v })} edit={edit} />
      <NoteBox icon={<Users size={11} />} label="Social" value={report.social} onChange={(v) => set({ social: v })} edit={edit} />
      <NoteBox icon={<Dumbbell size={11} />} label="Physical" value={report.physical} onChange={(v) => set({ physical: v })} edit={edit} />
    </div>
  );

  const prosCons = (
    <div className="box pc">
      <div className="pc-head">
        <div className="cap flat"><Scale size={11} /> Pros and cons</div>
        {edit ? (
          <button type="button" className="sug" onClick={onSuggest} disabled={suggesting}><Sparkles size={10} /> {suggesting ? "Thinking..." : "Suggest with AI"}</button>
        ) : null}
      </div>
      <div className="pc-body">
        <div className="pc-half">
          <div className="pc-title pro">Pros</div>
          <BulletText value={report.pros} onChange={(v) => set({ pros: v })} edit={edit} label="Pros" />
        </div>
        <div className="pc-half cons">
          <div className="pc-title con">Cons</div>
          <BulletText value={report.cons} onChange={(v) => set({ cons: v })} edit={edit} label="Cons" />
        </div>
      </div>
    </div>
  );

  const dnaEl = (
    <div className="dna">
      <div className="dna-head">
        <div className="cap flat"><Dna size={11} /> DNA fit</div>
        <div className="dna-legend">
          <span><i className="dna-dot" style={{ background: "#3BA55C" }} />Best</span>
          <span><i className="dna-dot" style={{ background: "#F2C94C" }} />Secondary</span>
        </div>
      </div>
      <div className="pitches">
        {pitchBox("In possession", "pitchIn")}
        {pitchBox("Out of possession", "pitchOut")}
      </div>
    </div>
  );

  const cls = "sheet " + (landscape ? "land " : "") + theme + (showRadars ? "" : " no-radars");

  if (landscape) {
    return (
      <div ref={ref} className={cls}>
        {header}
        <div className="l-body">
          <div className="l-left">
            <div className="l-top">
              {photoCol}
              {infoCol}
              {footBox}
              <div className="l-model">{profileBox}{rateBox}{simBox}</div>
            </div>
            {divider}
            {notesEl}
            {showRadars ? <div className="bottom">{prosCons}{dnaEl}</div> : null}
          </div>
          <div className="l-right">
            {showRadars ? (
              <>
                {rhead}
                <div className="radars">{radarBoxes}</div>
              </>
            ) : (
              <>
                {dnaEl}
                {prosCons}
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div ref={ref} className={cls}>
      {header}
      <div className="info">{photoCol}{infoCol}{footBox}</div>
      <div className="strip">{profileBox}{rateBox}{simBox}</div>
      {divider}
      {showRadars ? (
        <>
          {rhead}
          <div className="radars">{radarBoxes}</div>
        </>
      ) : null}
      {notesEl}
      <div className="bottom">{prosCons}{dnaEl}</div>
    </div>
  );
});

export default ReportSheet;
