// Dinamour katalogi.
// DIQQAT: mahsulotlar va narxlar NAMUNA. Oʻzingizning haqiqiy mahsulot, narx va rasmlaringizga almashtiring.
// price — soʻmda, boʻsh joysiz. for — kimga mos: ayol, erkak, hamkasb, ustoz, ota-ona.
// photo — rasm havolasi (https://...jpg) yoki boʻsh.

export default {
  brand: {
    name: "Dinamour",
    slogan: "Make every moment special.",
    phone: "+998 93 646 30 21",
    instagram: "dinamour.uz",
    manager_username: "",
    address: "Toshkent sh., Sergeli tumani",
    map_url: "",
    hours: "Har kuni 10:00 – 20:00",
    delivery_note: "Toshkent boʻylab yetkazib berish: 1 kun ichida. Viloyatlarga: 2–3 kun.",
  },
  // Toʻlov usullari: mijoz buyurtmada tanlaydi, menejer tasdiqlaydi.
  payment_methods: ["Naqd (qabul qilganda)", "Karta orqali oʻtkazma", "Click", "Payme"],

  // Yetkazish vaqt oraliqlari va eng uzoq sana (kun).
  delivery: { slots: ["10:00 – 14:00", "14:00 – 18:00", "18:00 – 21:00"], max_days_ahead: 60 },

  // «Quti yigʻish»: mijoz quti hajmini va ichidagi narsalarni oʻzi tanlaydi (narxlar NAMUNA).
  constructor: {
    boxes: [
      { id: "s", name: "Kichik quti", price: 60000, max: 2 },
      { id: "m", name: "Oʻrta quti", price: 90000, max: 4 },
      { id: "l", name: "Katta quti", price: 120000, max: 6 },
    ],
    // products roʻyxatidagi id lar yoki shu yerdagi qoʻshimchalar
    items: ["perf_travel", "perf_rose", "perf_vanilla", "perf_cedar", "mug_name", "socks_3", "socks_pair", "card"],
    extras: [{ id: "card", name: "Qoʻlda yozilgan otkritka", price: 25000 }],
  },

  // Eslatma: muhim sanadan necha kun oldin yozamiz.
  reminder_days_before: [3, 1],

  // Savol-javoblar (NAMUNA — oʻz qoidalaringizga moslang).
  faq: [
    { q: "Yetkazib berish qancha vaqt oladi?", a: "Toshkent boʻylab yetkazib berish: 1 kun ichida. Viloyatlarga: 2–3 kun. Aniq sana va vaqtni buyurtma berishda oʻzingiz tanlaysiz." },
    { q: "Qanday toʻlash mumkin?", a: "Naqd (qabul qilganda), karta orqali oʻtkazma, Click yoki Payme. Usulni buyurtmada tanlaysiz, menejer tasdiqlaydi." },
    { q: "Sovgʻani boshqa odamga yubora olamanmi?", a: "Ha. Buyurtmada «Boshqa odamga sovgʻa» ni tanlang va oluvchining ismi va telefonini yozing. Otkritkaga matn ham qoʻshish mumkin." },
    { q: "Syurpriz qilib yetkazasizmi?", a: "Ha. Buyurtmada «Syurpriz» ni tanlasangiz, kuryer oluvchiga oldindan qoʻngʻiroq qilmaydi." },
    { q: "Krujkaga ism yozib berasizmi?", a: "Ha. Buyurtmaning oxirida ismni yozing. Tayyorlash muddatini menejer tasdiqlashda aytadi." },
    { q: "Kompaniya uchun koʻp buyurtma qilsa boʻladimi?", a: "Ha, 10 donadan boshlab. «🏢 Korporativ» tugmasini bosing va ariza qoldiring." },
  ],

  categories: [
    { id: "box", title: "🎁 Sovgʻa toʻplamlari" },
    { id: "perfume", title: "🌹 Atirlar" },
    { id: "mug", title: "☕ Krujkalar" },
    { id: "socks", title: "🧦 Paypoqlar" },
  ],
  products: [
    { id: "box_classic", category: "box", name: "Dina Classic", price: 690000, for: ["ayol", "ota-ona", "ustoz"], photo: "",
      description: "Atir 50 ml + ism yozilgan krujka + 2 juft premium paypoq + qoʻlda yozilgan otkritka. Brend qutisida, lenta bilan." },
    { id: "box_gentleman", category: "box", name: "Gentleman Box", price: 750000, for: ["erkak", "hamkasb", "ota-ona"], photo: "",
      description: "Erkaklar atiri 50 ml + qora krujka + 3 juft klassik paypoq. Toʻq rangli quti, oltin folga." },
    { id: "box_mini", category: "box", name: "Mini Joy", price: 290000, for: ["ayol", "erkak", "hamkasb", "ustoz"], photo: "",
      description: "Atir 10 ml (sumkaga) + 1 juft paypoq + otkritka. Kichik, lekin esda qoladigan sovgʻa." },
    { id: "box_corporate", category: "box", name: "Corporate Box (10 donadan)", price: 450000, for: ["hamkasb"], corporate: true, photo: "",
      description: "Kompaniya logotipi bilan qoʻshimcha otkritka, atir 10 ml + krujka + paypoq. Narx 1 dona uchun, kamida 10 dona." },
    { id: "perf_rose", category: "perfume", name: "No.1 Rose Oud, 50 ml", price: 420000, for: ["ayol"], photo: "",
      description: "Atirgul va oud: iliq, sharqona, kechki tadbirlar uchun." },
    { id: "perf_vanilla", category: "perfume", name: "No.2 Vanilla Musk, 50 ml", price: 420000, for: ["ayol", "ustoz", "ota-ona"], photo: "",
      description: "Vanil va mushk: yumshoq, har kuni uchun." },
    { id: "perf_cedar", category: "perfume", name: "No.3 Cedar & Citrus, 50 ml", price: 420000, for: ["erkak", "hamkasb"], photo: "",
      description: "Sadr daraxti va sitrus: toza, ishbilarmon uslub." },
    { id: "perf_travel", category: "perfume", name: "Travel 10 ml", price: 140000, for: ["ayol", "erkak", "hamkasb", "ustoz"], photo: "",
      description: "Har qanday atirimizning sumkaga sigʻadigan kichik varianti." },
    { id: "mug_name", category: "mug", name: "Ism yozilgan krujka", price: 150000, for: ["ayol", "erkak", "hamkasb", "ustoz", "ota-ona"], photo: "",
      description: "Oltin hoshiyali chinni krujka, istalgan ism yoki qisqa yozuv bilan." },
    { id: "mug_pair", category: "mug", name: "Juft krujkalar (2 dona)", price: 260000, for: ["ota-ona"], photo: "",
      description: "Er-xotin yoki ota-ona uchun juft krujkalar, sovgʻa qutisida." },
    { id: "socks_3", category: "socks", name: "Premium paypoq, 3 juft", price: 180000, for: ["erkak", "hamkasb", "ota-ona"], photo: "",
      description: "Taroqlangan paxta, sovgʻa qutisida." },
    { id: "socks_pair", category: "socks", name: "Mr & Mrs juft paypoqlar", price: 160000, for: ["ota-ona", "ayol", "erkak"], photo: "",
      description: "Ikki juft: erkak va ayol uchun, bir uslubda." },
  ],
};
