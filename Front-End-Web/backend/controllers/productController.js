const pool = require("../db");

// --- 1. Fungsi Ambil Produk ---
const getProducts = async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM novels ORDER BY id_novel DESC");
    res.json(result.rows);
  } catch (err) {
    console.error("Error Get:", err.message);
    res.status(500).json({ message: "Gagal mengambil data katalog" });
  }
};

// --- 2. Fungsi Tambah Produk (OTOMATISASI KATEGORI) ---
const addProduct = async (req, res) => {
  try {
    const { title, price, category_name, author, publisher, stock } = req.body;
    const image_url = req.file ? req.file.filename : null;

    // A. LOGIKA OTOMATIS: Cari atau Buat Kategori berdasarkan NAMA
    let categoryResult = await pool.query(
      "SELECT id_kategori FROM categories WHERE LOWER(nama_kategori) = LOWER($1)",
      [category_name]
    );

    let finalIdCategory;

    if (categoryResult.rows.length > 0) {
      // Jika kategori sudah ada, ambil ID-nya
      finalIdCategory = categoryResult.rows[0].id_kategori;
    } else {
      // Jika belum ada, buat kategori baru otomatis
      const newCategory = await pool.query(
        "INSERT INTO categories (nama_kategori) VALUES ($1) RETURNING id_kategori",
        [category_name]
      );
      finalIdCategory = newCategory.rows[0].id_kategori;
    }

    // B. Simpan ke tabel novels
    const query = `
      INSERT INTO novels (title, price, id_category, author, publisher, stock, image_url) 
      VALUES ($1, $2, $3, $4, $5, $6, $7) 
      RETURNING *`;
    
    const values = [title, price, finalIdCategory, author, publisher, stock, image_url];
    const result = await pool.query(query, values);

    res.status(201).json({
      message: "Buku berhasil ditambahkan otomatis! ✨",
      data: result.rows[0]
    });
  } catch (err) {
    console.error("Database Error:", err.message);
    res.status(500).json({ message: "Gagal simpan!", error: err.message });
  }
};

// --- 3. Fungsi Edit Produk (KHUSUS ADMIN) ---
const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, price, author, publisher, stock } = req.body;
    
    // Ambil file gambar jika ada yang baru diupload
    const image_url = req.file ? req.file.filename : null;

    let query;
    let values;

    if (image_url) {
      // Jika gambar diganti
      query = `UPDATE novels SET title=$1, price=$2, author=$3, publisher=$4, stock=$5, image_url=$6 WHERE id_novel=$7 RETURNING *`;
      values = [title, price, author, publisher, stock, image_url, id];
    } else {
      // Jika gambar tidak diganti
      query = `UPDATE novels SET title=$1, price=$2, author=$3, publisher=$4, stock=$5 WHERE id_novel=$6 RETURNING *`;
      values = [title, price, author, publisher, stock, id];
    }

    const result = await pool.query(query, values);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Produk tidak ditemukan" });
    }

    res.json({ message: "Data berhasil diperbarui! ✅", data: result.rows[0] });
  } catch (err) {
    console.error("Update Error:", err.message);
    res.status(500).json({ message: "Gagal update data" });
  }
};

module.exports = { getProducts, addProduct, updateProduct };