// Har kuni soat 09:00 da (Toshkent) ishlaydi: muhim sanalarni tekshirib, mijozlarga eslatma yuboradi.
import { runReminders } from "../lib/bot.mjs";
import { env, makeApi, makeStore } from "../lib/runtime.mjs";

export default async () => {
  const token = env("BOT_TOKEN");
  if (!token) return new Response("BOT_TOKEN yoʻq");
  const sent = await runReminders({ api: makeApi(token), store: makeStore() });
  console.log(`eslatmalar yuborildi: ${sent}`);
  return new Response(`ok ${sent}`);
};

export const config = { schedule: "0 4 * * *" };
