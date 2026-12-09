import { commerceEnabled, write } from "@/db/runtime";
import { errorResponse, json, limit, readJson, RequestError } from "@/lib/http-security";

export async function POST(request: Request) {
  try {
    if (!commerceEnabled()) throw new RequestError("Newsletter sign-ups are paused.", 503);
    const { email } = await readJson(request);
    if (typeof email !== "string" || email.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) throw new RequestError("Enter a valid email address.");
    await limit(request, "newsletter", 8);
    await write("INSERT OR IGNORE INTO newsletter (email,created_at) VALUES (?,?)", [email.trim().toLowerCase(), new Date().toISOString()]);
    return json({ message: "Welcome to the FashionistA list." });
  } catch (error) { return errorResponse(error); }
}
