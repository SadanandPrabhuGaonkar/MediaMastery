// Emails for a new enquiry: an alert to the team and a thank-you to the sender. Uses Resend's HTTP API.
// Off until RESEND_API_KEY is set. MAIL_FROM must be an address on a domain verified in Resend.
// Built for email clients: tables, inline styles, no web fonts; pictures live in public/mail.
export type Enquiry = { name: string; brand: string; email: string; phone: string; services: string[]; message: string };

// The promise in the thank-you email. Change it here if the team replies on a different rhythm.
export const REPLY_WITHIN = "within one working day";

export const mailReady = () => !!process.env.RESEND_API_KEY;
const inbox = () => process.env.MAIL_TO || "hello@mediamastery.in";
const site = () =>
  (process.env.SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "https://mediamastery.in")).replace(/\/$/, "");
const safe = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const first = (name: string) => name.trim().split(/\s+/)[0] || name;

const C = { night: "#050708", panel: "#0d1214", line: "#232b2e", teal: "#00b4c7", deep: "#0a6c78", cream: "#efebe2", ink: "#d5dcde", mute: "#8b979b", white: "#ffffff" };
const SANS = "Helvetica Neue,Helvetica,Arial,sans-serif";
const display = (size: number, color: string) =>
  `font-family:${SANS};font-size:${size}px;line-height:1;font-weight:800;letter-spacing:-0.02em;text-transform:uppercase;color:${color}`;

const button = (href: string, label: string, fill = C.teal, text = C.night) =>
  `<a href="${href}" style="display:inline-block;background:${fill};color:${text};font-family:${SANS};font-size:15px;font-weight:700;line-height:1;text-decoration:none;padding:15px 22px;border-radius:999px;margin:0 8px 10px 0">${label}</a>`;

// One page shell shared by both emails: dark ground, logo bar, body rows, footer.
const page = (preheader: string, rows: string, footer: string) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="dark"><meta name="supported-color-schemes" content="dark">
<style>@media (max-width:620px){.px{padding-left:24px!important;padding-right:24px!important}.big{font-size:44px!important}.col{display:block!important;width:100%!important;padding:0 0 12px!important}.col{padding:0 0 18px!important}}</style></head>
<body style="margin:0;padding:0;background:${C.night}">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:${C.night}">${safe(preheader)}&#8203;&nbsp;&#8203;&nbsp;&#8203;&nbsp;&#8203;&nbsp;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="${C.night}" style="background:${C.night}"><tr><td align="center" style="padding:24px 12px 40px">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px">
<tr><td class="px" style="padding:12px 40px 28px"><a href="${site()}"><img src="${site()}/mail/logo.png" width="210" height="36" alt="Media Mastery" style="display:block;border:0;width:210px;height:36px"></a></td></tr>
${rows}
<tr><td class="px" style="padding:32px 40px 0;font-family:${SANS};font-size:13px;line-height:1.6;color:${C.mute}">${footer}</td></tr>
</table></td></tr></table></body></html>`;

const row = (inner: string, bg = C.panel, pad = "36px 40px") =>
  `<tr><td class="px" bgcolor="${bg}" style="background:${bg};padding:${pad}">${inner}</td></tr>`;
const hero = (file: string, h: number, alt: string) =>
  `<tr><td style="padding:0;line-height:0"><a href="${site()}"><img src="${site()}/mail/${file}" width="600" height="${h}" alt="${alt}" style="display:block;border:0;width:100%;height:auto;background:${C.night};color:${C.teal};font-family:${SANS};font-size:20px"></a></td></tr>`;
const gap = (h = 8) => `<tr><td style="height:${h}px;line-height:${h}px;font-size:0">&nbsp;</td></tr>`;

const details = (e: Enquiry, keys: string[], ink: string, mute: string, line: string) =>
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${(
    [["Name", e.name], ["Brand", e.brand], ["Email", e.email], ["Phone", e.phone], ["Services", e.services.join(", ")], ["Message", e.message]] as const
  )
    .filter(([k, v]) => v && keys.includes(k))
    .map(([k, v]) => `<tr><td valign="top" style="padding:12px 16px 12px 0;border-top:1px solid ${line};font-family:${SANS};font-size:13px;color:${mute};width:88px">${k}</td><td style="padding:12px 0;border-top:1px solid ${line};font-family:${SANS};font-size:15px;line-height:1.55;color:${ink};white-space:pre-wrap">${safe(v)}</td></tr>`)
    .join("")}</table>`;

const chips = (items: string[]) =>
  items.map((s) => `<span style="display:inline-block;border:1px solid ${C.teal};color:${C.teal};font-family:${SANS};font-size:13px;line-height:1;padding:8px 12px;border-radius:999px;margin:0 6px 6px 0">${safe(s)}</span>`).join("");

// To the team: who it is, one tap to answer, then everything they wrote.
export const teamMail = (e: Enquiry) => {
  const when = new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" });
  const digits = e.phone.replace(/\D/g, "");
  const subject = `Re: your enquiry to Media Mastery`;
  const actions = [
    button(`mailto:${encodeURIComponent(e.email)}?subject=${encodeURIComponent(subject)}`, `Reply to ${safe(first(e.name))}`),
    digits.length >= 8 ? button(`https://wa.me/${digits}`, "WhatsApp", C.panel, C.white).replace("border-radius", `border:1px solid ${C.line};border-radius`) : "",
    digits.length >= 8 ? button(`tel:+${digits}`, "Call", C.panel, C.white).replace("border-radius", `border:1px solid ${C.line};border-radius`) : "",
  ].join("");
  const admin = process.env.STRAPI_URL ? `${process.env.STRAPI_URL.replace(/\/$/, "")}/admin/content-manager/collection-types/api::enquiry.enquiry` : "";
  return {
    to: inbox(), reply_to: e.email, subject: `New lead: ${e.name}, ${e.brand}`.replace(/\s+/g, " "),
    html: page(
      `${e.name} from ${e.brand} wants to talk${e.services.length ? `: ${e.services.join(", ")}` : ""}.`,
      hero("hero-lead.jpg", 210, "New lead. Move fast.") +
        row(`<p style="margin:0 0 12px;font-family:${SANS};font-size:13px;color:${C.mute}">Fresh off the contact form · ${when} IST</p>
<h1 class="big" style="margin:0;${display(52, C.white)}">${safe(e.name)}</h1>
<p style="margin:10px 0 0;${display(24, C.teal)};font-weight:700">${safe(e.brand)}</p>
${e.services.length ? `<div style="margin:24px 0 0">${chips(e.services)}</div>` : ""}`, C.panel, "36px 40px 28px") +
        (e.message ? row(`<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td valign="top" style="width:44px;font-family:Georgia,serif;font-size:64px;line-height:.9;color:${C.teal}">&ldquo;</td><td style="font-family:${SANS};font-size:18px;line-height:1.55;color:${C.white};white-space:pre-wrap">${safe(e.message)}</td></tr></table>`, C.panel, "0 40px 28px") : "") +
        row(`<div>${actions}</div>`, C.panel, "0 40px 26px") +
        gap() +
        row(details(e, ["Email", "Phone"], C.ink, C.mute, C.line), C.panel, "16px 40px 20px"),
      `Hit reply and it goes straight to ${safe(e.email)}.${admin ? ` Every enquiry is also saved in the <a href="${admin}" style="color:${C.teal}">admin, under Enquiry</a>.` : ""}`,
    ),
  };
};

// To the person who wrote in: a poster-style thank-you, what happens next, their brief stamped as received, and the work.
export const senderMail = (e: Enquiry) => {
  const name = safe(first(e.name));
  const steps = [
    ["Read.", "Someone on the team reads every word, today."],
    ["Reply.", `First thoughts or a time to talk, ${REPLY_WITHIN}.`],
    ["Make.", "Then we build the plan around your brand."],
  ];
  const step = ([t, d]: string[]) =>
    `<td class="col" width="33%" valign="top" style="padding:0 10px 0 0"><p style="margin:0 0 8px;${display(30, C.teal)}">${t}</p><p style="margin:0;font-family:${SANS};font-size:15px;line-height:1.5;color:${C.ink}">${d}</p></td>`;
  return {
    to: e.email, reply_to: inbox(), subject: `${first(e.name)}, we got your message`,
    html: page(
      `A real person is already on it. Expect to hear from us ${REPLY_WITHIN}.`,
      hero("hero-thanks.jpg", 440, "We got your message. And honestly? It made our day.") +
        row(`<h1 class="big" style="margin:0;${display(56, C.white)}">${name},<br><span style="color:${C.teal}">thank you.</span></h1>
<p style="margin:20px 0 0;font-family:${SANS};font-size:18px;line-height:1.55;color:${C.ink}">Your message just spiked our engagement. A real person on our team is already on it, and you'll hear from us ${REPLY_WITHIN}.</p>`, C.panel, "40px 40px 36px") +
        row(`<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>${steps.map(step).join("")}</tr></table>`, C.panel, "8px 40px 40px") +
        gap(14) +
        row(`<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td valign="top"><p style="margin:0 0 6px;${display(26, C.night)}">Your brief</p>
<p style="margin:0;font-family:${SANS};font-size:14px;color:#55605f">Something to add? Just hit reply.</p></td>
<td valign="top" align="right" style="width:96px"><img src="${site()}/mail/stamp.png" width="96" height="96" alt="Brief received" style="display:block;border:0;width:96px;height:96px;margin:-14px -8px 0 0"></td></tr></table>
<div style="height:18px;line-height:18px;font-size:0">&nbsp;</div>
${details(e, ["Brand", "Email", "Phone", "Services", "Message"], "#0d1214", "#55605f", "#d6d0c3")}`, C.cream, "32px 40px 28px").replace(`style="background:${C.cream}`, `style="border-top:3px dashed ${C.night};background:${C.cream}`) +
        gap(14) +
        row(`<p style="margin:0;${display(34, C.night)}">Can't wait?<br>Neither can we.</p>
<p style="margin:14px 0 22px;font-family:${SANS};font-size:16px;line-height:1.5;color:${C.night}">Have a look at what we've been making while we read your brief.</p>
${button(`${site()}/work`, "See our work", C.night, C.white)}`, C.teal, "36px 40px 30px"),
      `<a href="${site()}" style="color:${C.ink};text-decoration:none">mediamastery.in</a> · <a href="mailto:${inbox()}" style="color:${C.ink};text-decoration:none">${inbox()}</a><br>You're getting this because you sent us a message through our website.`,
    ),
  };
};

export async function send(mail: object) {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.RESEND_API_KEY}` },
    body: JSON.stringify({ from: process.env.MAIL_FROM || `Media Mastery <${inbox()}>`, ...mail }),
    cache: "no-store",
  }).catch(() => null);
  return !!res?.ok;
}
