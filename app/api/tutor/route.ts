import { db } from "../../../lib/db";
import { topics } from "../../../lib/courses";
import { host, models } from "../../../lib/ollama";
export async function POST(req: Request) {
  const { id, model, question } = await req.json();
  const t = topics.find((t) => t.id === id);
  if (
    !t ||
    !model ||
    (question !== undefined &&
      (typeof question !== "string" ||
        !question.trim() ||
        question.length > 4000))
  )
    return new Response("Invalid topic, model or question", { status: 400 });
  const saved = db().prepare("SELECT body FROM lessons WHERE id=?").get(id);
  if (!question && saved) return new Response(String(saved.body));
  try {
    if (!(await models()).includes(model))
      return new Response(
        "Selected model is no longer installed. Refresh models.",
        { status: 409 },
      );
    const history = question
      ? db()
          .prepare(
            "SELECT question,answer FROM chat WHERE topic=? ORDER BY seq DESC LIMIT 4",
          )
          .all(id)
          .reverse()
      : [];
    const messages = [
      {
        role: "system",
        content: `Tutor a beginner in ${t.course}, module ${t.module}, topic ${t.name}. Use clear Markdown. ${question ? "Give specific, encouraging feedback using this lesson: " + (saved?.body || "") : "Teach this topic with a short explanation, worked example and a practice question. For projects provide a brief, milestones and success criteria."}`,
      },
      ...history.flatMap((row) => [
        { role: "user", content: row.question },
        { role: "assistant", content: row.answer },
      ]),
      { role: "user", content: question || "Teach me this lesson." },
    ];
    const r = await fetch(host + "/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ model, messages, stream: true }),
      signal: AbortSignal.any([req.signal, AbortSignal.timeout(600000)]),
    });
    if (!r.ok || !r.body)
      return new Response(
        "Ollama could not load this model. Try another installed model.",
        { status: 502 },
      );
    const reader = r.body.pipeThrough(new TextDecoderStream()).getReader();
    const stream = new ReadableStream({
      async start(controller) {
        let buffer = "",
          body = "",
          finished = false;
        const parse = (line: string) => {
          if (!line.trim()) return;
          const chunk = JSON.parse(line);
          if (chunk.error) throw Error(chunk.error);
          const part = chunk.message?.content || "";
          if (part) {
            body += part;
            controller.enqueue(new TextEncoder().encode(part));
          }
          if (chunk.done) finished = true;
        };
        try {
          while (!finished) {
            const result = await reader.read();
            if (result.done) {
              parse(buffer);
              break;
            }
            buffer += result.value;
            const lines = buffer.split("\n");
            buffer = lines.pop() || "";
            lines.forEach(parse);
          }
          if (!finished || !body.trim()) throw Error("Incomplete reply");
          if (question)
            db()
              .prepare("INSERT INTO chat(topic,question,answer) VALUES(?,?,?)")
              .run(id, question, body);
          else
            db()
              .prepare("INSERT OR IGNORE INTO lessons VALUES(?,?,?)")
              .run(id, body, model);
          controller.close();
        } catch (e) {
          controller.error(e);
        } finally {
          await reader.cancel().catch(() => {});
        }
      },
    });
    return new Response(stream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-store",
      },
    });
  } catch {
    return new Response("Cannot reach Ollama. Open Ollama and retry.", {
      status: 503,
    });
  }
}
