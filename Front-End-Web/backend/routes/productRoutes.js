const express = require("express");
const router = express.Router();
const pool = require("../db"); 
const multer = require("multer");
const path = require("path");

// --- KONFIGURASI GAMBAR ---
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "public/images");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});
const upload = multer({ storage: storage });

// --- 1. AMBIL SEMUA BUKU ---
router.get("/", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM novels ORDER BY id_novel DESC");
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// --- 2. TAMBAH BUKU BARU ---
router.post("/", upload.single("image_url"), async (req, res) => {
  try {
    const { title, price, id_category, author, publisher, stock } = req.body;
    const image_url = req.file ? req.file.filename : null;

    const query = `
      INSERT INTO novels (title, price, id_category, author, publisher, stock, image_url) 
      VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`;
    
    const values = [title, price, id_category, author, publisher, stock, image_url];
    const result = await pool.query(query, values);
    res.status(201).json({ message: "Buku berhasil ditambah!", data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ message: "Gagal tambah buku: " + err.message });
  }
});

// --- 3. UPDATE BUKU (INI YANG TADI KURANG) ---
router.put("/:id", upload.single("image_url"), async (req, res) => {
  const { id } = req.params;
  const { title, price, id_category, author, publisher, stock } = req.body;
  const image_url = req.file ? req.file.filename : null;

  try {
    let query;
    let values;

    if (image_url) {
      // Jika user upload gambar baru
      query = `UPDATE novels SET title=$1, price=$2, id_category=$3, author=$4, publisher=$5, stock=$6, image_url=$7 WHERE id_novel=$8`;
      values = [title, price, id_category, author, publisher, stock, image_url, id];
    } else {
      // Jika user tidak ganti gambar
      query = `UPDATE novels SET title=$1, price=$2, id_category=$3, author=$4, publisher=$5, stock=$6 WHERE id_novel=$7`;
      values = [title, price, id_category, author, publisher, stock, id];
    }

    await pool.query(query, values);
    res.json({ message: "Buku berhasil diupdate! 📝" });
  } catch (err) {
    res.status(500).json({ message: "Gagal update: " + err.message });
  }
});

// --- 4. HAPUS BUKU ---
router.delete("/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query("DELETE FROM novels WHERE id_novel = $1", [id]);
    if (result.rowCount === 0) return res.status(404).json({ message: "Buku tidak ada!" });
    res.json({ message: "Buku berhasil dihapus! 🗑️" });
  } catch (err) {
    res.status(500).json({ message: "Gagal hapus: " + err.message });
  }
});

module.exports = router;