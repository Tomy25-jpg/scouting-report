import { NextRequest } from "next/server";

export const runtime = "nodejs";

function blocked(host: string): boolean {
  const h = host.toLowerCase();
  if (h === "localhost" || h.endsWith(".local") || h.endsWith(".internal")) return true;
  if (/^(127|10|0)\./.test(h) || /^192\.168\./.test(h) || /^169\.254\./.test(h) || /^172\.(1[6-9]|2\d|3[01])\./.test(h)) return true;
  if (h === "[::1]" || h.startsWith("[fc") || h.startsWith("[fd") || h.startsWith("[fe80")) return true;
  return false;
}

export async function GET(req: NextRequest) {
  const u = req.nextUrl.searchParams.get("u");
  if (!u) return new Response("Missing link", { status: 400 });

  let target: URL;
  try {
    target = new URL(u);
  } catch {
    return new Response("Bad link", { status: 400 });
  }
  if (!/^https?:$/.test(target.protocol) || blocked(target.hostname)) {
    return new Response("Blocked", { status: 400 });
  }

  const res = await fetch(target.toString(), {
    headers: { "user-agent": "ScoutingReportApp/1.0 (personal scouting tool)", accept: "image/*" },
    redirect: "follow"
  });
  if (!res.ok) return new Response("Image could not be fetched", { status: 502 });

  const type = res.headers.get("content-type") || "";
  if (!type.startsWith("image/")) return new Response("Not an image", { status: 415 });

  const buf = await res.arrayBuffer();
  if (buf.byteLength > 8000000) return new Response("Image too large", { status: 413 });

  return new Response(buf, { headers: { "content-type": type, "cache-control": "public, max-age=86400" } });
}
