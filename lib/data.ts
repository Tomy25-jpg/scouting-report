import type { Report, Theme } from "./types";

export type Pos = [string, number, number];

const GK: Pos = ["GK", 50, 128];
const B4: Pos[] = [["LB", 14, 105], ["LCB", 38, 108], ["RCB", 62, 108], ["RB", 86, 105]];
const B3: Pos[] = [["LCB", 26, 108], ["CB", 50, 110], ["RCB", 74, 108]];
const B5: Pos[] = [["LWB", 8, 96], ["LCB", 28, 108], ["CB", 50, 110], ["RCB", 72, 108], ["RWB", 92, 96]];

export const FORMATIONS: Record<string, Pos[]> = {
  "4-3-3": [GK, ...B4, ["CDM", 50, 86], ["LCM", 28, 70], ["RCM", 72, 70], ["LW", 14, 34], ["ST", 50, 26], ["RW", 86, 34]],
  "4-4-2": [GK, ...B4, ["LM", 12, 72], ["LCM", 37, 74], ["RCM", 63, 74], ["RM", 88, 72], ["LST", 36, 30], ["RST", 64, 30]],
  "4-2-3-1": [GK, ...B4, ["LDM", 36, 88], ["RDM", 64, 88], ["LW", 14, 56], ["CAM", 50, 52], ["RW", 86, 56], ["ST", 50, 26]],
  "4-1-4-1": [GK, ...B4, ["CDM", 50, 90], ["LM", 12, 64], ["LCM", 37, 66], ["RCM", 63, 66], ["RM", 88, 64], ["ST", 50, 26]],
  "4-3-1-2": [GK, ...B4, ["CDM", 50, 86], ["LCM", 28, 72], ["RCM", 72, 72], ["CAM", 50, 52], ["LST", 36, 28], ["RST", 64, 28]],
  "4-4-1-1": [GK, ...B4, ["LM", 12, 72], ["LCM", 37, 74], ["RCM", 63, 74], ["RM", 88, 72], ["SS", 50, 48], ["ST", 50, 26]],
  "4-3-2-1": [GK, ...B4, ["LCM", 28, 74], ["CM", 50, 78], ["RCM", 72, 74], ["LAM", 34, 48], ["RAM", 66, 48], ["ST", 50, 26]],
  "4-5-1": [GK, ...B4, ["LM", 10, 68], ["LCM", 30, 72], ["CM", 50, 76], ["RCM", 70, 72], ["RM", 90, 68], ["ST", 50, 26]],
  "3-5-2": [GK, ...B3, ["LWB", 8, 76], ["LCM", 30, 72], ["CM", 50, 82], ["RCM", 70, 72], ["RWB", 92, 76], ["LST", 36, 30], ["RST", 64, 30]],
  "3-4-3": [GK, ...B3, ["LM", 12, 76], ["LCM", 38, 76], ["RCM", 62, 76], ["RM", 88, 76], ["LW", 16, 34], ["ST", 50, 26], ["RW", 84, 34]],
  "3-4-2-1": [GK, ...B3, ["LWB", 10, 76], ["LCM", 38, 78], ["RCM", 62, 78], ["RWB", 90, 76], ["LAM", 32, 50], ["RAM", 68, 50], ["ST", 50, 26]],
  "5-3-2": [GK, ...B5, ["LCM", 30, 72], ["CM", 50, 76], ["RCM", 70, 72], ["LST", 36, 30], ["RST", 64, 30]],
  "5-4-1": [GK, ...B5, ["LM", 12, 70], ["LCM", 37, 72], ["RCM", 63, 72], ["RM", 88, 70], ["ST", 50, 26]]
};

export const GRADES: string[] = ["A", "B", "C", "D", "E", "F"];
export const GRADE_COLORS: Record<string, string> = { A: "#7BC96F", B: "#B5D96B", C: "#F2D45C", D: "#F5A25D", E: "#EE7B5B", F: "#E5534B" };

export const LEVELS: { name: string; color: string }[] = [
  { name: "Very poor", color: "#E5534B" },
  { name: "Poor", color: "#F5A25D" },
  { name: "Okay", color: "#F2C94C" },
  { name: "Good", color: "#9BD36B" },
  { name: "Very good", color: "#2E9E4F" }
];

export const PALETTE: Record<Theme, Record<string, string>> = {
  light: { blue: "#2B4FC2", orange: "#C8620F", green: "#13805C", purple: "#7B3FB0" },
  dark: { blue: "#7F9DFF", orange: "#F29A4B", green: "#4FCB9F", purple: "#C79BFF" }
};

export const COLORS: Record<Theme, Record<string, string>> = {
  dark: { surface2: "#141414", surface0: "#1e1e1e", neutral: "#2a2a2a", border: "rgba(255,255,255,0.14)", borderStrong: "rgba(255,255,255,0.28)", text: "#f1f1f1", textMuted: "#808080", accent: "#4C93E8" },
  light: { surface2: "#ffffff", surface0: "#f7f7f5", neutral: "#ececec", border: "rgba(0,0,0,0.16)", borderStrong: "rgba(0,0,0,0.32)", text: "#1a1a1a", textMuted: "#8a8a8a", accent: "#2F7BD6" }
};

export const CURRENCIES: Record<string, string> = {
  USD: "$", EUR: "\u20AC", GBP: "\u00A3", AUD: "A$", CAD: "C$", NZD: "NZ$",
  CHF: "CHF ", SEK: "SEK ", NOK: "NOK ", DKK: "DKK ", JPY: "\u00A5", BRL: "R$", MXN: "MX$"
};

export const INTERVAL_SHORT: Record<string, string> = { week: "p/w", month: "p/m", year: "p/a" };

export const PROFILES: string[] = [
  "Ball-playing centre-back", "Aggressive centre-back", "Overlapping full-back", "Inverted full-back",
  "Defensive midfielder", "Deep-lying playmaker", "Box-to-box midfielder", "Advanced playmaker",
  "Wide playmaker", "Inverted winger", "Traditional winger", "Inside forward",
  "False nine", "Pressing forward", "Target forward", "Poacher"
];

export const COUNTRIES: Record<string, string> = {
  Argentina: "ar", Australia: "au", Austria: "at", Belgium: "be", Bolivia: "bo", "Bosnia and Herzegovina": "ba",
  Brazil: "br", Bulgaria: "bg", Cameroon: "cm", Canada: "ca", Chile: "cl", China: "cn", Colombia: "co",
  "Costa Rica": "cr", Croatia: "hr", Czechia: "cz", Denmark: "dk", Ecuador: "ec", Egypt: "eg", England: "gb-eng",
  Estonia: "ee", Finland: "fi", France: "fr", Georgia: "ge", Germany: "de", Ghana: "gh", Greece: "gr",
  Hungary: "hu", Iceland: "is", Iran: "ir", Ireland: "ie", Israel: "il", Italy: "it", "Ivory Coast": "ci",
  Jamaica: "jm", Japan: "jp", Latvia: "lv", Lithuania: "lt", Mexico: "mx", Morocco: "ma", Netherlands: "nl",
  "New Zealand": "nz", Nigeria: "ng", "North Macedonia": "mk", "Northern Ireland": "gb-nir", Norway: "no",
  Paraguay: "py", Peru: "pe", Poland: "pl", Portugal: "pt", Romania: "ro", Scotland: "gb-sct", Senegal: "sn",
  Serbia: "rs", Slovakia: "sk", Slovenia: "si", "South Africa": "za", "South Korea": "kr", Spain: "es",
  Sweden: "se", Switzerland: "ch", Turkey: "tr", Ukraine: "ua", "United States": "us", Uruguay: "uy",
  Venezuela: "ve", Wales: "gb-wls"
};

export interface Attr { name: string; lines: string[]; cat: string; }
export interface RadarCfg { id: string; title: string; short: string; cats: string[][]; attrs: Attr[]; sample: string[]; }

function a(name: string, lines: string[], cat: string): Attr { return { name, lines, cat }; }

export const RADARS: RadarCfg[] = [
  {
    id: "phys", title: "Physical attributes", short: "Physical",
    cats: [["blue", "Power & strength"], ["orange", "Mobility"], ["green", "Fitness"]],
    attrs: [
      a("Speed", ["Speed"], "blue"), a("First Step (Acceleration)", ["First Step", "(Accel.)"], "blue"),
      a("Jumping", ["Jumping"], "blue"), a("Lower Body Strength", ["Lower Body", "Strength"], "blue"),
      a("Upper Body Strength", ["Upper Body", "Strength"], "blue"), a("Core Strength", ["Core Strength"], "blue"),
      a("Change of Direction", ["Change of", "Direction"], "orange"), a("Endurance", ["Endurance"], "green"),
      a("Durability", ["Durability"], "green"), a("Intensity", ["Intensity"], "green")
    ],
    sample: ["7", "8", "4", "7", "5", "7", "9", "6", "7", "7"]
  },
  {
    id: "tech", title: "Technical / tactical attributes (placeholder names)", short: "Technical / tactical",
    cats: [["blue", "Technical"], ["purple", "Tactical"]],
    attrs: [
      a("First touch", ["First", "touch"], "blue"), a("Passing", ["Passing"], "blue"), a("Dribbling", ["Dribbling"], "blue"),
      a("Finishing", ["Finishing"], "blue"), a("Crossing", ["Crossing"], "blue"), a("Positioning", ["Positioning"], "purple"),
      a("Off the ball", ["Off the", "ball"], "purple"), a("Pressing", ["Pressing"], "purple"),
      a("Game reading", ["Game", "reading"], "purple"), a("Transitions", ["Transitions"], "purple")
    ],
    sample: ["9", "9", "10", "9", "6", "9", "10", "4", "9", "8"]
  },
  {
    id: "ment", title: "Mental / psychological attributes (placeholder names)", short: "Mental / psychological",
    cats: [["green", "Cognitive"], ["orange", "Character"]],
    attrs: [
      a("Decision making", ["Decision", "making"], "green"), a("Composure", ["Composure"], "green"), a("Focus", ["Focus"], "green"),
      a("Vision", ["Vision"], "green"), a("Awareness", ["Awareness"], "green"), a("Leadership", ["Leadership"], "orange"),
      a("Work rate", ["Work rate"], "orange"), a("Drive", ["Drive"], "orange"), a("Bravery", ["Bravery"], "orange"),
      a("Teamwork", ["Teamwork"], "orange")
    ],
    sample: ["9", "9", "9", "10", "9", "8", "7", "9", "8", "8"]
  }
];

function attrNames(id: string, cat?: string): string[] {
  const cfg = RADARS.find((r) => r.id === id);
  if (!cfg) return [];
  return cfg.attrs.filter((x) => !cat || x.cat === cat).map((x) => x.name);
}

export const NOTE_GROUPS: { key: "technical" | "tactical" | "social" | "physical"; label: string; attrs: string[] }[] = [
  { key: "technical", label: "Technical", attrs: attrNames("tech", "blue") },
  { key: "tactical", label: "Tactical", attrs: attrNames("tech", "purple") },
  { key: "social", label: "Social", attrs: attrNames("ment") },
  { key: "physical", label: "Physical", attrs: attrNames("phys") }
];

export const PC_CATEGORIES: string[] = [
  "Technical", "Tactical", "Physical", "Mental", "Character", "Leadership", "Financial", "Contract", "Availability", "Age",
  "Potential", "Injury", "Versatility", "Resale value", "Model fit", "Style fit", "Experience", "Eligibility", "Other"
];

function emptyRatings(): Record<string, string[]> {
  const r: Record<string, string[]> = {};
  RADARS.forEach((c) => { r[c.id] = c.attrs.map(() => ""); });
  return r;
}

function sampleRatings(): Record<string, string[]> {
  const r: Record<string, string[]> = {};
  RADARS.forEach((c) => { r[c.id] = c.sample.slice(); });
  return r;
}

export function blankReport(): Report {
  return {
    name: "", photo: "", nationality: "", flagImage: "", team: "", teamLogo: "", league: "", leagueLogo: "",
    dob: "", reportDate: "", contractExpiry: "", salaryMin: "", salaryMax: "", currency: "USD", interval: "year",
    scout: "", tmUrl: "", videoUrl: "", grade: "C", gradeNote: "", profile: "", modelRating: "", modelSimilarity: "",
    showRadars: true, footL: 2, footR: 2, technical: [], tactical: [], social: [], physical: [], aiContext: "", pros: [], cons: [],
    ratings: emptyRatings(),
    pitchIn: { formation: "4-3-3", marks: {} },
    pitchOut: { formation: "4-4-2", marks: {} }
  };
}

export function sampleReport(): Report {
  return {
    name: "Lionel Messi",
    showRadars: true,
    photo: "https://images.fotmob.com/image_resources/playerimages/30981.png",
    nationality: "Argentina",
    flagImage: "",
    team: "Inter Miami",
    teamLogo: "https://thumb.wikimedia.org/wikipedia/en/thumb/5/5c/Inter_Miami_CF_logo.svg/1280px-Inter_Miami_CF_logo.svg.png",
    league: "MLS",
    leagueLogo: "https://thumb.wikimedia.org/wikipedia/en/thumb/c/c7/Major_League_Soccer_logo.svg/1280px-Major_League_Soccer_logo.svg.png",
    dob: "1987-06-24",
    reportDate: "",
    contractExpiry: "2028-12-31",
    salaryMin: "20000000",
    salaryMax: "25000000",
    currency: "USD",
    interval: "year",
    scout: "Thomas Nicole",
    tmUrl: "https://www.transfermarkt.com/lionel-messi/profil/spieler/28003",
    videoUrl: "",
    grade: "B",
    gradeNote: "Outstanding quality, but age and wages limit the deal.",
    profile: "Inside forward",
    modelRating: "88.7",
    modelSimilarity: "82.3",
    footL: 4,
    footR: 3,
        aiContext: "",
    technical: [
      { id: "t1", attr: "Dribbling", rating: "10", text: "elite close control, almost impossible to dispossess in tight spaces" },
      { id: "t2", attr: "Passing", rating: "9", text: "threads progressive passes through the lines with both feet" },
      { id: "t3", attr: "Finishing", rating: "9", text: "calm finisher from inside and outside the box" }
    ],
    tactical: [
      { id: "a1", attr: "Positioning", rating: "9", text: "finds pockets between the lines to receive" },
      { id: "a2", attr: "Pressing", rating: "4", text: "rarely presses, the team has to cover his work off the ball" }
    ],
    social: [
      { id: "s1", attr: "Leadership", rating: "8", text: "leads by example and sets the standards in the group" },
      { id: "s2", attr: "Teamwork", rating: "8", text: "settled in the group and well respected" }
    ],
    physical: [
      { id: "p1", attr: "First Step (Acceleration)", rating: "8", text: "still sharp over the first few yards despite his age" },
      { id: "p2", attr: "Jumping", rating: "4", text: "limited in the air, not suited to aerial duels" }
    ],
     pros: [
      { id: "pp1", cat: "Versatility", text: "Two-footed: can be used in different ways" },
      { id: "pp2", cat: "Model fit", text: "Elite output: model rating 88.7/100" },
      { id: "pp3", cat: "Leadership", text: "Sets the standards in the group" }
    ],
    cons: [
      { id: "pc1", cat: "Age", text: "Age 39: short career runway, little resale value" },
      { id: "pc2", cat: "Financial", text: "Wages: $20M \u2013 $25M p/a is a big outlay" },
      { id: "pc3", cat: "Tactical", text: "Pressing: only 4/10 off the ball" }
    ],
    ratings: sampleRatings(),
    pitchIn: { formation: "4-3-3", marks: { "4-3-3": [0, 0, 0, 0, 0, 0, 0, 0, 2, 1, 1] } },
    pitchOut: { formation: "4-4-2", marks: { "4-4-2": [0, 0, 0, 0, 0, 0, 0, 0, 2, 2, 1] } }
  };
}
