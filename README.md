# Dinamour — sayt va Telegram bot (Netlify)

Sayt va bot bitta Netlify loyihasida ishlaydi. Alohida server kerak emas.

## Bot nima qiladi

- 🎁 **Katalog va savat**, ✨ **sovgʻa tanlash** (kimga, bayram, byudjet → 3 ta taklif)
- 🎀 **Quti yigʻish**: mijoz quti hajmini va ichidagi narsalarni tanlaydi, narx avtomatik
- 🚚 **Sovgʻa sifatida buyurtma**: oluvchi ismi va telefoni, 🤫 syurpriz, sana va vaqt oraligʻi, otkritka matni, toʻlov usuli
- 📦 **Holatlar**: admin chatda har buyurtma ostida tugmalar (Qabul qilindi → Yigʻilmoqda → Yoʻlda → Yetkazildi), mijozga avtomatik xabar; mijozda «Buyurtmalarim»
- 🔔 **Eslatmalar**: mijoz yaqinlarining sanalarini saqlaydi, bot 3 va 1 kun oldin har kuni 09:00 da eslatadi
- 🏢 **Korporativ ariza**, ❓ **Savol-javoblar**, 📞 **Aloqa**, ⭐ **Fikrlar**
- Admin: `/orders`, `/leads`, `/reviews` (Excel fayllar), `/stats`

## Nima qayerda

| Fayl | Nima |
| --- | --- |
| `public/index.html` | Sayt |
| `public/og.jpg` | Telegram'da havola ostida chiqadigan rasm |
| `netlify/lib/catalog.mjs` | Mahsulotlar, narxlar, quti yigʻish, toʻlov usullari, vaqt oraliqlari, savol-javoblar (narxlar hozircha namuna) |
| `netlify/lib/bot.mjs` | Bot mantiqi |
| `netlify/functions/*` | `/api/telegram` (bot), `/setup` (sozlash sahifasi), `/bot` (qisqa havola), `/api/botinfo`, `reminders` (har kuni 09:00) |

## Botni ishga tushirish (bir marta)

1. Telegram'da @BotFather → `/newbot` → nomi `Dinamour`, username `dinamour_bot` (band boʻlsa, boshqasi). Token oling.
2. Netlify → sayt → Site configuration → Environment variables → Add a variable: `BOT_TOKEN` = token.
3. Deploys → Trigger deploy → Deploy site.
4. `https://<sayt>/setup` ni oching: bot oʻzi ulanadi va sizga `/admin 123456` kodini beradi.
5. Botga (yoki xodimlar guruhida) shu kodni yozing: buyurtmalar va fikrlar shu chatga keladi.

Admin chatdagi buyruqlar: `/orders` — buyurtmalar fayli (Excel), `/leads` — korporativ arizalar, `/reviews` — fikrlar, `/stats` — qisqa hisobot.

## Oʻzgartirish

Narx yoki mahsulotni oʻzgartirish uchun `netlify/lib/catalog.mjs` ni tahrirlab, qayta deploy qiling.
Saytga faqat mijoz rozilik bergan haqiqiy fikrlarni qoʻying: `public/index.html` oxiridagi `REVIEWS` roʻyxati.

Tekshirish: `node tests/test.mjs` (qoʻshimcha oʻrnatish shart emas)
