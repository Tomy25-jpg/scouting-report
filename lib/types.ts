export type Theme = "dark" | "light";
export type ViewMode = "edit" | "output";
export type Interval = "week" | "month" | "year";
export type FileKind = "pdf" | "png";
export type Layout = "portrait" | "landscape";

export interface PitchState { formation: string; marks: Record<string, number[]>; }
export interface NotePoint { id: string; attr: string; rating: string; text: string; }
export interface ProItem { id: string; cat: string; text: string; }

export interface Report {
  name: string;
  photo: string;
  nationality: string;
  flagImage: string;
  team: string;
  teamLogo: string;
  league: string;
  leagueLogo: string;
  dob: string;
  reportDate: string;
  contractExpiry: string;
  salaryMin: string;
  salaryMax: string;
  currency: string;
  interval: Interval;
  scout: string;
  tmUrl: string;
  videoUrl: string;
  grade: string;
  gradeNote: string;
  profile: string;
  modelRating: string;
  modelSimilarity: string;
  showRadars: boolean;
  footL: number;
  footR: number;
  technical: NotePoint[];
  tactical: NotePoint[];
  social: NotePoint[];
  physical: NotePoint[];
  aiContext: string;  
  pros: ProItem[];
  cons: ProItem[];
  ratings: Record<string, string[]>;
  pitchIn: PitchState;
  pitchOut: PitchState;
}
