# NEXUS Esports — P02

DIK1305 “Dasturiy injiniringga kirish” fanidagi P02: Kibersport turnirlarini boshqarish platformasi.

## Ishga tushirish

1. Kompyuteringizda **Node.js 18 yoki undan yangi** versiya o‘rnatilgan bo‘lsin.
2. ZIP faylni papkaga chiqaring.
3. Shu papkada terminal/CMD oching.
4. Quyidagi buyruqni bajaring:

```bash
npm start
```

5. Brauzerda `http://localhost:3000` manzilini oching.

Loyiha qo‘shimcha npm kutubxonalarini talab qilmaydi — Node.js ning ichki modullari ishlatilgan.

## Demo hisoblar

| Rol | Login | Parol |
|---|---|---|
| Tashkilotchi | `admin` | `admin123` |
| Hakam | `referee` | `ref123` |
| Sardor 1–8 | `sardor1` ... `sardor8` | `team123` |

Demo bazada 8 ta tasdiqlangan jamoa oldindan kiritilgan. Tashkilotchi kabinetiga kirib, **Setka yaratish** tugmasini bosib, turnir oqimini darhol sinab ko‘rishi mumkin.

## P02 talablari qamrovi

- Tashkilotchi turnir nomi, o‘yin turi, tavsif, ariza muddati va sovrin fondini boshqaradi.
- Sardor 5 nafar o‘yinchidan iborat jamoa arizasini yuboradi.
- Tashkilotchi jamoani tasdiqlaydi yoki rad etadi.
- Aynan 8 ta tasdiqlangan jamoa bo‘lsa, single-elimination setkasi yaratiladi.
- Setka 4 chorak final, 2 yarim final va 1 finaldan iborat.
- Tashkilotchi ikkala jamoa aniqlangan uchrashuvga vaqt belgilaydi.
- Hakam durangsiz hisobni kiritib tasdiqlaydi.
- Tasdiqlangan g‘olib keyingi bosqichga avtomatik o‘tadi.
- Hali raqibi aniqlanmagan jamoa o‘rnida “Kutilmoqda” ko‘rsatiladi.
- Ochiq sahifada jamoalar, uchrashuvlar, hisob va turnir holati ko‘rinadi.

## Ma’lumotlar

Barcha demo ma’lumotlar `data/db.json` faylida saqlanadi. Server birinchi marta ishga tushganda bu fayl avtomatik yaratiladi. Demo ma’lumotlarini tashkilotchi kabinetidagi “Demo holatni tiklash” tugmasi bilan qayta tiklash mumkin.

## Muhim eslatma

Bu — lokal namoyish va o‘quv loyihasi uchun tayyorlangan ishlaydigan MVP. Haqiqiy internetga joylashdan oldin parollarni xeshlash, maxfiy kalitni muhit o‘zgaruvchisiga ko‘chirish, HTTPS, rate limiting, audit nazorati, ma’lumotlar bazasini (masalan PostgreSQL) va zaxira nusxalashni sozlash kerak. Demo login/parollarini ommaviy serverda ishlatmang.
