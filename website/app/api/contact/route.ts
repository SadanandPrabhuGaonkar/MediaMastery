// Receives the contact form: saves it as an Enquiry in Strapi and emails it (lib/mail.ts). The browser never sees a key.
import { mailReady, send, senderMail, teamMail } from "@/lib/mail";

const limit = { max: 5, windowMs: 10 * 60_000 };
const seen = new Map<string, number[]>(); // per address; resets when the server restarts

const clean = (value: unknown, max: number) => (typeof value === "string" ? value.trim().slice(0, max) : "");
const reply = (status: number, body: object = {}) => Response.json(body, { status });

export async function POST(request: Request) {
  const stores = !!(process.env.STRAPI_URL && process.env.STRAPI_FORM_TOKEN);
  if (!stores && !mailReady()) return reply(503);

  // 2 min per address is plenty for a person; this stops a script flooding the inbox
  const who = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
  const now = Date.now(), recent = (seen.get(who) ?? []).filter((t) => now - t < limit.windowMs);
  if (recent.length >= limit.max) return reply(429);
  seen.set(who, [...recent, now]);

  const text = await request.text();
  if (text.length > 20_000) return reply(413);
  let body: Record<string, unknown>;
  try { body = JSON.parse(text); } catch { return reply(400); }

  // a field people cannot see: only a script fills it. Say thanks and drop it.
  if (clean(body.website, 200)) return reply(200);

  const name = clean(body.name, 100), brand = clean(body.brand, 100), email = clean(body.email, 200);
  const phone = clean(body.phone, 40), code = clean(body.code, 8);
  if (!name || !brand || !/^\S+@\S+\.\S+$/.test(email) || phone.replace(/\D/g, "").length < 4 || /[^\d\s()+.-]/.test(phone)) return reply(400);

  const services = Array.isArray(body.services) ? body.services.slice(0, 12).map((s) => clean(s, 80)).filter(Boolean) : [];
  const enquiry = { name, brand, email, phone: `${code} ${phone}`.trim(), services, message: clean(body.message, 4000) };
  const saved = stores && !!(await fetch(`${process.env.STRAPI_URL}/api/enquiries`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.STRAPI_FORM_TOKEN}` },
    body: JSON.stringify({ data: { ...enquiry, country: clean(body.country, 4), services: services.join("\n") } }),
    cache: "no-store",
  }).catch(() => null))?.ok;
  const mailed = mailReady() && (await send(teamMail(enquiry)));
  // it has to reach the team one way or the other; the thank-you only follows a message that did
  if (!saved && !mailed) return reply(502);
  if (mailReady()) await send(senderMail(enquiry));
  return reply(200);
}
