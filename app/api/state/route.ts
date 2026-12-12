import { db, setting, setSetting } from "../../../lib/db";
import { topics } from "../../../lib/courses";
export const dynamic = "force-dynamic";
export function GET(req: Request) {
  const id = new URL(req.url).searchParams.get("topic");
  if (id)
    return Response.json({
      lesson:
        db().prepare("SELECT body,model FROM lessons WHERE id=?").get(id) ||
        null,
      chat: db()
        .prepare("SELECT question,answer FROM chat WHERE topic=? ORDER BY seq")
        .all(id),
    });
  return Response.json({
    done: db()
      .prepare("SELECT id FROM progress")
      .all()
      .map((r) => r.id),
    last: setting("last"),
    model: setting("model"),
  });
}
export async function POST(req: Request) {
  const { action, id, value } = await req.json();
  if (action === "model" && typeof value === "string")
    setSetting("model", value);
  else if (topics.some((t) => t.id === id)) {
    if (action === "open") setSetting("last", id);
    else if (action === "done" && typeof value === "boolean")
      db()
        .prepare(
          value
            ? "INSERT OR IGNORE INTO progress VALUES(?)"
            : "DELETE FROM progress WHERE id=?",
        )
        .run(id);
    else return new Response("Unknown action", { status: 400 });
  } else return new Response("Unknown topic", { status: 400 });
  return Response.json({ ok: true });
}
