import { Banknote, Brain, CalendarClock, CircleDot, Coins, Compass, Crown, Dumbbell, FileText, Gauge, Globe, HeartPulse, Hourglass, Medal, Puzzle, Shuffle, Target, TrendingUp, Users } from "lucide-react";
import type { LucideIcon } from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  Technical: Target,
  Tactical: Compass,
  Physical: Dumbbell,
  Mental: Brain,
  Character: Users,
  Leadership: Crown,
  Financial: Banknote,
  Contract: FileText,
  Availability: CalendarClock,
  Age: Hourglass,
  Potential: TrendingUp,
  Injury: HeartPulse,
  Versatility: Shuffle,
  "Resale value": Coins,
  "Model fit": Gauge,
  "Style fit": Puzzle,
  Experience: Medal,
  Eligibility: Globe,
  Other: CircleDot
};

export function CatIcon({ cat }: { cat: string }) {
  const Icon = ICONS[cat] || CircleDot;
  return <Icon />;
}
