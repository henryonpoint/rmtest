// Cloudflare Pages Function: POST /api/contact
// Sends consultation requests by email through Resend (https://resend.com).
// Set these in Cloudflare Pages > Settings > Environment variables:
//   RESEND_API_KEY   your Resend API key (secret)
//   CONTACT_TO       where leads go, e.g. intake@robertsmarkland.com (comma separate for several)
//   CONTACT_FROM     a sender on a domain verified in Resend, e.g. "Website <web@robertsmarkland.com>"
//   TURNSTILE_SECRET optional, Cloudflare Turnstile secret key for spam protection

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

const esc = (s) => String(s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export async function onRequestPost({ request, env }) {
  let data;
  try { data = await request.formData(); } catch { return json({ ok: false, error: "Invalid form." }, 400); }

  // Honeypot: bots fill hidden fields
  if (data.get("website")) return json({ ok: true });

  const name = (data.get("name") || "").trim();
  const phone = (data.get("phone") || "").trim();
  const email = (data.get("email") || "").trim();
  const message = (data.get("message") || "").trim();
  const office = (data.get("office") || "").trim();
  const sms = data.get("sms_consent") ? "Yes" : "No";
  const page = (data.get("page") || "").trim();

  if (!name || (!phone && !email)) return json({ ok: false, error: "Please include your name and a phone number or email." }, 400);
  if (message.length > 5000 || name.length > 200) return json({ ok: false, error: "Message is too long." }, 400);

  if (env.TURNSTILE_SECRET) {
    const token = data.get("cf-turnstile-response");
    const v = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: new URLSearchParams({ secret: env.TURNSTILE_SECRET, response: token || "", remoteip: request.headers.get("CF-Connecting-IP") || "" }),
    }).then((r) => r.json()).catch(() => ({ success: false }));
    if (!v.success) return json({ ok: false, error: "Spam check failed." }, 400);
  }

  if (!env.RESEND_API_KEY || !env.CONTACT_TO || !env.CONTACT_FROM) {
    return json({ ok: false, error: "The contact form is not configured yet." }, 500);
  }

  const srcRows = [...data.keys()].filter((k) => k.startsWith("src_")).map((k) => `<b>${esc(k.slice(4))}:</b> ${esc(data.get(k))}`).join("<br>");
  const html = `<h2>New consultation request</h2>
<p><b>Name:</b> ${esc(name)}<br><b>Phone:</b> ${esc(phone)}<br><b>Email:</b> ${esc(email)}<br>
<b>Preferred office:</b> ${esc(office)}<br><b>Text messages OK:</b> ${sms}<br><b>Sent from page:</b> ${esc(page)}</p>
<p><b>What happened:</b><br>${esc(message).replace(/\n/g, "<br>")}</p>
${srcRows ? `<p><b>Lead source (ads tracking)</b><br>${srcRows}</p>` : ""}`;

  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: env.CONTACT_FROM,
      to: env.CONTACT_TO.split(",").map((s) => s.trim()),
      reply_to: email || undefined,
      subject: `Website consultation request: ${name}`,
      html,
    }),
  });
  if (!r.ok) return json({ ok: false, error: "We could not send your message." }, 502);
  return json({ ok: true });
}

export const onRequest = () => json({ ok: false, error: "Method not allowed." }, 405);
