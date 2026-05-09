# 🐱 Kucing Official - Panduan Deploy Railway

## File yang Ada:
- `config.js` → Konfigurasi bot token & admin
- `index.html` → Website utama
- `server.js` → Backend server + bot runner
- `bot.js` → Bot Telegram
- `database.json` → Database video & iklan
- `package.json` → Dependencies Node.js

---

## 🔧 Langkah Setup

### 1. Edit config.js
```js
BOT_TOKEN: "TOKEN_DARI_BOTFATHER"
ADMIN_ID: 123456789   // ID Telegram kamu
CHANNEL_ID: "-100xxxxxxxxxx"  // ID channel notifikasi
SITE_URL: "https://nama-app.up.railway.app"
```

### 2. Cara dapat Bot Token
- Buka Telegram, cari `@BotFather`
- Ketik `/newbot`, ikuti instruksi
- Salin token yang diberikan

### 3. Cara dapat Admin ID
- Buka Telegram, cari `@userinfobot`
- Kirim pesan, bot akan balas dengan ID kamu

### 4. Cara dapat Channel ID
- Tambahkan bot ke channel kamu sebagai admin
- Forward pesan dari channel ke `@userinfobot`
- Ambil ID yang dimulai dari `-100...`

---

## 🚀 Deploy ke Railway

1. Buat akun di https://railway.app
2. Buat project baru → **Deploy from GitHub**
3. Upload semua file ke GitHub repo baru (1 per 1, tanpa folder)
4. Hubungkan repo ke Railway
5. Railway akan otomatis deploy
6. Salin URL Railway (contoh: `https://xxx.up.railway.app`)
7. Masukkan URL tersebut ke `config.js` → `SITE_URL`
8. Redeploy

---

## 🤖 Cara Pakai Bot

### Tambah Video:
1. Kirim `/start` ke bot
2. Klik **Tambah Video**
3. Pilih kategori (Asia/Lokal/Barat)
4. Kirim link Videy
5. Kirim link thumbnail
6. Kirim judul video
7. ✅ Video otomatis tampil di web + notif ke channel

### Set Iklan Adsterra:
1. Klik **Kelola Iklan**
2. Pilih jenis iklan
3. Paste kode script dari Adsterra

### Atur Token:
1. Klik **Atur Token**
2. Pilih jenis iklan
3. Kirim angka token (0 = iklan nonaktif)

---

## 📝 Catatan Penting
- Semua file harus di root (tanpa subfolder) untuk Railway
- `database.json` akan otomatis diupdate saat ada video baru
- Bot dan server jalan bersamaan via `server.js`

---

*Dibuat dengan 💖 oleh Kucing Official*
