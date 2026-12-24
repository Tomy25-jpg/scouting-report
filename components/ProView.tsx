"use client";

import { useRef } from "react";
import type { ProItem } from "../lib/types";
import { CatIcon } from "./CatIcon";
import { MAX_FONT, useFit } from "./Bullets";

// The pros or cons list on the sheet: the category icon, then the note. The text shrinks to fit its box.
export default function ProView({ items, tone }: { items: ProItem[]; tone: "pro" | "con" }) {
  const ref = useRef<HTMLDivElement>(null);
  useFit(ref, MAX_FONT, [JSON.stringify(items)]);
  const shown = items.filter((p) => p.text.trim() !== "");
  return (
    <div className="rend" ref={ref}>
      {shown.map((p) => (
        <div className="pci" key={p.id} title={p.cat || "Other"}>
          <span className={"pci-ico " + tone}><CatIcon cat={p.cat} /></span>
          <span>{p.text}</span>
        </div>
      ))}
    </div>
  );
}
