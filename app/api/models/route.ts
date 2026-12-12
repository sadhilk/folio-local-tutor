import { models } from "../../../lib/ollama";
export const dynamic = "force-dynamic";
export async function GET() {
  try {
    return Response.json({ connected: true, models: await models() });
  } catch {
    return Response.json({ connected: false, models: [] });
  }
}
