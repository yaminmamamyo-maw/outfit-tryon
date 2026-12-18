import "server-only";

/**
 * Minimal FASHN API client (https://docs.fashn.ai).
 * POST /v1/run starts a job, GET /v1/status/{id} is polled until it completes.
 * We ask for base64 output because CDN URLs expire after 3 days.
 */
const BASE = process.env.FASHN_BASE_URL ?? "https://api.fashn.ai/v1";

export const fashnEnabled = () => Boolean(process.env.FASHN_API_KEY);

export class FashnError extends Error {}

export async function runFashn(modelName: string, inputs: Record<string, unknown>, timeoutMs = 110_000): Promise<string> {
  const key = process.env.FASHN_API_KEY;
  if (!key) throw new FashnError("FASHN_API_KEY is not set");
  const headers = { Authorization: `Bearer ${key}`, "Content-Type": "application/json" };

  const run = await fetch(`${BASE}/run`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      model_name: modelName,
      inputs: { output_format: "jpeg", return_base64: true, ...inputs },
    }),
  });
  if (!run.ok) throw new FashnError(`FASHN ${run.status}: ${(await run.text()).slice(0, 300)}`);
  const { id, error } = (await run.json()) as { id?: string; error?: unknown };
  if (!id) throw new FashnError(`FASHN did not start the job: ${JSON.stringify(error)}`);

  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    await new Promise((r) => setTimeout(r, 2500));
    const st = await fetch(`${BASE}/status/${encodeURIComponent(id)}`, { headers });
    const body = (await st.json()) as { status: string; output?: string[]; error?: { message?: string } | string | null };
    if (body.status === "completed" && body.output?.[0]) {
      const out = body.output[0];
      return out.startsWith("data:") || out.startsWith("http") ? out : `data:image/jpeg;base64,${out}`;
    }
    if (!["starting", "in_queue", "processing"].includes(body.status)) {
      const msg = typeof body.error === "string" ? body.error : body.error?.message;
      throw new FashnError(msg ?? `FASHN job ${body.status}`);
    }
  }
  throw new FashnError("FASHN job timed out");
}
