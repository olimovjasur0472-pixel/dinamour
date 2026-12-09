// Telegram shu manzilga har bir yangi xabarni yuboradi (webhook).
import { handleUpdate } from "../lib/bot.mjs";
import { env, makeApi, makeStore, secretFor } from "../lib/runtime.mjs";

export default async (req) => {
  if (req.method !== "POST") return new Response("Dinamour bot ishlayapti.");
  const token = env("BOT_TOKEN");
  if (!token) return new Response("BOT_TOKEN yoʻq", { status: 200 });
  if (req.headers.get("x-telegram-bot-api-secret-token") !== secretFor(token)) {
    return new Response("forbidden", { status: 403 });
  }
  const update = await req.json().catch(() => null);
  if (update) {
    try {
      await handleUpdate(update, { api: makeApi(token), store: makeStore() });
    } catch (e) {
      console.error("update xatosi", e);
    }
  }
  return new Response("ok");
};

export const config = { path: "/api/telegram" };
