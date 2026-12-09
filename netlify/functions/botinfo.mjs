// Sayt bot havolalarini toʻgʻri username bilan yangilashi uchun.
import { makeStore } from "../lib/runtime.mjs";

export default async () => {
  let username = "";
  try { username = (await makeStore().get("cfg/bot"))?.username || ""; } catch { /* xotira hali boʻsh */ }
  return Response.json({ username }, { headers: { "cache-control": "public, max-age=300" } });
};

export const config = { path: "/api/botinfo" };
