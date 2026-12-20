import type { FileKind, Layout } from "./types";

const W = 560;
const H = 792;

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("image load failed"));
    img.src = src;
  });
}

export async function buildFile(node: HTMLElement, kind: FileKind, layout: Layout, bg: string, filename: string): Promise<File> {
  const { toPng } = await import("html-to-image");
  const dataUrl = await toPng(node, { pixelRatio: 3, cacheBust: true, backgroundColor: bg, skipFonts: true, width: W, height: H });
  const img = await loadImage(dataUrl);

  const portrait = layout === "portrait";
  const pw = portrait ? img.width : Math.round((img.height * 297) / 210);
  const ph = img.height;
  const canvas = document.createElement("canvas");
  canvas.width = pw;
  canvas.height = ph;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas unavailable");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, pw, ph);
  ctx.drawImage(img, Math.round((pw - img.width) / 2), 0);

  if (kind === "png") {
    const blob = await new Promise<Blob | null>((res) => canvas.toBlob((b) => res(b), "image/png"));
    if (!blob) throw new Error("png failed");
    return new File([blob], filename, { type: "image/png" });
  }

  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ orientation: portrait ? "portrait" : "landscape", unit: "mm", format: "a4" });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  doc.addImage(canvas.toDataURL("image/png"), "PNG", 0, 0, pageW, pageH);

  // keep the Transfermarkt and video icons clickable inside the PDF
  const rect = node.getBoundingClientRect();
  const k = rect.width / W || 1;
  const mm = pageH / H;
  const offX = (pageW - W * mm) / 2;
  node.querySelectorAll<HTMLElement>("a[data-link]").forEach((el) => {
    const href = el.getAttribute("href");
    if (!href) return;
    const r = el.getBoundingClientRect();
    doc.link(offX + ((r.left - rect.left) / k) * mm, ((r.top - rect.top) / k) * mm, (r.width / k) * mm, (r.height / k) * mm, { url: href });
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
