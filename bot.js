const TelegramBot = require("node-telegram-bot-api");
const fs = require("fs");
const axios = require("axios");
const config = require("./config");

const bot = new TelegramBot(config.BOT_TOKEN, { polling: true });

// State untuk proses multi-step
const userStates = {};

// Helper: baca database
function readDB() {
  try {
    return JSON.parse(fs.readFileSync("database.json", "utf8"));
  } catch (e) {
    return { videos: { asia: [], lokal: [], barat: [] }, tokens: {}, adsterra_codes: {}, settings: {} };
  }
}

function writeDB(data) {
  fs.writeFileSync("database.json", JSON.stringify(data, null, 2));
}

// Cek apakah admin
function isAdmin(userId) {
  return userId === config.ADMIN_ID;
}

// Kirim notifikasi ke channel
async function notifyChannel(video) {
  try {
    const caption =
      `🎬 *Video Baru Telah Ditambahkan!*\n\n` +
      `📌 *Judul:* ${video.title}\n` +
      `📂 *Kategori:* ${video.category.toUpperCase()}\n\n` +
      `🔗 Tonton Sekarang di:\n${config.SITE_URL}`;

    await bot.sendPhoto(config.CHANNEL_ID, video.thumbnail, {
      caption,
      parse_mode: "Markdown",
      reply_markup: {
        inline_keyboard: [
          [{ text: "▶️ Tonton Sekarang", url: config.SITE_URL }],
        ],
      },
    });
  } catch (err) {
    console.error("Gagal kirim ke channel:", err.message);
  }
}

// ================================
// MENU UTAMA ADMIN
// ================================
function sendMainMenu(chatId) {
  const db = readDB();
  const total = db.settings.total_videos || 0;
  const text =
    `╔══════════════════════╗\n` +
    `║  🐱 *KUCING OFFICIAL*  ║\n` +
    `╚══════════════════════╝\n\n` +
    `👋 Halo Admin!\n` +
    `🆔 ID Anda: \`${chatId}\`\n` +
    `📊 Total Video: *${total}* video\n` +
    `🌐 Web: ${config.SITE_URL}\n\n` +
    `Silakan pilih menu di bawah:`;

  bot.sendPhoto(chatId, "https://files.catbox.moe/m16o6m.jpg", {
    caption: text,
    parse_mode: "Markdown",
    reply_markup: {
      inline_keyboard: [
        [{ text: "📹 Tambah Video", callback_data: "add_video" }, { text: "🗑️ Hapus Video", callback_data: "delete_video" }],
        [{ text: "📢 Kelola Iklan", callback_data: "manage_ads" }, { text: "🎫 Atur Token", callback_data: "manage_tokens" }],
        [{ text: "📊 Statistik", callback_data: "stats" }, { text: "🌐 Buka Web", url: config.SITE_URL }],
        [{ text: "ℹ️ Info Bot", callback_data: "info" }],
      ],
    },
  });
}

// ================================
// MENU TAMBAH VIDEO
// ================================
function sendAddVideoMenu(chatId) {
  bot.sendMessage(chatId, "📹 *Tambah Video Baru*\n\nPilih kategori video:", {
    parse_mode: "Markdown",
    reply_markup: {
      inline_keyboard: [
        [{ text: "🌏 Asia", callback_data: "add_asia" }, { text: "🇮🇩 Lokal", callback_data: "add_lokal" }, { text: "🌍 Barat", callback_data: "add_barat" }],
        [{ text: "◀️ Kembali", callback_data: "main_menu" }],
      ],
    },
  });
}

// ================================
// MENU IKLAN
// ================================
function sendAdsMenu(chatId) {
  const db = readDB();
  const codes = db.adsterra_codes || {};

  const status = (key) => codes[key] ? "✅" : "❌";

  bot.sendMessage(chatId,
    `📢 *Kelola Iklan Adsterra*\n\n` +
    `Pilih jenis iklan untuk mengatur kode:\n\n` +
    `${status("smartlink")} Tautan Pintar\n` +
    `${status("socialbar")} Bar Sosial\n` +
    `${status("popunder")} Popunder\n` +
    `${status("nativebanner")} Spanduk Asli\n` +
    `${status("banner468x60")} Banner 468x60\n` +
    `${status("banner160x300")} Banner 160x300\n` +
    `${status("banner160x600")} Banner 160x600\n` +
    `${status("banner320x50")} Banner 320x50\n` +
    `${status("banner300x250")} Banner 300x250\n` +
    `${status("banner728x90")} Banner 728x90`,
    {
      parse_mode: "Markdown",
      reply_markup: {
        inline_keyboard: [
          [{ text: "🔗 Tautan Pintar", callback_data: "setad_smartlink" }, { text: "📊 Bar Sosial", callback_data: "setad_socialbar" }],
          [{ text: "💥 Popunder", callback_data: "setad_popunder" }, { text: "🖼️ Spanduk Asli", callback_data: "setad_nativebanner" }],
          [{ text: "📐 468x60", callback_data: "setad_banner468x60" }, { text: "📐 160x300", callback_data: "setad_banner160x300" }],
          [{ text: "📐 160x600", callback_data: "setad_banner160x600" }, { text: "📐 320x50", callback_data: "setad_banner320x50" }],
          [{ text: "📐 300x250", callback_data: "setad_banner300x250" }, { text: "📐 728x90", callback_data: "setad_banner728x90" }],
          [{ text: "◀️ Kembali", callback_data: "main_menu" }],
        ],
      },
    }
  );
}

// ================================
// MENU TOKEN
// ================================
function sendTokensMenu(chatId) {
  const db = readDB();
  const tokens = db.tokens || {};

  bot.sendMessage(chatId,
    `🎫 *Atur Token Iklan*\n\n` +
    `Token menentukan berapa kali iklan ditampilkan.\n\n` +
    `🔗 Tautan Pintar: *${tokens.smartlink || 0}*\n` +
    `📊 Bar Sosial: *${tokens.socialbar || 0}*\n` +
    `💥 Popunder: *${tokens.popunder || 0}*\n` +
    `🖼️ Spanduk Asli: *${tokens.nativebanner || 0}*\n` +
    `📐 Banner 468x60: *${tokens.banner468x60 || 0}*\n` +
    `📐 Banner 160x300: *${tokens.banner160x300 || 0}*\n` +
    `📐 Banner 160x600: *${tokens.banner160x600 || 0}*\n` +
    `📐 Banner 320x50: *${tokens.banner320x50 || 0}*\n` +
    `📐 Banner 300x250: *${tokens.banner300x250 || 0}*\n` +
    `📐 Banner 728x90: *${tokens.banner728x90 || 0}*`,
    {
      parse_mode: "Markdown",
      reply_markup: {
        inline_keyboard: [
          [{ text: "🔗 Set Token Tautan Pintar", callback_data: "token_smartlink" }],
          [{ text: "📊 Set Token Bar Sosial", callback_data: "token_socialbar" }],
          [{ text: "💥 Set Token Popunder", callback_data: "token_popunder" }],
          [{ text: "🖼️ Set Token Spanduk Asli", callback_data: "token_nativebanner" }],
          [{ text: "📐 Set Token 468x60", callback_data: "token_banner468x60" }, { text: "📐 Set Token 160x300", callback_data: "token_banner160x300" }],
          [{ text: "📐 Set Token 160x600", callback_data: "token_banner160x600" }, { text: "📐 Set Token 320x50", callback_data: "token_banner320x50" }],
          [{ text: "📐 Set Token 300x250", callback_data: "token_banner300x250" }, { text: "📐 Set Token 728x90", callback_data: "token_banner728x90" }],
          [{ text: "◀️ Kembali", callback_data: "main_menu" }],
        ],
      },
    }
  );
}

// ================================
// HANDLE /start
// ================================
bot.onText(/\/start/, (msg) => {
  const chatId = msg.chat.id;
  const userId = msg.from.id;

  if (!isAdmin(userId)) {
    // Bukan admin, kirim link web saja
    bot.sendPhoto(chatId, "https://files.catbox.moe/m16o6m.jpg", {
      caption:
        `🐱 *Selamat Datang di Kucing Official!*\n\n` +
        `Hai! Kunjungi website kami untuk menikmati konten premium:\n\n` +
        `🌐 ${config.SITE_URL}\n\n` +
        `Klik tombol di bawah untuk mengunjungi web! 👇`,
      parse_mode: "Markdown",
      reply_markup: {
        inline_keyboard: [
          [{ text: "🌐 Kunjungi Website", url: config.SITE_URL }],
        ],
      },
    });
    return;
  }

  sendMainMenu(chatId);
});

// ================================
// HANDLE CALLBACK QUERY
// ================================
bot.on("callback_query", async (query) => {
  const chatId = query.message.chat.id;
  const userId = query.from.id;
  const data = query.data;

  bot.answerCallbackQuery(query.id);

  if (!isAdmin(userId)) {
    bot.sendMessage(chatId, `❌ Akses ditolak!\n\n🌐 ${config.SITE_URL}`);
    return;
  }

  // Main menu
  if (data === "main_menu") {
    sendMainMenu(chatId);
    return;
  }

  // Tambah video
  if (data === "add_video") {
    sendAddVideoMenu(chatId);
    return;
  }

  if (["add_asia", "add_lokal", "add_barat"].includes(data)) {
    const category = data.replace("add_", "");
    userStates[chatId] = { step: "waiting_videy_link", category };
    bot.sendMessage(chatId,
      `📹 *Tambah Video ${category.toUpperCase()}*\n\n` +
      `Langkah 1/3: Kirimkan *link Videy* kamu\n` +
      `Contoh: \`https://videy.co/v?id=xxxxx\``,
      {
        parse_mode: "Markdown",
        reply_markup: {
          inline_keyboard: [[{ text: "❌ Batal", callback_data: "main_menu" }]],
        },
      }
    );
    return;
  }

  // Hapus video
  if (data === "delete_video") {
    const db = readDB();
    bot.sendMessage(chatId, "🗑️ *Hapus Video*\n\nPilih kategori:", {
      parse_mode: "Markdown",
      reply_markup: {
        inline_keyboard: [
          [{ text: `🌏 Asia (${db.videos.asia?.length || 0})`, callback_data: "delcat_asia" }],
          [{ text: `🇮🇩 Lokal (${db.videos.lokal?.length || 0})`, callback_data: "delcat_lokal" }],
          [{ text: `🌍 Barat (${db.videos.barat?.length || 0})`, callback_data: "delcat_barat" }],
          [{ text: "◀️ Kembali", callback_data: "main_menu" }],
        ],
      },
    });
    return;
  }

  if (data.startsWith("delcat_")) {
    const category = data.replace("delcat_", "");
    const db = readDB();
    const videos = db.videos[category] || [];

    if (videos.length === 0) {
      bot.sendMessage(chatId, `❌ Tidak ada video di kategori *${category.toUpperCase()}*`, {
        parse_mode: "Markdown",
        reply_markup: { inline_keyboard: [[{ text: "◀️ Kembali", callback_data: "delete_video" }]] },
      });
      return;
    }

    const buttons = videos.slice(0, 10).map((v) => [
      { text: `🗑️ ${v.title.substring(0, 30)}`, callback_data: `del_${category}_${v.id}` },
    ]);
    buttons.push([{ text: "◀️ Kembali", callback_data: "delete_video" }]);

    bot.sendMessage(chatId, `🗑️ *Hapus Video ${category.toUpperCase()}*\n\nPilih video yang ingin dihapus:`, {
      parse_mode: "Markdown",
      reply_markup: { inline_keyboard: buttons },
    });
    return;
  }

  if (data.startsWith("del_")) {
    const parts = data.split("_");
    const category = parts[1];
    const videoId = parts.slice(2).join("_");
    const db = readDB();

    const video = db.videos[category]?.find((v) => v.id === videoId);
    if (!video) {
      bot.sendMessage(chatId, "❌ Video tidak ditemukan!");
      return;
    }

    db.videos[category] = db.videos[category].filter((v) => v.id !== videoId);
    db.settings.total_videos = Math.max(0, (db.settings.total_videos || 1) - 1);
    writeDB(db);

    bot.sendMessage(chatId, `✅ Video *"${video.title}"* berhasil dihapus!`, {
      parse_mode: "Markdown",
      reply_markup: { inline_keyboard: [[{ text: "◀️ Menu Utama", callback_data: "main_menu" }]] },
    });
    return;
  }

  // Kelola iklan
  if (data === "manage_ads") {
    sendAdsMenu(chatId);
    return;
  }

  if (data.startsWith("setad_")) {
    const adType = data.replace("setad_", "");
    userStates[chatId] = { step: "waiting_ad_code", adType };
    bot.sendMessage(chatId,
      `📢 *Set Kode Iklan*\n\n` +
      `Tipe: *${adType}*\n\n` +
      `Kirimkan kode script Adsterra kamu:`,
      {
        parse_mode: "Markdown",
        reply_markup: { inline_keyboard: [[{ text: "❌ Batal", callback_data: "manage_ads" }]] },
      }
    );
    return;
  }

  // Kelola token
  if (data === "manage_tokens") {
    sendTokensMenu(chatId);
    return;
  }

  if (data.startsWith("token_")) {
    const adType = data.replace("token_", "");
    userStates[chatId] = { step: "waiting_token_count", adType };
    bot.sendMessage(chatId,
      `🎫 *Set Token Iklan*\n\n` +
      `Tipe: *${adType}*\n\n` +
      `Kirimkan jumlah token (angka):`,
      {
        parse_mode: "Markdown",
        reply_markup: { inline_keyboard: [[{ text: "❌ Batal", callback_data: "manage_tokens" }]] },
      }
    );
    return;
  }

  // Statistik
  if (data === "stats") {
    const db = readDB();
    bot.sendMessage(chatId,
      `📊 *Statistik Kucing Official*\n\n` +
      `📹 Total Video: *${db.settings.total_videos || 0}*\n` +
      `🌏 Asia: *${db.videos.asia?.length || 0}*\n` +
      `🇮🇩 Lokal: *${db.videos.lokal?.length || 0}*\n` +
      `🌍 Barat: *${db.videos.barat?.length || 0}*\n\n` +
      `🎫 Token Aktif:\n` +
      Object.entries(db.tokens || {}).map(([k, v]) => `  • ${k}: ${v}`).join("\n"),
      {
        parse_mode: "Markdown",
        reply_markup: { inline_keyboard: [[{ text: "◀️ Kembali", callback_data: "main_menu" }]] },
      }
    );
    return;
  }

  // Info
  if (data === "info") {
    bot.sendMessage(chatId,
      `ℹ️ *Info Bot Kucing Official*\n\n` +
      `🤖 Bot: @${(await bot.getMe()).username}\n` +
      `👑 Creator: *Kucing Official*\n` +
      `🌐 Web: ${config.SITE_URL}\n` +
      `📦 Versi: 1.0.0\n\n` +
      `Bot ini mengelola website video premium Kucing Official.`,
      {
        parse_mode: "Markdown",
        reply_markup: { inline_keyboard: [[{ text: "◀️ Kembali", callback_data: "main_menu" }]] },
      }
    );
    return;
  }
});

// ================================
// HANDLE PESAN TEKS (multi-step)
// ================================
bot.on("message", async (msg) => {
  const chatId = msg.chat.id;
  const userId = msg.from.id;
  const text = msg.text;

  if (!isAdmin(userId) || !text || text.startsWith("/")) return;

  const state = userStates[chatId];
  if (!state) return;

  // ---- UPLOAD VIDEO: Step 1 - Link Videy ----
  if (state.step === "waiting_videy_link") {
    if (!text.includes("videy.co") && !text.startsWith("http")) {
      bot.sendMessage(chatId, "❌ Link tidak valid! Kirimkan link Videy yang benar.\nContoh: `https://videy.co/v?id=xxxxx`", { parse_mode: "Markdown" });
      return;
    }
    userStates[chatId] = { ...state, step: "waiting_thumbnail", videyUrl: text };
    bot.sendMessage(chatId,
      `✅ Link diterima!\n\n` +
      `Langkah 2/3: Kirimkan *link thumbnail* (gambar preview video)\n` +
      `Contoh: \`https://example.com/thumb.jpg\``,
      { parse_mode: "Markdown" }
    );
    return;
  }

  // ---- UPLOAD VIDEO: Step 2 - Thumbnail ----
  if (state.step === "waiting_thumbnail") {
    if (!text.startsWith("http")) {
      bot.sendMessage(chatId, "❌ Link thumbnail tidak valid!");
      return;
    }
    userStates[chatId] = { ...state, step: "waiting_title", thumbnail: text };
    bot.sendMessage(chatId,
      `✅ Thumbnail diterima!\n\n` +
      `Langkah 3/3: Kirimkan *judul video*:`,
      { parse_mode: "Markdown" }
    );
    return;
  }

  // ---- UPLOAD VIDEO: Step 3 - Judul ----
  if (state.step === "waiting_title") {
    const db = readDB();
    const video = {
      id: Date.now().toString(),
      title: text,
      thumbnail: state.thumbnail,
      videyUrl: state.videyUrl,
      category: state.category,
      createdAt: new Date().toISOString(),
    };

    db.videos[state.category].unshift(video);
    db.settings.total_videos = (db.settings.total_videos || 0) + 1;
    writeDB(db);
    delete userStates[chatId];

    bot.sendMessage(chatId,
      `✅ *Video Berhasil Ditambahkan!*\n\n` +
      `📌 Judul: *${text}*\n` +
      `📂 Kategori: *${state.category.toUpperCase()}*\n` +
      `🔗 Link: ${state.videyUrl}`,
      {
        parse_mode: "Markdown",
        reply_markup: { inline_keyboard: [[{ text: "◀️ Menu Utama", callback_data: "main_menu" }]] },
      }
    );

    // Notifikasi ke channel
    await notifyChannel(video);
    return;
  }

  // ---- SET KODE IKLAN ----
  if (state.step === "waiting_ad_code") {
    const db = readDB();
    db.adsterra_codes[state.adType] = text;
    writeDB(db);
    delete userStates[chatId];

    bot.sendMessage(chatId,
      `✅ Kode iklan *${state.adType}* berhasil disimpan!`,
      {
        parse_mode: "Markdown",
        reply_markup: { inline_keyboard: [[{ text: "◀️ Menu Iklan", callback_data: "manage_ads" }]] },
      }
    );
    return;
  }

  // ---- SET TOKEN ----
  if (state.step === "waiting_token_count") {
    const count = parseInt(text);
    if (isNaN(count) || count < 0) {
      bot.sendMessage(chatId, "❌ Masukkan angka yang valid!");
      return;
    }
    const db = readDB();
    db.tokens[state.adType] = count;
    writeDB(db);
    delete userStates[chatId];

    bot.sendMessage(chatId,
      `✅ Token *${state.adType}* diset ke *${count}*!`,
      {
        parse_mode: "Markdown",
        reply_markup: { inline_keyboard: [[{ text: "◀️ Menu Token", callback_data: "manage_tokens" }]] },
      }
    );
    return;
  }
});

console.log("🤖 Bot Kucing Official aktif...");

module.exports = bot;
