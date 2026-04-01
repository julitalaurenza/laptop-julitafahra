const express = require("express");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const pool = require("./db");
const path = require("path");
const fs = require("fs");

const productRoutes = require("./routes/productRoutes"); 

const app = express();

app.use(cors()); 
app.use(express.json()); 
app.use(express.urlencoded({ extended: true })); 

// --- AKSES GAMBAR ---
const imagePath = path.join(process.cwd(), "public", "images");

if (!fs.existsSync(imagePath)) {
    fs.mkdirSync(imagePath, { recursive: true });
    console.log("Folder images dibuat otomatis di:", imagePath);
}

app.use("/images", express.static(imagePath));

// --- RUTE DEBUG ---
app.get("/debug-images", (req, res) => {
  if (fs.existsSync(imagePath)) {
    const files = fs.readdirSync(imagePath);
    res.json({
      status: "Folder Ditemukan!",
      absolute_path: imagePath,
      jumlah_file: files.length,
      daftar_file: files
    });
  } else {
    res.status(404).json({ status: "Folder Hilang!", path: imagePath });
  }
});

const JWT_SECRET = "SECRET_KEY";

// --- AUTH (REGISTER & LOGIN) ---
app.post("/auth/register", async (req, res) => {
  // 1. Ambil data dari React
  const { username, password, role } = req.body; 

  try {
    // 2. Tambahkan kolom email dan fullname di query INSERT
    const query = `
      INSERT INTO users (username, password, role, fullname, email) 
      VALUES ($1, $2, $3, $4, $5) RETURNING *`;
    
    // 3. Kita "akali" database:
    // Fullname diisi Username, Email diisi Username + @gmail.com
    const fullname_otomatis = username;
    const email_otomatis = `${username}@gmail.com`;

    const values = [
      username, 
      password, 
      role || 'kasir', 
      fullname_otomatis, 
      email_otomatis
    ];

    const result = await pool.query(query, values);
    
    console.log("✅ User Berhasil Terdaftar:", result.rows[0]);
    res.json({ message: "Pendaftaran Berhasil! ✨" });

  } catch (err) {
    console.error("❌ ERROR REGISTER:", err.message); 
    res.status(500).json({ message: "Gagal: " + err.message });
  }
});

// --- PERBAIKAN FINAL LOGIN ---
app.post("/auth/login", async (req, res) => {
  const { username, password } = req.body;
  try {
    const result = await pool.query("SELECT * FROM users WHERE username=$1", [username]);
    
    if (result.rows.length === 0) {
        return res.status(401).json({ message: "User tidak ditemukan" });
    }

    const user = result.rows[0];
    
    if (password !== user.password) {
        return res.status(401).json({ message: "Password salah" });
    }

    // Masukkan ID dan Role ke dalam Token
    const token = jwt.sign(
        { id: user.id_users, role: user.role }, 
        JWT_SECRET, 
        { expiresIn: "1h" }
    );

    // KIRIM DATA LENGKAP KE REACT
    res.json({ 
        message: "Login berhasil", 
        token: token,
        role: user.role,     // Data ini yang bikin tombol Edit muncul
        username: user.username 
    });

  } catch (err) {
    console.error("Login Error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

app.use("/products", productRoutes); 

app.listen(5000, () => {
  console.log("-----------------------------------------");
  console.log("🚀 Server Berjalan: http://localhost:5000");
  console.log("📂 Folder Gambar: " + imagePath);
  console.log("-----------------------------------------");
});