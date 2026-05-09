// ============================================
//   KUCING OFFICIAL - KONFIGURASI UTAMA
//   Edit file ini sebelum deploy ke Railway
// ============================================

module.exports = {
  // Token bot Telegram kamu (dari @BotFather)
  BOT_TOKEN: "8644028230:AAFfcZBPKijC-A-ijEcnzXr-8Nk5WIE_jx8",

  // ID Telegram admin (kamu sendiri)
  // Cara cek ID: kirim pesan ke @userinfobot
  ADMIN_ID: 8599403759,

  // ID Channel Telegram untuk notifikasi upload video
  // Format: -100xxxxxxxxxx (untuk channel)
  CHANNEL_ID: "-1002988805314",

  // ID Adsterra untuk iklan (dari screenshot kamu)
  ADSTERRA_SITE_ID: "",

  // Nama web
  SITE_NAME: "Kucing Official",

  // URL web kamu setelah deploy (Railway akan berikan URL otomatis)
  // Contoh: https://kucing-kuy-production.up.railway.app
  SITE_URL: "https://kucing-kuy-production.up.railway.app",

  // Port server (Railway otomatis set ini, jangan diubah)
  PORT: process.env.PORT || 3000,
};
