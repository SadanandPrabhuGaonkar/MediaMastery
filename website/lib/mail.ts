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
<style>@media (max-width:620px){.px{padding-left:24px!important;padding-right:24px!important}.big{font-size:44px!important}.col{display:block!important;width:100%!important;padding:0 0 12px!important}.col img{width:100%!important;max-width:none!important;height:auto!important}}</style></head>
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
    to: inbox(), reply_to: e.email, subject: `New enquiry from ${e.name}, ${e.brand}`.replace(/\s+/g, " "),
    html: page(
      `${e.name} from ${e.brand} wants to talk${e.services.length ? `: ${e.services.join(", ")}` : ""}.`,
      row(`<p style="margin:0 0 14px;font-family:${SANS};font-size:14px;color:${C.night};font-weight:700">New enquiry · ${when} IST</p>
<h1 class="big" style="margin:0;${display(52, C.night)}">${safe(e.name)}</h1>
<p style="margin:10px 0 0;${display(26, C.night)};font-weight:700;opacity:.8">${safe(e.brand)}</p>`, C.teal, "36px 40px 32px") +
        row(`${e.services.length ? `<div style="margin:0 0 20px">${chips(e.services)}</div>` : ""}
${e.message ? `<p style="margin:0 0 24px;font-family:${SANS};font-size:18px;line-height:1.55;color:${C.white};white-space:pre-wrap">${safe(e.message)}</p>` : ""}
<div>${actions}</div>`) +
        gap() +
        row(details(e, ["Email", "Phone"], C.ink, C.mute, C.line), C.panel, "16px 40px 20px"),
      `Reply to this email and it goes straight to ${safe(e.email)}.${admin ? ` Every enquiry is also saved in the <a href="${admin}" style="color:${C.teal}">admin, under Enquiry</a>.` : ""}`,
    ),
  };
};

// To the person who wrote in: thanks, what happens next, what they sent, and the work to look at meanwhile.
export const senderMail = (e: Enquiry) => {
  const name = safe(first(e.name));
  const steps = [
    ["Today", "Someone on the team reads every word you sent."],
    [REPLY_WITHIN.replace(/^\w/, (c) => c.toUpperCase()), "We come back with first thoughts or a time to talk."],
    ["Then", "We plan the work around what your brand needs."],
  ];
  const pic = (file: string, alt: string) =>
    `<td class="col" width="50%" valign="top" style="padding:0 6px"><a href="${site()}/work"><img src="${site()}/mail/${file}" width="254" height="195" alt="${alt}" style="display:block;border:0;width:100%;max-width:254px;height:auto;border-radius:8px"></a></td>`;
  return {
    to: e.email, reply_to: inbox(), subject: `Thanks ${first(e.name)}, we have your message`,
    html: page(
      `We read every enquiry and reply ${REPLY_WITHIN}.`,
      row(`<h1 class="big" style="margin:0;${display(60, C.night)}">Thank you,<br>${name}.</h1>
<p style="margin:20px 0 0;font-family:${SANS};font-size:18px;line-height:1.5;color:${C.night}">Your message just spiked our engagement. We'll be in touch ${REPLY_WITHIN}.</p>`, C.teal, "44px 40px 40px") +
        row(`<p style="margin:0 0 18px;${display(22, C.white)}">What happens next</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${steps
          .map(([t, d]) => `<tr><td style="padding:14px 0;border-top:1px solid ${C.line};font-family:${SANS};font-size:15px;line-height:1.55;color:${C.ink}"><strong style="display:block;color:${C.teal};margin:0 0 2px">${t}</strong>${d}</td></tr>`)
          .join("")}</table>`) +
        gap() +
        row(`<p style="margin:0 0 6px;${display(22, C.night)}">What you sent us</p>
<p style="margin:0 0 12px;font-family:${SANS};font-size:14px;color:#55605f">Something to add? Just reply to this email.</p>
${details(e, ["Brand", "Email", "Phone", "Services", "Message"], "#0d1214", "#55605f", "#d6d0c3")}`, C.cream) +
        gap() +
        row(`<p style="margin:0 0 18px;${display(22, C.white)}">While you wait</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" ><tr>${pic("neon.jpg", "A Media Mastery visual")}${pic("crystal2.jpg", "A Media Mastery shoot")}</tr></table>
<div style="margin:22px 0 0">${button(`${site()}/work`, "See our work")}</div>`),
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
