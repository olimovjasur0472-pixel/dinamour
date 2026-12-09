// Botni Telegram'siz sinash: soxta API va xotiradagi ombor bilan barcha yoʻllar.
import assert from "node:assert/strict";
import { handleUpdate, runReminders, BTN, parseDM } from "../netlify/lib/bot.mjs";
import { memoryStore, makeApi, secretFor } from "../netlify/lib/runtime.mjs";
import { runSetup, renderSetup } from "../netlify/functions/setup.mjs";

const store = memoryStore();
const calls = [];
const api = async (method, params = {}) => {
  calls.push({ method, params });
  if (method === "getMe") return { username: "dinamour_test_bot" };
  return method.startsWith("send") || method === "editMessageText" ? { message_id: calls.length } : true;
};
let clock = new Date("2026-12-08T05:00:00Z"); // Toshkentda 10:00
const now = () => clock;
const USER = { id: 42, first_name: "Malika", username: "malika" };
const ADMIN = { chatId: -1001, title: "Dinamour xodimlar" };
let uid = 0;
const msg = (text, extra = {}) => ({ update_id: ++uid, message: { message_id: uid, chat: { id: extra.chatId ?? 42, type: extra.chatId ? "supergroup" : "private", title: extra.title }, from: extra.from || USER, text, ...extra.msg } });
const cb = (data, extra = {}) => ({ update_id: ++uid, callback_query: { id: String(uid), from: extra.from || USER, data, message: { message_id: 999, chat: { id: extra.chatId ?? 42, type: extra.chatId ? "supergroup" : "private" }, text: "oldingi" } } });
const run = (u) => handleUpdate(u, { api, store, now });

async function step(update, expect, label = expect) {
  const n = calls.length;
  await run(update);
  const got = calls.slice(n).map((c) => c.params.text || c.params.caption || "").join(" || ");
  assert.ok(got.toLowerCase().includes(expect.toLowerCase()), `\nKutilgan: ${expect}\nKeldi: ${got}`);
  console.log("✓", label);
  return calls.slice(n);
}

// 0) sana
assert.deepEqual(parseDM("25.12"), { d: 25, m: 12, y: null });
assert.equal(parseDM("31.02"), null);
assert.deepEqual(parseDM("29/02"), { d: 29, m: 2, y: null });
console.log("✓ sanani tushunish");

// 1) Sozlash sahifasi
const r = await runSetup({ token: "123:ABC", api, store, origin: "https://dinamour.netlify.app" });
const wh = calls.find((c) => c.method === "setWebhook");
assert.equal(wh.params.url, "https://dinamour.netlify.app/api/telegram");
assert.equal(wh.params.secret_token, secretFor("123:ABC"));
assert.ok(calls.some((c) => c.method === "setMyCommands" && c.params.commands.some((x) => x.command === "box")));
assert.match(r.adminCode, /^\d{6}$/);
assert.ok(renderSetup(r).includes(`/admin ${r.adminCode}`));
assert.ok(renderSetup({ token: false, steps: [] }).includes("BOT_TOKEN"));
console.log("✓ /setup: webhook, buyruqlar, tavsif, admin kodi");

// 2) Admin chat
await step(msg("/admin 000000", ADMIN), "Kod notoʻgʻri");
await step(msg(`/admin ${r.adminCode}`, ADMIN), "Tayyor");
assert.equal((await store.get("cfg/admin")).chatId, -1001);
assert.ok(renderSetup(await runSetup({ token: "123:ABC", api, store, origin: "https://x" })).includes("Dinamour xodimlar"));

// 3) Katalog, savat
await step(msg("/start"), "xush kelibsiz");
assert.ok(await store.get("users/42"), "foydalanuvchi saqlanmadi");
await step(msg(BTN.catalog), "Qaysi boʻlim");
await step(cb("cat:box"), "Sovgʻa toʻplamlari");
await step(cb("prod:box_classic"), "Dina Classic");
await step(cb("add:box_classic"), "Savatga qoʻshildi");
await step(cb("add:mug_name"), "840 000 soʻm");
await step(msg(BTN.cart), "Jami: 840 000 soʻm");
await step(cb("inc:mug_name"), "Jami: 990 000 soʻm");
await step(cb("dec:mug_name"), "Jami: 840 000 soʻm");

// 4) Quti yigʻish
await step(msg(BTN.box), "Quti hajmini tanlang");
await step(cb("bxs:s"), "2 tagacha");
await step(cb("bx:perf_travel"), "Tanlandi: 1/2");
await step(cb("bx:card"), "Tanlandi: 2/2");
let out = await step(cb("bx:mug_name"), "", "toʻlgan qutiga qoʻshib boʻlmaydi");
assert.ok(out.some((c) => c.method === "answerCallbackQuery" && c.params.show_alert && c.params.text.includes("2 tagacha")));
await step(cb("bx:card"), "Tanlandi: 1/2", "tanlovni olib tashlash");
await step(cb("bx:mug_name"), "Tanlandi: 2/2");
await step(cb("bxdone"), "savatga qoʻshildi"); // 60 000 + 140 000 + 150 000 = 350 000
await step(cb("cart"), "Jami: 1 190 000 soʻm", "savat: toʻplam + oʻz qutisi");

// 5) Sovgʻa sifatida buyurtma
await step(cb("order"), "kim uchun");
await step(cb("ofor:gift"), "oluvchining ismi");
await step(msg("Onam"), "telefon raqami");
await step(msg("12"), "notoʻgʻri");
await step(msg("+998 90 111 22 33"), "Syurpriz");
await step(cb("surp:yes"), "Ismingiz");
await step(msg("Malika"), "Telefon");
await step(msg("", { msg: { contact: { phone_number: "+998901234567", first_name: "Malika" } } }), "Qabul qilish usuli");
await step(cb("deliv:courier"), "qayerga yetkazamiz");
await step(msg("Toshkent, Sergeli 5, 12-uy"), "Qaysi kuni");
await step(cb("odate:other"), "kun.oy");
await step(msg("07.12.2026"), "oʻtib ketgan");
await step(msg("01.12"), "60 kungacha", "keyingi yilga oʻtgan sana juda uzoq");
await step(msg("25.12"), "vaqt oraligʻida");
await step(cb("slot:1"), "Otkritkaga");
await step(msg("Aziz onajonim, tugʻilgan kuningiz muborak!"), "Qanday toʻlaysiz");
out = await step(cb("pay:2"), "tekshiring");
const summary = out.find((c) => c.params.text?.includes("tekshiring")).params.text;
for (const s of ["Onam", "Syurpriz", "25-dekabr", "14:00 – 18:00", "Click", "Oʻz qutingiz (Kichik quti)", "1 190 000"]) assert.ok(summary.includes(s), `xulosada yoʻq: ${s}`);
out = await step(cb("confirm:yes"), "qabul qilindi");
const adminMsg = out.find((c) => c.params.chat_id === -1001);
assert.ok(adminMsg?.params.reply_markup.inline_keyboard.flat().some((b) => b.callback_data.endsWith(":ship")), "admin xabarida holat tugmalari yoʻq");
const orderId = adminMsg.params.text.match(/#(\d{6}-\d{4})/)[1];
assert.equal((await store.get(`orders/${orderId}`)).status, "new");
assert.deepEqual(await store.get("uo/42"), [orderId]);
const sess = await store.get("s/42");
assert.ok(!Object.keys(sess.cart).length && !sess.custom.length, "savat tozalanmadi");
console.log("✓ buyurtma #" + orderId + " admin guruhga holat tugmalari bilan keldi");

// 6) Holatlar
out = await step(cb(`st:${orderId}:ship`), "", "begona odam holatni oʻzgartira olmaydi");
assert.ok(out.some((c) => c.method === "answerCallbackQuery" && c.params.text === "Faqat admin chatda"));
out = await step(cb(`st:${orderId}:ship`, { chatId: -1001, from: { id: 7, first_name: "Admin" } }), "yoʻlda", "admin «Yoʻlda» bosdi — mijozga xabar");
assert.ok(out.some((c) => c.method === "sendMessage" && c.params.chat_id === 42));
assert.ok(out.some((c) => c.method === "editMessageText" && c.params.text.includes("🚚 Yoʻlda")));
await step(msg(BTN.orders), "🚚 Yoʻlda", "Buyurtmalarim: holat koʻrinadi");
out = await step(cb(`st:${orderId}:done`, { chatId: -1001, from: { id: 7, first_name: "Admin" } }), "yetkazildi");
assert.ok(out.some((c) => c.params.chat_id === 42 && c.params.reply_markup?.inline_keyboard?.[0]?.[0]?.callback_data === "rv"));
await step(cb("rv"), "Baholang", "yetkazilgandan keyin fikr soʻraladi");
await step(msg("/cancel"), "Bekor qilindi");

// 7) Oʻziga, olib ketish, ertaga
await step(cb("add:socks_3"), "Savatga qoʻshildi");
await step(cb("order"), "kim uchun");
await step(cb("ofor:self"), "Ismingiz");
await step(msg("Malika"), "Telefon");
await step(msg("+998901234567"), "Qabul qilish usuli");
await step(cb("deliv:pickup"), "olib ketasiz");
await step(cb("odate:1"), "vaqt oraligʻida");
await step(cb("slot:0"), "Otkritkaga");
await step(cb("note:skip"), "toʻlaysiz");
out = await step(cb("pay:0"), "9-dekabr");
assert.ok(!out.find((c) => c.params.text?.includes("tekshiring")).params.text.includes("Oluvchi"));
await step(cb("confirm:yes"), "qabul qilindi");

// 8) Sovgʻa tanlash, sayt havolalari
await step(msg("/start gift"), "Kimga");
await step(cb("rcp:ayol"), "munosabat");
await step(cb("occ:march8"), "Byudjet");
await step(cb("bdg:b3"), "Dina Classic");
await step(msg(BTN.helper), "Kimga");
await step(cb("rcp:hamkasb"), "munosabat");
await step(cb("occ:corporate"), "Byudjet");
await step(cb("bdg:b2"), "Kompaniya nomi", "korporativ tanlansa — korporativ arizaga oʻtadi");
await step(msg("/cancel"), "Bekor");
await step(msg("/start box"), "Quti hajmini");
await step(msg("/start catalog"), "Qaysi boʻlim");
await step(msg("/start contact"), "Sergeli");
await step(msg("/start boshqa"), "xush kelibsiz");

// 9) Eslatmalar
await step(msg(BTN.remind), "Hozircha sana yoʻq");
await step(cb("rmadd"), "Kimning sanasi");
await step(msg("Onam"), "Qanday sana");
await step(cb("rmocc:bday"), "Kun.oy");
await step(msg("32.13"), "kun.oy shaklida");
await step(msg("11.12"), "Saqlandi");
await step(cb("rmadd"), "Kimning sanasi");
await step(msg("Ustozim"), "Qanday sana");
await step(cb("rmocc:other"), "Kun.oy");
await step(msg("14.01"), "Ustozim");
let n = calls.length;
assert.equal(await runReminders({ api, store, now }), 1, "8-dekabrda 11-dekabr uchun 3 kun oldin eslatma");
assert.ok(calls[n].params.text.includes("3 kundan keyin") && calls[n].params.text.includes("Onam"));
assert.equal(await runReminders({ api, store, now }), 0, "bir kunda ikki marta yuborilmaydi");
clock = new Date("2026-12-10T05:00:00Z");
assert.equal(await runReminders({ api, store, now }), 1, "1 kun oldin");
clock = new Date("2027-01-11T05:00:00Z");
n = calls.length;
assert.equal(await runReminders({ api, store, now }), 1, "yangi yildagi sana ham ishlaydi");
assert.ok(calls[n].params.text.includes("Ustozim"));
clock = new Date("2026-12-08T05:00:00Z");
console.log("✓ eslatmalar: 3 va 1 kun oldin, takrorlanmaydi, yil oʻtishi");
const rem = await store.get("rem/42");
assert.equal(rem.items[0].who, "Ustozim", "sanalar yil boʻyicha tartiblanadi");
await step(cb(`rmdel:${rem.items.find((i) => i.who === "Onam").id}`), "Ustozim", "sana oʻchirildi");
assert.equal((await store.get("rem/42")).items.length, 1);

// 10) Korporativ
await step(msg(BTN.corp), "Kompaniya nomi");
await step(msg("Artel"), "Nechta");
await step(msg("koʻp"), "raqam bilan");
await step(msg("25"), "byudjet");
await step(cb("cbg:c2"), "Qachonga");
await step(msg("25.12 gacha"), "telefon");
out = await step(msg("+998901234567"), "Arizangiz qabul qilindi");
assert.ok(out.some((c) => c.params.chat_id === -1001 && c.params.text.includes("Korporativ ariza") && c.params.text.includes("Artel")));

// 11) Savollar va aloqa
await step(msg(BTN.faq), "Koʻp beriladigan savollar");
await step(cb("faq:3"), "kuryer oluvchiga oldindan qoʻngʻiroq qilmaydi");
await step(cb("faq"), "Savolni tanlang");
await step(msg(BTN.contact), "Click");

// 12) Fikr
await step(msg("/start review"), "Baholang");
await step(cb("stars:5"), "fikringizni yozing");
await step(msg("ok"), "batafsilroq");
await step(msg("Qutisi juda chiroyli, onam xursand boʻldi!"), "shahardansiz");
await step(msg("Toshkent"), "rozimisiz");
out = await step(cb("consent:yes"), "rahmat");
assert.ok(out.some((c) => c.params.chat_id === -1001 && c.params.text.includes("Yangi fikr")));

// 13) Admin hisobotlari
const docOf = async (cmd) => { const k = calls.length; await run(msg(cmd, ADMIN)); return calls.slice(k).find((c) => c.method === "sendDocument")?.params.content || ""; };
const ordersCsv = await docOf("/orders");
assert.ok(ordersCsv.includes("Onam") && ordersCsv.includes("Yetkazildi") && ordersCsv.includes("1190000") && ordersCsv.includes("2026-12-25"));
assert.ok((await docOf("/leads")).includes("Artel"));
assert.ok((await docOf("/reviews")).includes("onam xursand"));
console.log("✓ /orders, /leads, /reviews: CSV fayllar");
await step(msg("/stats", ADMIN), "Buyurtmalar: <b>2</b>");
await step(msg("/orders"), "Oxirgi buyurtmalaringiz", "/orders mijozga faqat oʻz buyurtmalarini koʻrsatadi");

// 14) Boshqa
await step(msg("salom"), "Menyudan tanlang");
await step(cb("eski:tugma"), "eskirgan");
let captured;
const fakeFetch = async (url, opts) => { captured = { url, opts }; return { json: async () => ({ ok: true, result: {} }), status: 200 }; };
await makeApi("T", fakeFetch)("sendDocument", { chat_id: 1, filename: "a.csv", content: "x,y" });
assert.ok(captured.opts.body instanceof FormData && captured.opts.body.get("document").name === "a.csv");
console.log("✓ fayl Telegram'ga toʻgʻri shaklda yuboriladi");

console.log("\nHammasi ishladi ✅");
