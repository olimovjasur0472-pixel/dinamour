// Qisqa havola: sayt.uz/bot → Telegram bot. QR kod uchun qulay: bot nomi oʻzgarsa ham QR ishlayveradi.
// sayt.uz/bot?s=gift → botni sovgʻa tanlashdan ochadi.
import { makeStore } from "../lib/runtime.mjs";

export default async (req) => {
  let username = "dinamourr_bot";
  try { username = (await makeStore().get("cfg/bot"))?.username || username; } catch { /* standart nom */ }
  const s = new URL(req.url).searchParams.get("s");
  const start = s && /^[A-Za-z0-9_-]{1,64}$/.test(s) ? `?start=${s}` : "";
  return Response.redirect(`https://t.me/${username}${start}`, 302);
};

export const config = { path: "/bot" };
