const express = require("express");
const fs = require("fs");
const path = require("path");
const config = require("./config");

const app = express();
app.use(express.json());
app.use(express.static("."));

// Helper: baca database
function readDB() {
  try {
    const data = fs.readFileSync("database.json", "utf8");
    return JSON.parse(data);
  } catch (e) {
    return {
      videos: { asia: [], lokal: [], barat: [] },
      tokens: {},
      adsterra_codes: {},
      settings: { site_name: "Kucing Official", total_videos: 0 },
    };
  }
}

// Helper: tulis database
function writeDB(data) {
  fs.writeFileSync("database.json", JSON.stringify(data, null, 2));
}

// API: Ambil semua video berdasarkan kategori
app.get("/api/videos/:category", (req, res) => {
  const db = readDB();
  const category = req.params.category.toLowerCase();
  if (!db.videos[category]) {
    return res.json({ success: false, message: "Kategori tidak ditemukan" });
  }
  res.json({ success: true, videos: db.videos[category] });
});

// API: Ambil semua token & kode iklan
app.get("/api/ads", (req, res) => {
  const db = readDB();
  res.json({
    success: true,
    tokens: db.tokens,
    codes: db.adsterra_codes,
  });
});

// API: Tambah video (dari bot)
app.post("/api/videos/add", (req, res) => {
  const { category, title, thumbnail, videyUrl, id } = req.body;
  if (!category || !title || !thumbnail || !videyUrl) {
    return res.json({ success: false, message: "Data tidak lengkap" });
  }
  const db = readDB();
  if (!db.videos[category]) {
    return res.json({ success: false, message: "Kategori tidak valid" });
  }
  const video = {
    id: id || Date.now().toString(),
    title,
    thumbnail,
    videyUrl,
    category,
    createdAt: new Date().toISOString(),
  };
  db.videos[category].unshift(video);
  db.settings.total_videos = (db.settings.total_videos || 0) + 1;
  writeDB(db);
  res.json({ success: true, video });
});

// API: Hapus video
app.delete("/api/videos/:category/:id", (req, res) => {
  const db = readDB();
  const { category, id } = req.params;
  if (!db.videos[category]) {
    return res.json({ success: false, message: "Kategori tidak ditemukan" });
  }
  const before = db.videos[category].length;
  db.videos[category] = db.videos[category].filter((v) => v.id !== id);
  if (db.videos[category].length < before) {
    db.settings.total_videos = Math.max(0, (db.settings.total_videos || 1) - 1);
    writeDB(db);
    res.json({ success: true, message: "Video berhasil dihapus" });
  } else {
    res.json({ success: false, message: "Video tidak ditemukan" });
  }
});

// API: Update token iklan
app.post("/api/tokens/update", (req, res) => {
  const { adType, count } = req.body;
  const db = readDB();
  if (db.tokens[adType] === undefined) {
    return res.json({ success: false, message: "Tipe iklan tidak valid" });
  }
  db.tokens[adType] = parseInt(count) || 0;
  writeDB(db);
  res.json({ success: true, message: `Token ${adType} diupdate ke ${count}` });
});

// API: Update kode iklan Adsterra
app.post("/api/ads/code", (req, res) => {
  const { adType, code } = req.body;
  const db = readDB();
  if (db.adsterra_codes[adType] === undefined) {
    return res.json({ success: false, message: "Tipe iklan tidak valid" });
  }
  db.adsterra_codes[adType] = code;
  writeDB(db);
  res.json({ success: true, message: `Kode ${adType} berhasil disimpan` });
});

// API: Stats
app.get("/api/stats", (req, res) => {
  const db = readDB();
  res.json({
    success: true,
    stats: {
      total_videos: db.settings.total_videos || 0,
      asia: db.videos.asia?.length || 0,
      lokal: db.videos.lokal?.length || 0,
      barat: db.videos.barat?.length || 0,
    },
  });
});

// Semua route lain ke index.html
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

const PORT = config.PORT || 3000;
app.listen(PORT, () => {
  console.log(`✅ Kucing Official Server berjalan di port ${PORT}`);
  console.log(`🌐 URL: http://localhost:${PORT}`);
});

// Jalankan bot bersamaan
require("./bot");
