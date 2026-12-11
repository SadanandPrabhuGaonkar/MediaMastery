// Emails for a new enquiry: one to the team, one thank-you to the sender. Uses Resend's HTTP API.
// Off until RESEND_API_KEY is set. MAIL_FROM must be an address on a domain verified in Resend.
export type Enquiry = { name: string; brand: string; email: string; phone: string; services: string[]; message: string };

export const mailReady = () => !!process.env.RESEND_API_KEY;
const inbox = () => process.env.MAIL_TO || "hello@mediamastery.in";
const safe = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const frame = (heading: string, inner: string) => `<!doctype html><html><body style="margin:0;background:#050708;padding:32px 16px;font-family:Helvetica,Arial,sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;background:#0d1214;border-radius:12px;overflow:hidden">
<tr><td style="background:#00b4c7;color:#050708;padding:20px 32px;font-size:14px;font-weight:700;letter-spacing:.08em">MEDIA MASTERY</td></tr>
<tr><td style="padding:32px;color:#d5dcde;font-size:16px;line-height:1.6"><h1 style="margin:0 0 16px;color:#ffffff;font-size:26px;line-height:1.2">${heading}</h1>${inner}</td></tr>
</table></body></html>`;

const details = (e: Enquiry) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:24px 0 0">${
  [["Name", e.name], ["Brand", e.brand], ["Email", e.email], ["Phone", e.phone], ["Services", e.services.join(", ")], ["Message", e.message]]
    .filter(([, v]) => v)
    .map(([k, v]) => `<tr><td style="padding:10px 16px 10px 0;border-top:1px solid #232b2e;color:#8b979b;font-size:13px;vertical-align:top;width:90px">${k}</td><td style="padding:10px 0;border-top:1px solid #232b2e;color:#ffffff;white-space:pre-wrap">${safe(v)}</td></tr>`)
    .join("")}</table>`;

export const teamMail = (e: Enquiry) => ({
  to: inbox(), reply_to: e.email, subject: `New enquiry from ${e.name}, ${e.brand}`.replace(/\s+/g, " "),
  html: frame("New enquiry", details(e)),
});

export const senderMail = (e: Enquiry) => ({
  to: e.email, reply_to: inbox(), subject: "We have your message",
  html: frame(`Thank you, ${safe(e.name.split(/\s+/)[0])}.`, `<p style="margin:0">Your message is with us and we will be in touch soon. Reply to this email if you want to add anything.</p>${details(e)}`),
});

export async function send(mail: object) {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.RESEND_API_KEY}` },
    body: JSON.stringify({ from: process.env.MAIL_FROM || `Media Mastery <${inbox()}>`, ...mail }),
    cache: "no-store",
  }).catch(() => null);
  return !!res?.ok;
}
