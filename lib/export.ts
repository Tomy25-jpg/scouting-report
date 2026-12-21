import type { FileKind, Layout } from "./types";

const PW = 560;
const PH = 792;

function readAsDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(new Error("read failed"));
    r.readAsDataURL(blob);
  });
}

// The download tool treats every "/api/img?u=..." link as the same picture, so every logo became the
// player photo. Turning each image into its own data link first avoids that. Returns a function that undoes it.
async function inlineImages(node: HTMLElement): Promise<() => void> {
  const imgs = Array.from(node.querySelectorAll("img"));
  const undo: (() => void)[] = [];
  await Promise.all(
    imgs.map(async (img) => {
      const src = img.getAttribute("src") || "";
      if (!src || src.startsWith("data:")) return;
      try {
        const res = await fetch(src);
        if (!res.ok) return;
        const data = await readAsDataUrl(await res.blob());
        img.setAttribute("src", data);
        undo.push(() => img.setAttribute("src", src));
        try {
          await img.decode();
        } catch {
          // the image still draws without this
        }
      } catch {
        // leave this image as it is
      }
    })
  );
  return () => undo.forEach((f) => f());
}

export async function buildFile(node: HTMLElement, kind: FileKind, layout: Layout, bg: string, filename: string): Promise<File> {
  const portrait = layout === "portrait";
  const W = portrait ? PW : PH;
  const H = portrait ? PH : PW;

  const { toPng } = await import("html-to-image");
  const undo = await inlineImages(node);
  let dataUrl = "";
  try {
    dataUrl = await toPng(node, { pixelRatio: 3, backgroundColor: bg, skipFonts: true, width: W, height: H });
  } finally {
    undo();
  }

  if (kind === "png") {
    const blob = await (await fetch(dataUrl)).blob();
    return new File([blob], filename, { type: "image/png" });
  }

  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ orientation: portrait ? "portrait" : "landscape", unit: "mm", format: "a4" });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  doc.addImage(dataUrl, "PNG", 0, 0, pageW, pageH);

  // keep the Transfermarkt and video icons clickable inside the PDF
  const rect = node.getBoundingClientRect();
  const k = rect.width / W || 1;
  const mm = pageW / W;
  node.querySelectorAll<HTMLElement>("a[data-link]").forEach((el) => {
    const href = el.getAttribute("href");
    if (!href) return;
    const r = el.getBoundingClientRect();
    doc.link(((r.left - rect.left) / k) * mm, ((r.top - rect.top) / k) * mm, (r.width / k) * mm, (r.height / k) * mm, { url: href });
  });

  const out = doc.output("blob");
  return new File([out], filename, { type: "application/pdf" });
}

export function saveFile(file: File): void {
  const url = URL.createObjectURL(file);
  const a = document.createElement("a");
  a.href = url;
  a.download = file.name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export async function shareFile(file: File): Promise<boolean> {
  const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
  if (nav.share && nav.canShare && nav.canShare({ files: [file] })) {
    try {
      await nav.share({ files: [file], title: file.name });
    } catch {
      // the person closed the share sheet
    }
    return true;
  }
  return false;
}
