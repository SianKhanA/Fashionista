import { query, write } from "@/db/runtime";
import { siteUrl } from "@/lib/site-url";

export class RequestError extends Error {
  constructor(message: string, readonly status = 400) { super(message); }
}

export function json(body: unknown, status = 200) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

export function errorResponse(error: unknown) {
  if (error instanceof RequestError) return json({ error: error.message }, error.status);
  return json({ error: "This service is temporarily unavailable. Please contact the boutique." }, 503);
}

export function checkOrigin(request: Request) {
  const origin = request.headers.get("origin");
  const ownOrigin = process.env.NODE_ENV === "production"
    ? (process.env.VERCEL_ENV === "preview" && process.env.VERCEL_URL ? "https://" + process.env.VERCEL_URL : siteUrl())
    : new URL(request.url).origin;
  if (request.headers.get("sec-fetch-site") === "cross-site" || (origin && origin !== ownOrigin)) {
    throw new RequestError("Request origin not allowed.", 403);
  }
}

export async function readBody(request: Request, max = 12_288) {
  if (Number(request.headers.get("content-length")) > max) throw new RequestError("Request too large.", 413);
  const reader = request.body?.getReader();
  if (!reader) throw new RequestError("Request body required.");
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let body = "";
  let bytes = 0;
  try {
    while (true) {
      const chunk = await reader.read();
      if (chunk.done) break;
      bytes += chunk.value.length;
      if (bytes > max) { await reader.cancel(); throw new RequestError("Request too large.", 413); }
      body += decoder.decode(chunk.value, { stream: true });
    }
    return body + decoder.decode();
  } catch (error) {
    if (error instanceof RequestError) throw error;
    throw new RequestError("Invalid request body.");
  } finally {
    reader.releaseLock();
  }
}

export function record(value: unknown): Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) throw new RequestError("Invalid request.");
  return value as Record<string, unknown>;
}

export async function readJson(request: Request) {
  checkOrigin(request);
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    throw new RequestError("JSON required.", 415);
  }
  const body = await readBody(request);
  try { return record(JSON.parse(body)); } catch { throw new RequestError("Invalid JSON request."); }
}

async function digest(value: string) {
  return new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value)));
}

export async function checkOwner(request: Request) {
  const secret = process.env.STORE_OWNER_KEY;
  if (!secret || !/^[a-fA-F0-9]{64}$/.test(secret)) throw new RequestError("Owner access is disabled.", 404);
  checkOrigin(request);
  const candidate = /^Bearer ([a-fA-F0-9]{64})$/.exec(request.headers.get("authorization") ?? "")?.[1];
  if (!candidate) throw new RequestError("Owner authorization required.", 401);
  const [expected, actual] = await Promise.all([digest(secret), digest(candidate)]);
  let difference = 0;
  for (let i = 0; i < expected.length; i++) difference |= expected[i] ^ actual[i];
  if (difference) throw new RequestError("Owner authorization required.", 401);
}

export async function limit(request: Request, route: string, max: number) {
  const ip = process.env.VERCEL === "1" ? request.headers.get("x-vercel-forwarded-for") : request.headers.get("cf-connecting-ip");
  const identifier = ip?.split(",")[0].trim().slice(0, 64) || "unknown";
  const hashed = await digest(route + ":" + identifier + ":" + (process.env.STORE_OWNER_KEY ?? ""));
  const key = Array.from(hashed, (byte) => byte.toString(16).padStart(2, "0")).join("");
  const now = Math.floor(Date.now() / 1000);
  const expires = (Math.floor(now / 600) + 1) * 600;
  const [result] = await query<{ count: number }>(
    "INSERT INTO request_limits (bucket, expires, count) VALUES (?, ?, 1) ON CONFLICT (bucket, expires) DO UPDATE SET count = MIN(count + 1, ?) RETURNING count",
    [key, expires, max + 1],
  );
  if (Math.random() < 0.02) await write("DELETE FROM request_limits WHERE expires <= ?", [now]);
  if (result.count > max) throw new RequestError("Too many requests. Try again in a few minutes.", 429);
}
