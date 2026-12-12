export const host = (
  process.env.OLLAMA_BASE_URL || "http://127.0.0.1:11434"
).replace(/\/$/, "");
export async function models() {
  const r = await fetch(host + "/api/tags", {
    cache: "no-store",
    signal: AbortSignal.timeout(3500),
  });
  if (!r.ok) throw Error("Model list unavailable");
  const data = await r.json();
  return data.models.map((m: { name: string }) => m.name) as string[];
}
