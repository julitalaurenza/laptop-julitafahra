const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;

  // 1. Cek apakah header Authorization ada
  // 2. Cek apakah isinya benar (misal: harus diawali kata 'Bearer ')
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ 
      success: false, 
      message: "Akses Ditolak! Token tidak ditemukan atau format salah." 
    });
  }

  // Mengambil token setelah kata "Bearer "
  const token = authHeader.split(" ")[1];

  if (!token || token === "null" || token === "undefined") {
    return res.status(401).json({ 
      success: false, 
      message: "Akses Ditolak! Token kosong." 
    });
  }

  // Jika semua pengecekan lewat, baru boleh lanjut
  next();
};

module.exports = authMiddleware;