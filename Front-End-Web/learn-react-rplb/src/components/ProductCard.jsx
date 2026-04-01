import React from 'react';

function ProductCard({ title, author, price, image_url, image, onAdd, stock, publisher }) {
  const baseUrl = "http://localhost:5000";

  // --- LOGIKA ADAPTIF GAMBAR ---
  const rawImage = image_url || image;
  let imageSrc = "https://placehold.co/400x600?text=No+Image"; 

  if (rawImage) {
    if (rawImage.startsWith('http')) {
      imageSrc = rawImage;
    } else {
      const cleanFileName = rawImage.replace('/images/', '');
      imageSrc = `${baseUrl}/images/${cleanFileName}`;
    }
  }

  // --- MEMBERSIHKAN FORMAT HARGA ---
  const cleanPrice = (val) => {
    if (typeof val === 'number') return val;
    return Number(String(val).replace(/[^0-9]/g, '')) || 0;
  };

  return (
    <div className="product-card" style={{
      border: "1px solid #ffb3d1", // Warna border lebih soft pink
      borderRadius: "15px",
      overflow: "hidden",
      backgroundColor: "#fff",
      boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
      display: "flex",
      flexDirection: "column",
      transition: "transform 0.2s"
    }}>
      {/* Container Gambar */}
      <div className="image-container" style={{ position: 'relative', height: '230px' }}>
        <img
          src={imageSrc}
          alt={title}
          loading="lazy"
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = 'https://placehold.co/400x600?text=Gambar+Tidak+Ada'; 
          }}
        />
        {/* Badge Stok Habis */}
        {stock < 1 && (
          <div style={{
            position: 'absolute', top: '10px', right: '10px',
            backgroundColor: 'rgba(255, 0, 0, 0.7)', color: 'white',
            padding: '2px 8px', borderRadius: '5px', fontSize: '12px'
          }}>Habis</div>
        )}
      </div>

      <div className="product-info" style={{ padding: "15px", textAlign: "left" }}>
        {/* Judul & Penulis */}
        <h3 style={{ fontSize: "1rem", margin: "0", color: "#333", height: "40px", overflow: "hidden", lineHeight: "1.2" }}>
          {title}
        </h3>
        <p style={{ color: "#b3004b", fontSize: "0.85rem", marginBottom: "8px", fontWeight: "500" }}>
          {author || "Penulis Tidak Diketahui"}
        </p>
        
        {/* Harga */}
        <div style={{ fontWeight: "bold", color: "#ff4d94", fontSize: "1.1rem", marginBottom: "10px" }}>
          Rp {cleanPrice(price).toLocaleString('id-ID')}
        </div>

        {/* INFO TAMBAHAN (Penerbit & Stok) */}
        <div style={{ 
          display: "flex", 
          flexDirection: "column", 
          gap: "4px",
          padding: "10px 0",
          borderTop: "1px dashed #eee",
          fontSize: "0.8rem",
          color: "#777"
        }}>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span>🏢 Penerbit:</span>
            <span style={{ color: "#333", fontWeight: "600" }}>{publisher || "-"}</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span>📦 Sisa Stok:</span>
            <span style={{ 
              color: stock < 5 ? "#e53e3e" : "#38a169", 
              fontWeight: "bold" 
            }}>{stock ?? 0} eks</span>
          </div>
        </div>

        {/* Tombol Aksi */}
        <button 
          onClick={onAdd}
          disabled={stock < 1}
          style={{
            width: "100%",
            marginTop: "10px",
            padding: "12px",
            backgroundColor: stock < 1 ? "#ccc" : "#ff4d94",
            color: "white",
            border: "none",
            borderRadius: "8px",
            cursor: stock < 1 ? "not-allowed" : "pointer",
            fontWeight: "bold",
            transition: "0.3s"
          }}
        >
          {stock < 1 ? "Stok Habis" : "+ Keranjang"}
        </button>
      </div>
    </div>
  );
}

export default ProductCard;