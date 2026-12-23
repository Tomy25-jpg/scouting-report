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

  const summary = String(body.summary || "").slice(0, 9000);
  const prompt =
    "You are an experienced football recruitment analyst helping a scout. Below is everything on a scouting report: age, contract, salary, the club context, foot ability, positional profile, club model rating and similarity, every attribute rating, every note, the DNA fit positions and the scout's own grade.\n\n" +
    "Go through all of it and return only the absolute key pros and cons of signing this player. Do not repeat the notes. Turn the facts into short insight points, and connect facts where the data supports it. For example: the salary against the budget in the club context, two good feet meaning he can be used in different ways, a short contract meaning a low fee, or age against resale value.\n\n" +
    "Each point is a short label, a colon, then a reason of up to 10 words, with numbers where useful. Examples: \"Affordable: $2M p/a fits our budget\", \"Two-footed: can be used in different ways\", \"Age 33: limited resale value\".\n\n" +
    "Give the 3 to 5 most important pros and the 3 to 5 most important cons. Only include a point if the report supports it, and do not invent facts.\n" +
    "Reply with JSON only, no markdown, in exactly this shape: {\"pros\": [\"...\"], \"cons\": [\"...\"]}\n\n" +
    "THE REPORT:\n" +
    summary;

  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "content-type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01" },
    body: JSON.stringify({
      model: process.env.ANTHROPIC_MODEL || "claude-sonnet-5-5",
      max_tokens: 500,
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
