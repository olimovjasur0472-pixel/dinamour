// Dinamour Telegram boti: sovgʻa doʻkoni uchun toʻliq mantiq.
// Bot serversiz ishlaydi: Telegram har bir xabarni Netlify funksiyasiga yuboradi (webhook),
// savat, buyurtmalar, eslatmalar va fikrlar Netlify Blobs xotirasida saqlanadi.

import catalog from "./catalog.mjs";

const BRAND = catalog.brand;
const CATS = Object.fromEntries(catalog.categories.map((c) => [c.id, c]));
const PRODUCTS = Object.fromEntries(catalog.products.map((p) => [p.id, p]));
const CON = catalog.constructor;
const BOXES = Object.fromEntries(CON.boxes.map((b) => [b.id, b]));
const EXTRAS = Object.fromEntries((CON.extras || []).map((e) => [e.id, e]));
const CON_ITEMS = Object.fromEntries(
  CON.items.map((id) => PRODUCTS[id] || EXTRAS[id]).filter(Boolean).map((p) => [p.id, { id: p.id, name: p.name, price: p.price }]),
);
const PAY = catalog.payment_methods;
const SLOTS = catalog.delivery.slots;
const FAQ = catalog.faq || [];
const REM_DAYS = catalog.reminder_days_before || [3];

export const BTN = {
  catalog: "🎁 Katalog",
  box: "🎀 Quti yigʻish",
  helper: "✨ Sovgʻa tanlash",
  cart: "🛒 Savat",
  orders: "📦 Buyurtmalarim",
  remind: "🔔 Eslatmalar",
  corp: "🏢 Korporativ",
  faq: "❓ Savollar",
  contact: "📞 Aloqa",
  review: "⭐ Fikr qoldirish",
};

const RECIPIENTS = { ayol: "Ayolga", erkak: "Erkakka", hamkasb: "Hamkasbga", ustoz: "Ustozga", "ota-ona": "Ota-onaga" };
const OCCASIONS = {
  birthday: "Tugʻilgan kun", newyear: "Yangi yil", march8: "8-mart",
  feb14: "14-fevral", corporate: "Korporativ", justbecause: "Shunchaki, sababsiz",
};
const BUDGETS = {
  b1: ["300 ming soʻmgacha", 0, 300_000],
  b2: ["300 – 600 ming", 300_000, 600_000],
  b3: ["600 ming – 1 mln", 600_000, 1_000_000],
  b4: ["1 mln dan yuqori", 1_000_000, 1e15],
};
const REM_OCC = { bday: "tugʻilgan kun", anniv: "yubiley / toʻy kuni", other: "muhim sana" };
const CORP_BUDGET = { c1: "200 ming soʻmgacha", c2: "200 – 400 ming", c3: "400 ming dan yuqori", c4: "Hali bilmayman" };

export const STATUS = {
  new: "🆕 Yangi", acc: "✅ Qabul qilindi", prep: "🎀 Yigʻilmoqda",
  ship: "🚚 Yoʻlda", done: "🎉 Yetkazildi", cancel: "✖️ Bekor qilindi",
};
const STATUS_TO_CLIENT = {
  acc: "✅ Buyurtmangiz #{id} qabul qilindi. Tez orada sovgʻani yigʻishni boshlaymiz.",
  prep: "🎀 Sovgʻangiz #{id} hozir yigʻilmoqda va lenta bilan bogʻlanmoqda.",
  ship: "🚚 Buyurtma #{id} yoʻlda!",
  done: "🎉 Buyurtma #{id} yetkazildi. Sovgʻa yoqdimi? Fikringiz biz uchun muhim.",
  cancel: "Buyurtma #{id} bekor qilindi. Savollar boʻlsa, qoʻngʻiroq qiling: {phone}",
};

export const COMMANDS = [
  { command: "start", description: "Bosh menyu" },
  { command: "catalog", description: "Katalog" },
  { command: "box", description: "Oʻz qutingizni yigʻish" },
  { command: "gift", description: "Sovgʻa tanlashda yordam" },
  { command: "cart", description: "Savat" },
  { command: "myorders", description: "Buyurtmalarim" },
  { command: "remind", description: "Muhim sanalar eslatmasi" },
  { command: "corporate", description: "Korporativ buyurtma" },
  { command: "faq", description: "Savol-javoblar" },
  { command: "contact", description: "Aloqa va manzil" },
  { command: "review", description: "Fikr qoldirish" },
];

export const DESCRIPTION =
  "Dinamour — premium sovgʻa ateliesi. Atir, ism yozilgan krujkalar va paypoqlardan qoʻlda yigʻilgan sovgʻa toʻplamlari. " +
  "Bot sovgʻa tanlab beradi, qutingizni oʻzingiz yigʻishga yordam beradi, sovgʻani kerakli kuni yetkazadi va yaqinlaringizning muhim sanalarini eslatib turadi. Make every moment special.";
export const SHORT_DESCRIPTION = "Premium sovgʻa toʻplamlari: atir, krujka, paypoq. Make every moment special. Toshkent.";

// ───────── yordamchilar ─────────
export const money = (n) => `${Math.round(n).toLocaleString("en-US").replace(/,/g, " ")} soʻm`;
export const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const ik = (rows) => ({ inline_keyboard: rows });
const btn = (text, data) => ({ text, callback_data: data });
const urlBtn = (text, url) => ({ text, url });
const chunk = (arr, n) => arr.reduce((a, x, i) => (i % n ? a[a.length - 1].push(x) : a.push([x]), a), []);
const pad = (n) => String(n).padStart(2, "0");

// Toshkent vaqti (UTC+5)
const MONTHS = ["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr"];
export const ymd = (date) => { const l = new Date(date.getTime() + 5 * 3600e3); return { y: l.getUTCFullYear(), m: l.getUTCMonth() + 1, d: l.getUTCDate() }; };
const dayNum = ({ y, m, d }) => Date.UTC(y, m - 1, d) / 864e5;
const fromDayNum = (n) => { const t = new Date(n * 864e5); return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() }; };
const isoDate = ({ y, m, d }) => `${y}-${pad(m)}-${pad(d)}`;
const human = ({ m, d }) => `${d}-${MONTHS[m - 1]}`;
export function parseDM(text) {
  const r = String(text).trim().match(/^(\d{1,2})[./\-\s](\d{1,2})(?:[./\-\s](\d{2,4}))?$/);
  if (!r) return null;
  const d = +r[1], m = +r[2];
  let y = r[3] ? +r[3] : null;
  if (y !== null && y < 100) y += 2000;
  if (m < 1 || m > 12 || d < 1 || d > new Date(Date.UTC(y || 2024, m, 0)).getUTCDate()) return null;
  return { d, m, y };
}

export const mainMenu = () => ({
  keyboard: [
    [{ text: BTN.catalog }, { text: BTN.box }],
    [{ text: BTN.helper }, { text: BTN.cart }],
    [{ text: BTN.orders }, { text: BTN.remind }],
    [{ text: BTN.corp }, { text: BTN.faq }],
    [{ text: BTN.contact }, { text: BTN.review }],
  ],
  resize_keyboard: true,
});

// savat: mahsulotlar {id: soni} + oʻzi yigʻgan qutilar [{size, items:[id], price}]
const boxPrice = (b) => (BOXES[b.size]?.price || 0) + b.items.reduce((s, id) => s + (CON_ITEMS[id]?.price || 0), 0);
const boxLabel = (b) => `🎀 Oʻz qutingiz (${BOXES[b.size]?.name}): ${b.items.map((id) => CON_ITEMS[id]?.name).join(", ")}`;
const isEmpty = (s) => !Object.keys(s.cart).length && !s.custom.length;
const cartTotal = (s) =>
  Object.entries(s.cart).reduce((t, [id, q]) => t + (PRODUCTS[id]?.price || 0) * q, 0) + s.custom.reduce((t, b) => t + boxPrice(b), 0);
const cartItems = (s) => [
  ...Object.entries(s.cart).filter(([id]) => PRODUCTS[id]).map(([id, q]) => ({ name: PRODUCTS[id].name, qty: q, price: PRODUCTS[id].price })),
  ...s.custom.map((b) => ({ name: boxLabel(b).replace("🎀 ", ""), qty: 1, price: boxPrice(b) })),
];
const itemLines = (items) => items.map((i) => `• ${esc(i.name)} × ${i.qty} = ${money(i.price * i.qty)}`);
const cartText = (s) =>
  isEmpty(s)
    ? "Savatingiz hozircha boʻsh. 🎁 Katalogdan tanlang yoki 🎀 qutingizni oʻzingiz yigʻing."
    : `<b>Savatingiz:</b>\n${itemLines(cartItems(s)).join("\n")}\n\n<b>Jami: ${money(cartTotal(s))}</b>`;

const categoriesKb = () => ik([...catalog.categories.map((c) => [btn(c.title, `cat:${c.id}`)]), [btn(BTN.box, "box")]]);
const categoryKb = (cat) =>
  ik([...catalog.products.filter((p) => p.category === cat).map((p) => [btn(`${p.name} — ${money(p.price)}`, `prod:${p.id}`)]),
    [btn("← Kategoriyalar", "cats")]]);
const productKb = (id) => ik([[btn("➕ Savatga qoʻshish", `add:${id}`)],
  [btn("← Orqaga", `cat:${PRODUCTS[id].category}`), btn("🛒 Savat", "cart")]]);
const cartKb = (s) => ik([
  ...Object.keys(s.cart).map((id) => [btn("−", `dec:${id}`), btn(PRODUCTS[id].name.slice(0, 28), `prod:${id}`), btn("+", `inc:${id}`)]),
  ...s.custom.map((b, i) => [btn(`✖️ ${i + 1}-qutini olib tashlash`, `rmbox:${i}`)]),
  [btn("✅ Buyurtma berish", "order")],
  [btn("🗑 Tozalash", "clear"), btn("🎁 Katalog", "cats")],
]);
const optionsKb = (prefix, opts, cols = 2) =>
  ik(chunk(Object.entries(opts).map(([k, v]) => btn(Array.isArray(v) ? v[0] : v, `${prefix}:${k}`)), cols));

export function suggest(recipient, occasion, budgetKey, limit = 3) {
  const [, low, high] = BUDGETS[budgetKey];
  const score = (p) => {
    let s = 0;
    if ((p.for || []).includes(recipient)) s += 3;
    if (p.category === "box") s += 2;
    if (occasion === "corporate" && p.corporate) s += 4;
    if (occasion !== "corporate" && p.corporate) s -= 5;
    return s;
  };
  return catalog.products
    .filter((p) => p.price >= low && p.price < high && score(p) > 0)
    .sort((a, b) => score(b) - score(a) || b.price - a.price)
    .slice(0, limit);
}

function contactText() {
  return [
    `<b>${esc(BRAND.name)}</b> — <i>${esc(BRAND.slogan)}</i>`, "",
    `📞 Telefon: ${esc(BRAND.phone)}`,
    `📸 Instagram: @${esc(BRAND.instagram)}`,
    `📍 Manzil: ${esc(BRAND.address)}`,
    `🕙 Ish vaqti: ${esc(BRAND.hours)}`,
    `🚚 ${esc(BRAND.delivery_note)}`,
    `💳 Toʻlov: ${esc(PAY.join(", "))}`,
  ].join("\n");
}
function contactKb() {
  const rows = [];
  if (BRAND.manager_username) rows.push([urlBtn("✍️ Menejerga yozish", `https://t.me/${BRAND.manager_username}`)]);
  rows.push([urlBtn("📸 Instagram", `https://instagram.com/${BRAND.instagram}`)]);
  if (BRAND.map_url) rows.push([urlBtn("🗺 Xaritada ochish", BRAND.map_url)]);
  rows.push([btn(BTN.faq, "faq")]);
  return ik(rows);
}

export function orderText(o) {
  const lines = [
    `<b>Buyurtma #${o.id}</b> — ${STATUS[o.status] || o.status}`, "",
    ...itemLines(o.items), "", `<b>Jami: ${money(o.total)}</b>`, "",
  ];
  if (o.gift) lines.push(`🎁 Oluvchi: ${esc(o.recipient.name)}, ${esc(o.recipient.phone || "telefon berilmagan")}${o.surprise ? "\n🤫 Syurpriz: oluvchiga oldindan qoʻngʻiroq qilinmasin" : ""}`);
  lines.push(`👤 Buyurtmachi: ${esc(o.buyer.name)}, ${esc(o.buyer.phone)}${o.buyer.tg ? `, ${esc(o.buyer.tg)}` : ""}`);
  lines.push(o.delivery === "courier" ? `🚚 Yetkazish: ${esc(o.address)}` : `🏠 Oʻzi olib ketadi: ${esc(o.address)}`);
  lines.push(`📅 ${esc(o.dateHuman)}, ${esc(o.slot)}`);
  lines.push(`💌 ${esc(o.note)}`);
  lines.push(`💳 ${esc(o.payment)}`);
  return lines.join("\n");
}
const statusKb = (o) => ik(chunk(["acc", "prep", "ship", "done", "cancel"].filter((k) => k !== o.status).map((k) => btn(STATUS[k], `st:${o.id}:${k}`)), 2));

function toCsv(rows) {
  if (!rows.length) return "";
  const cols = [...new Set(rows.flatMap((r) => Object.keys(r)))];
  const cell = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  return "﻿" + [cols.map(cell).join(","), ...rows.map((r) => cols.map((c) => cell(r[c])).join(","))].join("\r\n");
}
const orderRow = (o) => ({
  buyurtma: o.id, sana: o.createdAt?.slice(0, 16).replace("T", " "), holat: STATUS[o.status]?.replace(/^\S+\s/, ""),
  mahsulotlar: o.items.map((i) => `${i.name} x${i.qty}`).join("; "), jami_som: o.total,
  buyurtmachi: o.buyer.name, telefon: o.buyer.phone, telegram: o.buyer.tg,
  oluvchi: o.gift ? o.recipient.name : "oʻzi", oluvchi_tel: o.gift ? o.recipient.phone : "", syurpriz: o.surprise ? "ha" : "",
  qabul_qilish: o.delivery === "courier" ? "yetkazish" : "olib ketish", manzil: o.address, kun: o.date, vaqt: o.slot,
  yozuv: o.note, tolov: o.payment,
});

async function readAll(store, prefix) {
  const out = [];
  for (const k of await store.list(prefix)) { const v = await store.get(k); if (v) out.push(v); }
  return out;
}

// ───────── asosiy ishlovchi ─────────
// api(method, params) — Telegram Bot API chaqiruvi; store — {get, set, list, del}
export async function handleUpdate(update, { api, store, now = () => new Date() }) {
  const msg = update.message;
  const cq = update.callback_query;
  const from = msg?.from || cq?.from;
  if (!from) return;
  const chatId = msg ? msg.chat.id : cq.message?.chat?.id ?? from.id;
  const chatType = msg ? msg.chat.type : cq.message?.chat?.type;
  const isPrivate = !chatType || chatType === "private";

  const sKey = `s/${from.id}`;
  const sess = (await store.get(sKey)) || { st: null, d: {}, cart: {}, custom: [] };
  sess.cart ||= {}; sess.d ||= {}; sess.custom ||= [];
  if (!sess.seen && isPrivate) {
    await store.set(`users/${from.id}`, { id: from.id, ism: from.first_name || "", telegram: from.username ? `@${from.username}` : "", birinchi: now().toISOString() });
    sess.seen = true;
  }

  const send = (text, extra = {}) => api("sendMessage", { chat_id: chatId, text, parse_mode: "HTML", disable_web_page_preview: true, ...extra });
  const show = async (text, markup) => {
    if (cq?.message?.text) {
      try {
        return await api("editMessageText", { chat_id: chatId, message_id: cq.message.message_id, text, parse_mode: "HTML", reply_markup: markup, disable_web_page_preview: true });
      } catch { /* matn oʻzgarmagan boʻlsa — yangi xabar */ }
    }
    return send(text, { reply_markup: markup });
  };
  const ack = (text, alert = false) => cq && api("answerCallbackQuery", { callback_query_id: cq.id, ...(text ? { text, show_alert: alert } : {}) });
  const reset = () => { sess.st = null; sess.d = {}; };
  const admin = await store.get("cfg/admin");
  const isAdminChat = admin?.chatId === chatId;
  const notifyAdmin = async (text, extra = {}) => {
    if (!admin?.chatId) return null;
    try { return await api("sendMessage", { chat_id: admin.chatId, text, parse_mode: "HTML", ...extra }); } catch (e) { console.error("admin notify", e); return null; }
  };
  const tgOf = (u) => (u.username ? `@${u.username}` : `id ${u.id}`);
  const contactKbd = { keyboard: [[{ text: "📱 Raqamni yuborish", request_contact: true }]], resize_keyboard: true, one_time_keyboard: true };

  // ── ekranlar ──
  const greet = () => send(
    `Assalomu alaykum, ${esc(from.first_name)}!\n\n<b>${esc(BRAND.name)}</b> ga xush kelibsiz — <i>${esc(BRAND.slogan)}</i>\n\n` +
    "Bu yerda siz:\n🎁 tayyor sovgʻa toʻplamlarini tanlaysiz;\n🎀 qutini oʻzingiz yigʻasiz;\n✨ kimga va qancha byudjetga ekanini aytsangiz, sovgʻa tanlab beramiz;\n" +
    "🚚 sovgʻani kerakli kuni, kerakli odamga yetkazamiz;\n🔔 yaqinlaringizning muhim sanalarini eslatib turamiz.",
    { reply_markup: mainMenu() });
  const openCatalog = () => { reset(); return send("Qaysi boʻlimni koʻramiz?", { reply_markup: categoriesKb() }); };
  const openCart = () => { reset(); return send(cartText(sess), { reply_markup: isEmpty(sess) ? categoriesKb() : cartKb(sess) }); };
  const openContact = () => { reset(); return send(contactText(), { reply_markup: contactKb() }); };
  const startHelper = () => { reset(); sess.st = "g_rcp"; return send("Sovgʻani birga tanlaymiz. ✨\n\n1/3. <b>Kimga</b> sovgʻa qilasiz?", { reply_markup: optionsKb("rcp", RECIPIENTS) }); };
  const startReview = () => {
    reset(); sess.st = "r_stars";
    return send("Sovgʻamiz sizga yoqdimi? Baholang:", { reply_markup: ik([5, 4, 3, 2, 1].map((n) => [btn("⭐".repeat(n), `stars:${n}`)])) });
  };
  const boxSizesView = () => ({
    text: "🎀 <b>Qutini oʻzingiz yigʻing</b>\n\n1/2. Quti hajmini tanlang:",
    kb: ik([...CON.boxes.map((b) => [btn(`${b.name} (${b.max} tagacha) — ${money(b.price)}`, `bxs:${b.id}`)]), [btn("🎁 Tayyor toʻplamlar", "cat:box")]]),
  });
  const boxItemsView = () => {
    const b = sess.d.box, size = BOXES[b.size];
    return {
      text: `🎀 <b>${esc(size.name)}</b> — ${size.max} tagacha narsa sigʻadi\n\n2/2. Ichiga nimalar solamiz? Bosib tanlang yoki olib tashlang.\n\n` +
        `Tanlandi: ${b.items.length}/${size.max}\nHozircha: <b>${money(boxPrice(b))}</b> (quti ${money(size.price)} bilan)`,
      kb: ik([
        ...Object.values(CON_ITEMS).map((it) => [btn(`${b.items.includes(it.id) ? "☑️" : "▫️"} ${it.name} — ${money(it.price)}`, `bx:${it.id}`)]),
        [btn(`✅ Tayyor — ${money(boxPrice(b))}`, "bxdone")],
        [btn("← Quti hajmi", "box")],
      ]),
    };
  };
  const startBox = () => { reset(); const v = boxSizesView(); return send(v.text, { reply_markup: v.kb }); };
  const myOrders = async () => {
    reset();
    const ids = (await store.get(`uo/${from.id}`)) || [];
    if (!ids.length) return send("Sizda hali buyurtma yoʻq. 🎁 Katalogdan tanlang yoki ✨ sovgʻa tanlashni bosing.", { reply_markup: mainMenu() });
    const orders = (await Promise.all(ids.slice(0, 5).map((id) => store.get(`orders/${id}`)))).filter(Boolean);
    const text = orders.map((o) => `<b>#${o.id}</b> — ${STATUS[o.status]}\n${esc(o.dateHuman)}, ${esc(o.slot)} · ${money(o.total)}\n${o.items.map((i) => esc(i.name)).join(", ")}`).join("\n\n");
    return send(`📦 <b>Oxirgi buyurtmalaringiz</b>\n\n${text}\n\nSavol boʻlsa: ${esc(BRAND.phone)}`);
  };
  const remindersView = async () => {
    const r = (await store.get(`rem/${from.id}`)) || { items: [] };
    const list = r.items.length
      ? r.items.map((it) => `• <b>${esc(it.who)}</b> — ${esc(REM_OCC[it.occ] || it.occ)}, ${human(it)}`).join("\n")
      : "Hozircha sana yoʻq.";
    return {
      text: `🔔 <b>Muhim sanalar</b>\n\nYaqinlaringizning tugʻilgan kuni va bayramlarini saqlang — ${REM_DAYS.join(" va ")} kun oldin eslatamiz va sovgʻa tanlashga yordam beramiz.\n\n${list}`,
      kb: ik([...r.items.map((it) => [btn(`🗑 ${it.who}, ${human(it)}`.slice(0, 60), `rmdel:${it.id}`)]), [btn("➕ Sana qoʻshish", "rmadd")]]),
    };
  };
  const openReminders = async () => { reset(); const v = await remindersView(); return send(v.text, { reply_markup: v.kb }); };
  const startCorp = () => {
    reset(); sess.st = "c_company";
    return send("🏢 <b>Korporativ buyurtma</b>\n\nXodimlar, hamkorlar yoki mijozlar uchun sovgʻalarni logotipingizli otkritka bilan tayyorlaymiz (10 donadan).\n\n1/5. Kompaniya nomi?\n(Bekor qilish: /cancel)");
  };
  const faqView = () => ({
    text: "❓ <b>Koʻp beriladigan savollar</b>\n\nSavolni tanlang:",
    kb: ik([...FAQ.map((f, i) => [btn(f.q.slice(0, 60), `faq:${i}`)]), [btn(BTN.contact, "contact")]]),
  });
  const openFaq = () => { reset(); const v = faqView(); return send(v.text, { reply_markup: v.kb }); };

  // buyurtma bosqichlari
  const askBuyerName = () => { sess.st = "o_name"; return send("Ismingiz? (buyurtma beruvchi)"); };
  const askDelivery = () => { sess.st = "o_deliv"; return send("Qabul qilish usuli?", { reply_markup: ik([[btn("🚚 Yetkazib berish", "deliv:courier")], [btn("🏠 Oʻzim olib ketaman", "deliv:pickup")]]) }); };
  const askDate = () => {
    sess.st = "o_date";
    return send(sess.d.delivery === "courier" ? "📅 Qaysi kuni yetkazaylik?" : "📅 Qaysi kuni olib ketasiz?",
      { reply_markup: ik([[btn("Bugun", "odate:0"), btn("Ertaga", "odate:1")], [btn("Boshqa sana", "odate:other")]]) });
  };
  const askSlot = () => { sess.st = "o_slot"; return send("🕙 Qaysi vaqt oraligʻida?", { reply_markup: ik(SLOTS.map((s, i) => [btn(s, `slot:${i}`)])) }); };
  const askNote = () => {
    sess.st = "o_note";
    return send("💌 Otkritkaga yozuv yoki krujkaga ism kerakmi? Yozing.\nMasalan: «Aziz onajonim, tugʻilgan kuningiz muborak!» yoki «Krujkaga: Malika».",
      { reply_markup: ik([[btn("Kerak emas", "note:skip")]]) });
  };
  const askPay = () => { sess.st = "o_pay"; return send("💳 Qanday toʻlaysiz?", { reply_markup: ik(PAY.map((p, i) => [btn(p, `pay:${i}`)])) }); };
  const draftOrder = () => {
    const d = sess.d;
    return {
      id: "—", status: "new", items: cartItems(sess), total: cartTotal(sess), gift: !!d.gift,
      recipient: d.gift ? { name: d.rname, phone: d.rphone } : null, surprise: !!d.surprise,
      buyer: { name: d.name, phone: d.phone, tg: tgOf(from) }, delivery: d.delivery, address: d.address,
      date: d.date, dateHuman: d.dateHuman, slot: d.slot, note: d.note, payment: d.payment,
    };
  };
  const askConfirm = () => {
    sess.st = "o_conf";
    return send(orderText(draftOrder()).replace("<b>Buyurtma #—</b> — 🆕 Yangi", "<b>Buyurtmangizni tekshiring:</b>"),
      { reply_markup: ik([[btn("✅ Tasdiqlash", "confirm:yes")], [btn("✖️ Bekor qilish", "confirm:no")]]) });
  };
  const setDate = (dn) => {
    const t = fromDayNum(dn);
    sess.d.date = isoDate(t);
    sess.d.dateHuman = `${human(t)}${t.y !== ymd(now()).y ? ` ${t.y}` : ""}`;
  };

  try {
    if (msg) await onMessage();
    else if (cq) await onCallback();
  } finally {
    await store.set(sKey, sess);
  }

  async function onMessage() {
    const text = (msg.text || "").trim();
    const [cmdRaw, ...rest] = text.split(/\s+/);
    const cmd = cmdRaw?.startsWith("/") ? cmdRaw.slice(1).split("@")[0].toLowerCase() : null;
    const arg = rest.join(" ").trim();

    // ── admin ──
    if (cmd === "admin") {
      const code = await store.get("cfg/admincode");
      if (admin?.chatId) return send(isAdminChat ? "Bu chat allaqachon buyurtmalarni qabul qiladi ✅" : "Admin chat allaqachon ulangan.");
      if (code?.code && arg === code.code) {
        await store.set("cfg/admin", { chatId, title: msg.chat.title || from.first_name, at: now().toISOString() });
        await store.del("cfg/admincode");
        return send("✅ Tayyor! Endi yangi buyurtmalar, korporativ arizalar va fikrlar shu chatga keladi.\n\n" +
          "Har bir buyurtma ostida holat tugmalari boʻladi — bosganingizda mijozga avtomatik xabar boradi.\n\n" +
          "Buyruqlar:\n/orders — buyurtmalar fayli (Excel)\n/leads — korporativ arizalar\n/reviews — fikrlar\n/stats — hisobot");
      }
      return send("Kod notoʻgʻri. Kodni sozlash sahifasidan oling: <code>/admin 123456</code>");
    }
    if (isAdminChat && ["orders", "reviews", "leads", "stats", "unadmin"].includes(cmd)) {
      if (cmd === "unadmin") {
        await store.del("cfg/admin");
        return send("Admin chat uzildi. Qaytadan ulash uchun sozlash sahifasini oching va yangi kod bilan /admin yozing.");
      }
      if (cmd === "stats") {
        const orders = await readAll(store, "orders/");
        const live = orders.filter((o) => o.status !== "cancel");
        const sum = live.reduce((s, o) => s + o.total, 0);
        const today = isoDate(ymd(now()));
        const t = live.filter((o) => o.createdAt && isoDate(ymd(new Date(o.createdAt))) === today);
        const by = Object.keys(STATUS).map((k) => `${STATUS[k]}: ${orders.filter((o) => o.status === k).length}`).join("\n");
        const users = (await store.list("users/")).length;
        const rems = (await readAll(store, "rem/")).reduce((s, r) => s + r.items.length, 0);
        return send(`📊 <b>Hisobot</b>\n\nBuyurtmalar: <b>${live.length}</b> ta, ${money(sum)}\nBugun: <b>${t.length}</b> ta, ${money(t.reduce((s, o) => s + o.total, 0))}\nOʻrtacha chek: ${money(live.length ? sum / live.length : 0)}\n\n${by}\n\n👥 Bot foydalanuvchilari: ${users}\n🔔 Saqlangan sanalar: ${rems}`);
      }
      const map = { orders: ["orders/", orderRow], reviews: ["reviews/", (r) => r], leads: ["leads/", (r) => r] };
      const [prefix, fn] = map[cmd];
      const rows = (await readAll(store, prefix)).map(fn).sort((a, b) => String(a.sana).localeCompare(String(b.sana)));
      if (!rows.length) return send({ orders: "Hozircha buyurtma yoʻq.", reviews: "Hozircha fikr yoʻq.", leads: "Hozircha ariza yoʻq." }[cmd]);
      return api("sendDocument", { chat_id: chatId, filename: `dinamour-${cmd}-${isoDate(ymd(now()))}.csv`, content: toCsv(rows), caption: `${rows.length} ta yozuv` });
    }

    // ── menyu ──
    if (cmd === "start") {
      reset();
      const routes = { gift: startHelper, catalog: openCatalog, contact: openContact, review: startReview, box: startBox, remind: openReminders, corporate: startCorp, faq: openFaq };
      const r = routes[arg.toLowerCase()];
      if (r) { await send(`<b>${esc(BRAND.name)}</b> — <i>${esc(BRAND.slogan)}</i>`, { reply_markup: mainMenu() }); return r(); }
      return greet();
    }
    if (cmd === "help") return send("Pastdagi menyudan tanlang yoki /start bosing.", { reply_markup: mainMenu() });
    if (cmd === "cancel") { reset(); return send("Bekor qilindi.", { reply_markup: mainMenu() }); }
    if (cmd === "myid") return send(`Bu chat ID: <code>${chatId}</code>`);
    const menu = [
      [["catalog"], BTN.catalog, openCatalog], [["box"], BTN.box, startBox], [["gift"], BTN.helper, startHelper],
      [["cart"], BTN.cart, openCart], [["myorders", "orders"], BTN.orders, myOrders], [["remind"], BTN.remind, openReminders],
      [["corporate"], BTN.corp, startCorp], [["faq"], BTN.faq, openFaq], [["contact"], BTN.contact, openContact], [["review"], BTN.review, startReview],
    ];
    for (const [cmds, label, fn] of menu) if ((cmd && cmds.includes(cmd)) || text === label) return fn();

    // ── bosqichlar ──
    const phoneOk = (p) => p.replace(/\D/g, "").length >= 9;
    switch (sess.st) {
      // buyurtma
      case "o_rname":
        if (!text) return send("Oluvchining ismini yozing.");
        sess.d.rname = text.slice(0, 80); sess.st = "o_rphone";
        return send("Oluvchining telefon raqami? Kuryer kerak boʻlsa bogʻlanadi.", { reply_markup: ik([[btn("Bilmayman / keyin aytaman", "rph:skip")]]) });
      case "o_rphone":
        if (!phoneOk(text)) return send("Raqam notoʻgʻri koʻrinadi. Masalan: +998 90 123 45 67 yoki «Bilmayman» tugmasini bosing.");
        sess.d.rphone = text.slice(0, 30); sess.st = "o_surp";
        return send("🤫 Syurpriz qilamizmi?", { reply_markup: ik([[btn("🤫 Ha, oldindan qoʻngʻiroq qilinmasin", "surp:yes")], [btn("Oddiy yetkazish", "surp:no")]]) });
      case "o_name":
        if (!text) return send("Ismingizni yozing.");
        sess.d.name = text.slice(0, 80); sess.st = "o_phone";
        return send("Telefon raqamingiz? Tugmani bosing yoki yozing: +998 90 123 45 67", { reply_markup: contactKbd });
      case "o_phone": {
        const phone = msg.contact?.phone_number || text;
        if (!phoneOk(phone)) return send("Raqam notoʻgʻri koʻrinadi. Qaytadan yozing, masalan: +998 90 123 45 67");
        sess.d.phone = phone;
        await send("Rahmat!", { reply_markup: mainMenu() });
        return askDelivery();
      }
      case "o_addr":
        if (!text) return send("Manzilni yozing.");
        sess.d.address = text.slice(0, 300);
        return askDate();
      case "o_date_txt": {
        const p = parseDM(text);
        if (!p) return send("Sanani kun.oy shaklida yozing, masalan: 25.12");
        const today = ymd(now());
        let dn = dayNum({ y: p.y || today.y, m: p.m, d: p.d });
        if (!p.y && dn < dayNum(today)) dn = dayNum({ y: today.y + 1, m: p.m, d: p.d });
        if (dn < dayNum(today)) return send("Bu sana oʻtib ketgan. Boshqa sanani yozing.");
        if (dn - dayNum(today) > catalog.delivery.max_days_ahead) return send(`Buyurtmani ${catalog.delivery.max_days_ahead} kungacha oldin qabul qilamiz. Yaqinroq sanani yozing yoki 🔔 eslatma qoʻying.`);
        setDate(dn);
        return askSlot();
      }
      case "o_note":
        if (!text) return send("Yozuvni matn bilan yuboring yoki «Kerak emas» tugmasini bosing.");
        sess.d.note = text.slice(0, 500);
        return askPay();
      // eslatmalar
      case "rm_who":
        if (!text) return send("Ismini yozing, masalan: Onam");
        sess.d.who = text.slice(0, 40); sess.st = "rm_occ";
        return send("Qanday sana?", { reply_markup: optionsKb("rmocc", { bday: "🎂 Tugʻilgan kun", anniv: "💍 Yubiley / toʻy kuni", other: "📌 Boshqa sana" }, 1) });
      case "rm_date": {
        const p = parseDM(text);
        if (!p) return send("Sanani kun.oy shaklida yozing, masalan: 12.03");
        const r = (await store.get(`rem/${from.id}`)) || { chatId, items: [] };
        if (r.items.length >= 20) return send("20 tadan koʻp sana saqlab boʻlmaydi. Keraksizini oʻchiring.");
        r.chatId = chatId;
        r.items.push({ id: Math.random().toString(36).slice(2, 8), who: sess.d.who, occ: sess.d.occ, d: p.d, m: p.m, sent: [] });
        r.items.sort((a, b) => a.m - b.m || a.d - b.d);
        await store.set(`rem/${from.id}`, r);
        const who = sess.d.who;
        reset();
        await send(`✅ Saqlandi: <b>${esc(who)}</b> — ${human(p)}. ${REM_DAYS.join(" va ")} kun oldin eslatamiz.`);
        const v = await remindersView();
        return send(v.text, { reply_markup: v.kb });
      }
      // korporativ
      case "c_company":
        if (!text) return send("Kompaniya nomini yozing.");
        sess.d.company = text.slice(0, 100); sess.st = "c_qty";
        return send("2/5. Nechta sovgʻa kerak? (raqam bilan)");
      case "c_qty": {
        const n = parseInt(text.replace(/\D/g, ""), 10);
        if (!n || n < 1) return send("Sonini raqam bilan yozing, masalan: 25");
        sess.d.qty = n; sess.st = "c_budget";
        return send("3/5. Bitta sovgʻa uchun byudjet?", { reply_markup: optionsKb("cbg", CORP_BUDGET, 2) });
      }
      case "c_date":
        if (!text) return send("Qachonga kerakligini yozing, masalan: 25.12 yoki «dekabr oxiri».");
        sess.d.when = text.slice(0, 60); sess.st = "c_phone";
        return send("5/5. Bogʻlanish uchun telefon raqamingiz?", { reply_markup: contactKbd });
      case "c_phone": {
        const phone = msg.contact?.phone_number || text;
        if (!phoneOk(phone)) return send("Raqam notoʻgʻri koʻrinadi. Masalan: +998 90 123 45 67");
        const d = sess.d, t = now();
        const lead = { sana: t.toISOString().slice(0, 16).replace("T", " "), kompaniya: d.company, soni: d.qty, byudjet: CORP_BUDGET[d.budget], qachonga: d.when, telefon: phone, ism: from.first_name || "", telegram: tgOf(from) };
        await store.set(`leads/${t.toISOString()}-${from.id}`, lead);
        await notifyAdmin(`🏢 <b>Korporativ ariza</b>\n\n${esc(d.company)}\nSoni: <b>${d.qty}</b> ta\nByudjet: ${esc(lead.byudjet)} (1 dona)\nQachonga: ${esc(d.when)}\n📞 ${esc(phone)} · ${esc(from.first_name)} ${esc(tgOf(from))}`);
        reset();
        return send("Rahmat! Arizangiz qabul qilindi. 🏢 Menejerimiz ish vaqtida qoʻngʻiroq qilib, namunalar va narxlarni yuboradi.", { reply_markup: mainMenu() });
      }
      // fikr
      case "r_text":
        if (text.length < 5) return send("Biroz batafsilroq yozing, iltimos.");
        sess.d.text = text.slice(0, 600); sess.st = "r_city";
        return send("Qaysi shahardansiz?", { reply_markup: ik([[btn("Oʻtkazib yuborish", "city:skip")]]) });
      case "r_city":
        sess.d.city = text.slice(0, 60);
        return askConsent();
    }
    return send("Menyudan tanlang 👇", { reply_markup: mainMenu() });
  }

  function askConsent() {
    sess.st = "r_cons";
    return send("Fikringizni ismingiz bilan saytimizda chop etishimizga rozimisiz?",
      { reply_markup: ik([[btn("✅ Ha, roziman", "consent:yes")], [btn("Yoʻq, faqat sizlar uchun", "consent:no")]]) });
  }

  async function onCallback() {
    const data = cq.data || "";
    const parts = data.split(":");
    const act = parts[0], val = parts.slice(1).join(":");

    // ── admin: buyurtma holati ──
    if (act === "st") {
      if (!isAdminChat) return ack("Faqat admin chatda", true);
      const [id, status] = [parts[1], parts[2]];
      const o = await store.get(`orders/${id}`);
      if (!o || !STATUS[status]) return ack("Buyurtma topilmadi", true);
      if (o.status === status) return ack();
      o.status = status;
      (o.history ||= []).push({ status, at: now().toISOString(), by: from.first_name || "" });
      await store.set(`orders/${id}`, o);
      try { await api("editMessageText", { chat_id: chatId, message_id: cq.message.message_id, text: orderText(o), parse_mode: "HTML", reply_markup: statusKb(o) }); } catch { /* xabar oʻzgarmagan */ }
      const clientText = STATUS_TO_CLIENT[status]?.replace("{id}", o.id).replace("{phone}", BRAND.phone);
      if (clientText && o.chatId) {
        try {
          await api("sendMessage", { chat_id: o.chatId, text: clientText, parse_mode: "HTML", ...(status === "done" ? { reply_markup: ik([[btn(BTN.review, "rv")]]) } : {}) });
        } catch (e) { console.error("client notify", e); return ack("Holat saqlandi, lekin mijozga xabar yetmadi (botni bloklagan boʻlishi mumkin)", true); }
      }
      return ack(`${STATUS[status]} — mijozga xabar yuborildi`);
    }

    // ── katalog va savat ──
    if (data === "cats") { await show("Qaysi boʻlimni koʻramiz?", categoriesKb()); return ack(); }
    if (act === "cat") {
      if (!CATS[val]) return ack("Boʻlim topilmadi", true);
      await show(`<b>${esc(CATS[val].title)}</b>\nMahsulotni tanlang:`, categoryKb(val)); return ack();
    }
    if (act === "prod") {
      const p = PRODUCTS[val];
      if (!p) return ack("Mahsulot topilmadi", true);
      const caption = `<b>${esc(p.name)}</b>\n\n${esc(p.description)}\n\n💰 <b>${money(p.price)}</b>`;
      if (p.photo) await api("sendPhoto", { chat_id: chatId, photo: p.photo, caption, parse_mode: "HTML", reply_markup: productKb(val) });
      else await show(caption, productKb(val));
      return ack();
    }
    if (act === "add") {
      if (!PRODUCTS[val]) return ack("Mahsulot topilmadi", true);
      sess.cart[val] = (sess.cart[val] || 0) + 1;
      return ack(`Savatga qoʻshildi. Jami: ${money(cartTotal(sess))}`);
    }
    if (data === "cart") { await send(cartText(sess), { reply_markup: isEmpty(sess) ? categoriesKb() : cartKb(sess) }); return ack(); }
    if (act === "inc" || act === "dec") {
      if (sess.cart[val]) { sess.cart[val] += act === "inc" ? 1 : -1; if (sess.cart[val] <= 0) delete sess.cart[val]; }
      await show(cartText(sess), isEmpty(sess) ? categoriesKb() : cartKb(sess)); return ack();
    }
    if (act === "rmbox") { sess.custom.splice(Number(val), 1); await show(cartText(sess), isEmpty(sess) ? categoriesKb() : cartKb(sess)); return ack("Quti olib tashlandi"); }
    if (data === "clear") { sess.cart = {}; sess.custom = []; await show(cartText(sess), categoriesKb()); return ack("Savat tozalandi"); }

    // ── quti yigʻish ──
    if (data === "box") { reset(); const v = boxSizesView(); await show(v.text, v.kb); return ack(); }
    if (act === "bxs" && BOXES[val]) {
      sess.st = "box"; sess.d.box = { size: val, items: [] };
      const v = boxItemsView(); await show(v.text, v.kb); return ack();
    }
    if (act === "bx" && sess.st === "box" && CON_ITEMS[val]) {
      const b = sess.d.box, max = BOXES[b.size].max;
      if (b.items.includes(val)) b.items = b.items.filter((x) => x !== val);
      else if (b.items.length >= max) return ack(`${BOXES[b.size].name}ga ${max} tagacha narsa sigʻadi. Kattaroq quti tanlang yoki birini olib tashlang.`, true);
      else b.items.push(val);
      const v = boxItemsView(); await show(v.text, v.kb); return ack();
    }
    if (data === "bxdone" && sess.st === "box") {
      const b = sess.d.box;
      if (!b.items.length) return ack("Qutiga kamida bitta narsa tanlang", true);
      sess.custom.push({ size: b.size, items: [...b.items] });
      reset();
      await show(`✅ Qutingiz savatga qoʻshildi!\n\n${esc(boxLabel(sess.custom.at(-1)))}\n<b>${money(boxPrice(sess.custom.at(-1)))}</b>`,
        ik([[btn("🛒 Savatga oʻtish", "cart")], [btn("🎀 Yana quti yigʻish", "box")]]));
      return ack();
    }

    // ── buyurtma ──
    if (data === "order") {
      if (isEmpty(sess)) return ack("Savat boʻsh", true);
      reset(); sess.st = "o_for";
      await send("Buyurtmani rasmiylashtiramiz.\n\nSovgʻa kim uchun?\n(Bekor qilish: /cancel)",
        { reply_markup: ik([[btn("🎁 Boshqa odamga sovgʻa", "ofor:gift")], [btn("🙋 Oʻzimga", "ofor:self")]]) });
      return ack();
    }
    if (act === "ofor" && sess.st === "o_for") {
      sess.d.gift = val === "gift";
      if (sess.d.gift) { sess.st = "o_rname"; await send("Sovgʻani oluvchining ismi?"); } else await askBuyerName();
      return ack();
    }
    if (data === "rph:skip" && sess.st === "o_rphone") {
      sess.d.rphone = ""; sess.st = "o_surp";
      await send("🤫 Syurpriz qilamizmi?", { reply_markup: ik([[btn("🤫 Ha, oldindan qoʻngʻiroq qilinmasin", "surp:yes")], [btn("Oddiy yetkazish", "surp:no")]]) });
      return ack();
    }
    if (act === "surp" && sess.st === "o_surp") { sess.d.surprise = val === "yes"; await askBuyerName(); return ack(); }
    if (act === "deliv" && sess.st === "o_deliv") {
      sess.d.delivery = val === "courier" ? "courier" : "pickup";
      if (val === "courier") { sess.st = "o_addr"; await send(sess.d.gift ? "Sovgʻani qayerga yetkazamiz? (shahar, koʻcha, uy, moʻljal)" : "Yetkazish manzili (shahar, koʻcha, uy, moʻljal)?"); }
      else { sess.d.address = BRAND.address; await askDate(); }
      return ack();
    }
    if (act === "odate" && sess.st === "o_date") {
      if (val === "other") { sess.st = "o_date_txt"; await send("Sanani yozing (kun.oy), masalan: 25.12"); return ack(); }
      setDate(dayNum(ymd(now())) + Number(val));
      await askSlot(); return ack();
    }
    if (act === "slot" && sess.st === "o_slot" && SLOTS[Number(val)]) { sess.d.slot = SLOTS[Number(val)]; await askNote(); return ack(); }
    if (data === "note:skip" && sess.st === "o_note") { sess.d.note = "—"; await askPay(); return ack(); }
    if (act === "pay" && sess.st === "o_pay" && PAY[Number(val)]) { sess.d.payment = PAY[Number(val)]; await askConfirm(); return ack(); }
    if (act === "confirm" && sess.st === "o_conf") {
      if (val === "no") { reset(); await send("Buyurtma bekor qilindi. Savatingiz saqlanib qoldi.", { reply_markup: mainMenu() }); return ack(); }
      const t = now(), l = ymd(t);
      let id = "";
      for (let i = 0; i < 6 && !id; i++) {
        const cand = `${String(l.y).slice(2)}${pad(l.m)}${pad(l.d)}-${Math.floor(1000 + Math.random() * 9000)}`;
        if (!(await store.get(`orders/${cand}`))) id = cand;
      }
      const o = { ...draftOrder(), id: id || String(t.getTime()), userId: from.id, chatId, createdAt: t.toISOString(), history: [{ status: "new", at: t.toISOString() }] };
      await store.set(`orders/${o.id}`, o);
      const mine = (await store.get(`uo/${from.id}`)) || [];
      await store.set(`uo/${from.id}`, [o.id, ...mine].slice(0, 20));
      await notifyAdmin(orderText(o), { reply_markup: statusKb(o) });
      sess.cart = {}; sess.custom = []; reset();
      await send(`Rahmat! Buyurtmangiz <b>#${o.id}</b> qabul qilindi. 🎁\n\nMenejerimiz ish vaqtida (${esc(BRAND.hours)}) siz bilan bogʻlanib, toʻlovni tasdiqlaydi. Holat oʻzgarganda shu yerga xabar keladi: ${BTN.orders}.`, { reply_markup: mainMenu() });
      return ack();
    }

    // ── sovgʻa tanlash ──
    if (act === "rcp" && sess.st === "g_rcp" && RECIPIENTS[val]) { sess.d.recipient = val; sess.st = "g_occ"; await show("2/3. <b>Qanday munosabat</b> bilan?", optionsKb("occ", OCCASIONS)); return ack(); }
    if (act === "occ" && sess.st === "g_occ" && OCCASIONS[val]) { sess.d.occasion = val; sess.st = "g_bdg"; await show("3/3. <b>Byudjet</b> qancha?", optionsKb("bdg", BUDGETS)); return ack(); }
    if (act === "bdg" && sess.st === "g_bdg" && BUDGETS[val]) {
      const { recipient, occasion } = sess.d; reset();
      if (occasion === "corporate") { await startCorp(); return ack(); }
      const picks = suggest(recipient, occasion, val);
      if (!picks.length) {
        await show(`Bu byudjetda tayyor toʻplam topilmadi. Qutini oʻzingiz yigʻing yoki menejerga qoʻngʻiroq qiling: ${esc(BRAND.phone)}`,
          ik([[btn(BTN.box, "box")], [btn("🔁 Qaytadan tanlash", "helper")]]));
        return ack();
      }
      const head = `${RECIPIENTS[recipient]}, ${OCCASIONS[occasion].toLowerCase()} uchun, ${BUDGETS[val][0].toLowerCase()} — mana bizning tanlovimiz:\n`;
      const lines = picks.map((p, i) => `\n<b>${i + 1}. ${esc(p.name)}</b> — ${money(p.price)}\n${esc(p.description)}`);
      await show(head + lines.join("\n"), ik([...picks.map((p, i) => [btn(`➕ ${i + 1}. ${p.name}`.slice(0, 60), `add:${p.id}`)]),
        [btn("🎀 Oʻzim yigʻaman", "box")], [btn("🛒 Savat", "cart"), btn("🔁 Qaytadan", "helper")]]));
      return ack();
    }
    if (data === "helper") { reset(); sess.st = "g_rcp"; await show("1/3. <b>Kimga</b> sovgʻa qilasiz?", optionsKb("rcp", RECIPIENTS)); return ack(); }

    // ── eslatmalar ──
    if (data === "rmadd") { reset(); sess.st = "rm_who"; await send("Kimning sanasi? Masalan: Onam, Dilnoza, Ustozim"); return ack(); }
    if (act === "rmocc" && sess.st === "rm_occ" && REM_OCC[val]) { sess.d.occ = val; sess.st = "rm_date"; await send("Sanasi? Kun.oy shaklida yozing, masalan: 12.03"); return ack(); }
    if (act === "rmdel") {
      const r = (await store.get(`rem/${from.id}`)) || { items: [] };
      r.items = r.items.filter((i) => i.id !== val);
      await store.set(`rem/${from.id}`, r);
      const v = await remindersView(); await show(v.text, v.kb); return ack("Oʻchirildi");
    }

    // ── korporativ ──
    if (act === "cbg" && sess.st === "c_budget" && CORP_BUDGET[val]) { sess.d.budget = val; sess.st = "c_date"; await send("4/5. Qachonga kerak? (sana yoki taxminan)"); return ack(); }

    // ── savollar, aloqa ──
    if (data === "faq") { const v = faqView(); await show(v.text, v.kb); return ack(); }
    if (act === "faq" && FAQ[Number(val)]) {
      const f = FAQ[Number(val)];
      await show(`❓ <b>${esc(f.q)}</b>\n\n${esc(f.a)}`, ik([[btn("← Savollar", "faq")]])); return ack();
    }
    if (data === "contact") { await show(contactText(), contactKb()); return ack(); }

    // ── fikr ──
    if (data === "rv") { await startReview(); return ack(); }
    if (act === "stars" && sess.st === "r_stars") {
      sess.d.stars = Math.max(1, Math.min(5, Number(val) || 5)); sess.st = "r_text";
      await show("Rahmat! Endi bir-ikki gap bilan fikringizni yozing.\n(Bekor qilish: /cancel)", ik([])); return ack();
    }
    if (data === "city:skip" && sess.st === "r_city") { sess.d.city = ""; await askConsent(); return ack(); }
    if (act === "consent" && sess.st === "r_cons") {
      const d = sess.d, t = now(), yes = val === "yes";
      await store.set(`reviews/${t.toISOString()}-${from.id}`, {
        sana: t.toISOString().slice(0, 16).replace("T", " "), ism: from.first_name || "",
        telegram: tgOf(from), shahar: d.city || "", yulduz: d.stars, fikr: d.text, saytga_rozi: yes ? "ha" : "yoʻq",
      });
      await notifyAdmin(`⭐ <b>Yangi fikr</b> (${"⭐".repeat(d.stars)})\n\n«${esc(d.text)}»\n\n👤 ${esc(from.first_name)}${d.city ? ", " + esc(d.city) : ""}\nSaytga chop etishga rozi: <b>${yes ? "ha" : "yoʻq"}</b>`);
      reset();
      await send("Fikringiz uchun katta rahmat! 💛", { reply_markup: mainMenu() });
      return ack();
    }
    return ack("Bu tugma eskirgan. /start bosing.");
  }
}

// ───────── kunlik eslatmalar (rejali funksiya chaqiradi) ─────────
export async function runReminders({ api, store, now = () => new Date() }) {
  const today = ymd(now());
  const todayN = dayNum(today);
  let sent = 0;
  for (const key of await store.list("rem/")) {
    const r = await store.get(key);
    if (!r?.items?.length || !r.chatId) continue;
    let changed = false;
    for (const it of r.items) {
      for (const y of [today.y, today.y + 1]) {
        if (it.m === 2 && it.d === 29 && new Date(Date.UTC(y, 1, 29)).getUTCMonth() !== 1) continue;
        const diff = dayNum({ y, m: it.m, d: it.d }) - todayN;
        const tag = `${y}-${diff}`;
        if (!REM_DAYS.includes(diff) || (it.sent || []).includes(tag)) continue;
        const when = diff === 1 ? "Ertaga" : `${diff} kundan keyin`;
        try {
          await api("sendMessage", {
            chat_id: r.chatId, parse_mode: "HTML",
            text: `🔔 <b>${when}</b>: ${esc(it.who)} — ${esc(REM_OCC[it.occ] || it.occ)} (${human(it)}).\n\nSovgʻani hozir tayyorlab qoʻyamizmi? Kerakli kuni yetkazib beramiz.`,
            reply_markup: ik([[btn(BTN.helper, "helper")], [btn(BTN.catalog, "cats"), btn(BTN.box, "box")]]),
          });
          sent++;
        } catch (e) { console.error("reminder", key, e.message); }
        it.sent = [...(it.sent || []), tag].slice(-10);
        changed = true;
      }
    }
    if (changed) await store.set(key, r);
  }
  return sent;
}
