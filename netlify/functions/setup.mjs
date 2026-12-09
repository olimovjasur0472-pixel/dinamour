// Sozlash sahifasi: sayt.uz/setup ni ochganda botni Telegram'ga ulaydi va holatini koʻrsatadi.
import { COMMANDS, DESCRIPTION, SHORT_DESCRIPTION } from "../lib/bot.mjs";
import { env, makeApi, makeStore, secretFor } from "../lib/runtime.mjs";

export async function runSetup({ token, api, store, origin }) {
  const r = { token: !!token, origin, steps: [], error: "" };
  if (!token) return r;
  try {
    const me = await api("getMe");
    r.username = me.username;
    r.steps.push(["Bot topildi", `@${me.username}`]);
    await api("setWebhook", {
      url: `${origin}/api/telegram`,
      secret_token: secretFor(token),
      allowed_updates: ["message", "callback_query"],
      drop_pending_updates: false,
    });
    r.steps.push(["Bot saytga ulandi", "xabarlar endi avtomatik javob oladi"]);
    await api("setMyCommands", { commands: COMMANDS });
    await api("setMyDescription", { description: DESCRIPTION });
    await api("setMyShortDescription", { short_description: SHORT_DESCRIPTION });
    r.steps.push(["Menyu va tavsif oʻrnatildi", "Start bosishdan oldingi matn ham tayyor"]);
    await store.set("cfg/bot", { username: me.username });
    const admin = await store.get("cfg/admin");
    if (admin?.chatId) {
      r.admin = admin;
    } else {
      let code = await store.get("cfg/admincode");
      if (!code?.code) {
        code = { code: String(Math.floor(100000 + Math.random() * 900000)) };
        await store.set("cfg/admincode", code);
      }
      r.adminCode = code.code;
    }
  } catch (e) {
    r.error = /Unauthorized|404/.test(String(e.message))
      ? "Token notoʻgʻri. BotFather bergan tokenni qaytadan nusxalab, Netlify'da BOT_TOKEN qiymatini yangilang."
      : `Telegram javobi: ${e.message}`;
  }
  return r;
}

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export function renderSetup(r) {
  const ok = (t, s) => `<li class="ok"><span class="dot">✓</span><div><b>${esc(t)}</b><small>${esc(s)}</small></div></li>`;
  const todo = (n, t, body) => `<li class="todo"><span class="dot">${n}</span><div><b>${esc(t)}</b>${body}</div></li>`;
  let list = "";
  if (!r.token) {
    list = todo(1, "Botni oching", `<p>Telegram'da <a href="https://t.me/BotFather">@BotFather</a> ga <code>/newbot</code> yozing. Nomi: <code>Dinamour</code>, username: <code>dinamour_bot</code> (band boʻlsa, boshqasi). BotFather token beradi.</p>`) +
      todo(2, "Tokenni Netlify'ga qoʻying", `<p>Netlify → saytingiz → <b>Site configuration → Environment variables → Add a variable</b>. Key: <code>BOT_TOKEN</code>, Value: tokenni joylang → <b>Create variable</b>.</p>`) +
      todo(3, "Saytni qayta chiqaring", `<p><b>Deploys → Trigger deploy → Deploy site</b>. 1 daqiqadan keyin shu sahifani yangilang.</p>`);
  } else if (r.error) {
    list = `<li class="err"><span class="dot">!</span><div><b>Ulanmadi</b><p>${esc(r.error)}</p></div></li>`;
  } else {
    list = r.steps.map(([t, s]) => ok(t, s)).join("") +
      (r.admin
        ? ok("Buyurtmalar sizga keladi", `«${r.admin.title || "admin chat"}» chatiga`)
        : todo("4", "Buyurtmalar qayerga kelsin?", `<p>Botni oching va unga shu xabarni yuboring:</p><p class="code">/admin ${esc(r.adminCode)}</p><p>Xodimlar bilan umumiy guruhga kelishini xohlasangiz, botni guruhga qoʻshing va xabarni guruhda yozing.</p>`));
  }
  const open = r.username ? `<a class="btn" href="https://t.me/${esc(r.username)}">Botni ochish</a>` : "";
  return `<!DOCTYPE html><html lang="uz"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex">
<title>Dinamour bot sozlamasi</title>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600&family=Jost:wght@400;500&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box}body{margin:0;background:#F6EFE6;color:#2B1A26;font:16px/1.6 Jost,system-ui,sans-serif;padding:48px 16px}
.c{max-width:620px;margin:0 auto;background:#FFFBF6;border:1px solid #E2D3C4;border-radius:28px;padding:clamp(24px,5vw,44px)}
h1{font:600 clamp(30px,5vw,40px)/1.1 'Cormorant Garamond',Georgia,serif;margin:0 0 6px;color:#3A1531}
.sub{color:#5A4452;margin:0 0 28px}
ul{list-style:none;padding:0;margin:0;display:grid;gap:14px}
li{display:flex;gap:14px;align-items:flex-start;padding:16px;border-radius:18px;background:#F6EFE6}
.dot{flex:none;display:grid;place-items:center;width:34px;height:34px;border-radius:50%;font-weight:500}
.ok .dot{background:#3A1531;color:#C8A165}.todo .dot{background:#C8A165;color:#2B1A26}.err .dot{background:#9B2C3B;color:#fff}
b{display:block}small{color:#5A4452}p{margin:6px 0 0;color:#5A4452}
code{background:#EEE3D6;padding:2px 6px;border-radius:6px}
.code{font:600 26px/1 Jost,sans-serif;letter-spacing:.06em;background:#3A1531;color:#F6EFE6;display:inline-block;padding:12px 18px;border-radius:12px;margin:10px 0}
a{color:#7A5726}.btn{display:inline-flex;align-items:center;min-height:50px;padding:0 26px;border-radius:999px;background:#3A1531;color:#F6EFE6;text-decoration:none;font-weight:500;margin-top:26px}
.foot{margin-top:22px;font-size:14px;color:#5A4452}
</style></head><body><main class="c">
<h1>Dinamour bot</h1><p class="sub">${r.token && !r.error ? "Bot ishlayapti. Quyida holati." : "Botni ishga tushirish uchun quyidagi qadamlarni bajaring."}</p>
<ul>${list}</ul>${open}
<p class="foot">Sahifani istalgan vaqtda yangilash mumkin: bot qayta ulanadi, buyurtmalar oʻchmaydi.</p>
</main></body></html>`;
}

export default async (req) => {
  const token = env("BOT_TOKEN");
  const origin = new URL(req.url).origin;
  const r = await runSetup({ token, api: token ? makeApi(token) : null, store: makeStore(), origin });
  return new Response(renderSetup(r), { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });
};

export const config = { path: "/setup" };
