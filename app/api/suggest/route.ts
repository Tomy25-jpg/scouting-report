export const runtime = "nodejs";

export async function POST(req: Request) {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return Response.json({ error: "no-key" }, { status: 501 });

  let body: { summary?: string } = {};
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "bad-json" }, { status: 400 });
  }

  const summary = String(body.summary || "").slice(0, 6000);
  const prompt =
    "You are helping a football scout. Using only the information below, write the strongest pros and cons of signing this player. " +
    "Weigh age, contract length, salary, the club model rating and similarity, the attribute ratings and the scout's notes. " +
    "Reply with JSON only, no markdown, in exactly this shape: {\"pros\": [\"...\"], \"cons\": [\"...\"]}. " +
    "Give 3 to 5 short points each, under 14 words per point, in a neutral tone.\n\n" +
    summary;

  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "content-type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01" },
    body: JSON.stringify({
      model: process.env.ANTHROPIC_MODEL || "claude-sonnet-5-5",
      max_tokens: 600,
      messages: [{ role: "user", content: prompt }]
    })
  });
  if (!res.ok) return Response.json({ error: "upstream" }, { status: 502 });

  const data = await res.json();
  const text = (data.content || []).map((c: { text?: string }) => c.text || "").join("");
  const cleaned = text.replace(/```json|```/g, "").trim();

  try {
    const j = JSON.parse(cleaned);
    const fmt = (arr: string[]) => (arr || []).map((s) => "\u2022 " + s).join("\n");
    return Response.json({ pros: fmt(j.pros), cons: fmt(j.cons) });
  } catch {
    return Response.json({ error: "parse" }, { status: 502 });
  }
}
