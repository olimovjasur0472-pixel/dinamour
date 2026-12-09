// Telegram API, xotira (Netlify Blobs) va sozlamalar uchun yordamchilar.
import { createHash } from "node:crypto";
import { getStore } from "./vendor-blobs.mjs"; // @netlify/blobs 11.1.9, ichiga joylangan: npm install shart emas

export const env = (k) => (globalThis.Netlify?.env?.get?.(k) ?? process.env[k] ?? "").trim();

// Webhook maxfiy kaliti tokendan hisoblanadi: alohida sozlash shart emas.
export const secretFor = (token) => createHash("sha256").update(`dinamour:${token}`).digest("hex").slice(0, 48);

export function makeApi(token, fetchImpl = fetch) {
  return async function api(method, params = {}) {
    const url = `https://api.telegram.org/bot${token}/${method}`;
    let res;
    if (method === "sendDocument" && params.content !== undefined) {
      const fd = new FormData();
      for (const [k, v] of Object.entries(params)) {
        if (k === "content" || k === "filename") continue;
        fd.append(k, typeof v === "object" ? JSON.stringify(v) : String(v));
      }
      fd.append("document", new Blob([params.content], { type: "text/csv" }), params.filename || "fayl.csv");
      res = await fetchImpl(url, { method: "POST", body: fd });
    } else {
      res = await fetchImpl(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(params) });
    }
    const json = await res.json().catch(() => ({}));
    if (!json.ok) {
      const err = new Error(`${method}: ${json.description || res.status}`);
      err.tg = json;
      throw err;
    }
    return json.result;
  };
}

export function makeStore() {
  const s = getStore({ name: "dinamour", consistency: "strong" });
  return {
    get: (k) => s.get(k, { type: "json" }),
    set: (k, v) => s.setJSON(k, v),
    del: (k) => s.delete(k),
    list: async (prefix) => {
      const { blobs } = await s.list({ prefix });
      return blobs.map((b) => b.key);
    },
  };
}

// Testlar uchun: xotiradagi oddiy ombor
export function memoryStore() {
  const m = new Map();
  return {
    m,
    get: async (k) => (m.has(k) ? structuredClone(m.get(k)) : null),
    set: async (k, v) => { m.set(k, structuredClone(v)); },
    del: async (k) => { m.delete(k); },
    list: async (prefix) => [...m.keys()].filter((k) => k.startsWith(prefix)).sort(),
  };
}
