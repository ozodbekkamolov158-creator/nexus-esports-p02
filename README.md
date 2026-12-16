# NEXUS Esports — Kibersport Turnirlarini Boshqarish Platformasi (P02)

**Fan:** Dasturiy injiniringga kirish (DIK1305)  
**Loyiha kodi:** P02 — Kibersport turnirlarini boshqarish platformasi  

## Asosiy imkoniyatlar
1. **Ochiq Turnir Sahifasi (Tomoshabinlar uchun):**
   - 8 ta jamoalik *Single Elimination* (bir mag‘lubiyatdan so‘ng chiqib ketish) setkasi (`QF-1..4` → `SF-1..2` → `FINAL`).
   - Uchrashuv vaqtlari, jonli hisoblar, jamoa tarkiblari va har 4 soniyada avtomatik yangilanish.
2. **Admin / Tashkilotchi Paneli (`ORGANIZER`):**
   - Turnir nomi, ariza muddati (`deadline`), o‘yinchilar soni limiti va **Roster Lock** (tarkibni muzlatish) boshqaruvi.
   - Jamoalar moderatsiyasi (8 ta jamoani tasdiqlash, rad etish, yangi jamoa qo‘shish va tarkiblarni tekshirish).
   - 8-jamoalik turnir setkasini generatsiya qilish va uchrashuv vaqtlarini tahrirlash.
   - Bahsli vaziyatlarda hisobni admin sifatida tahrirlash va **Audit Log** (harakatlar tarixi).
   - **One-Click Demo Reset** — himoya namoyishi uchun bazani bir bosishda boshlang‘ich holatga qaytarish.
3. **Hakam Paneli (`REFEREE`):**
   - Best-of-3 (`Bo3`) hisob validatsiyasi (faqat `2:0`, `2:1`, `0:2`, `1:2` hisoblari tasdiqlanadi).
   - Natija tasdiqlanganda g‘olib avtomatik ravishda yarim finalga o‘tadi, raqibi esa ikkinchi chorak final yakunigacha **"Kutilmoqda"** holatida turadi.
4. **Sardor Kabineti (`CAPTAIN`):**
   - Jamoa tarkibiga o‘yinchilarni (asosiy va zaxira) qo‘shish/o‘chirish va o‘z o‘yin jadvalini kuzatish.

## Demo akkauntlar
- **Admin / Tashkilotchi:** `admin@nexus.uz` / `admin123`
- **Hakam (Referee):** `hakam@nexus.uz` / `hakam123`
- **Sardor (Tashkent Wolves):** `sardor@nexus.uz` / `sardor123`

## Lokal ishga tushirish
```bash
node server.js
```
Brauzerda ochish: `http://localhost:3000`
