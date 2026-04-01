import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import ProductCard from "./ProductCard";

function Dashboard() {
  const navigate = useNavigate();
  const [novels, setNovels] = useState([]);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
    } else {
      fetchNovels(token);
    }
  }, [navigate]);

  const fetchNovels = async (token) => {
    try {
      const response = await fetch("http://localhost:5000/products", {
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });
      const data = await response.json();
      setNovels(data);
    } catch (err) {
      console.error("Gagal mengambil data:", err);
    }
  };

  return (
    <div style={{ padding: "20px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "30px" }}>
        <h2>Dashboard Produk</h2>
        
        {/* TOMBOL NAVIGASI BARU */}
        <button 
          onClick={() => navigate("/add-product")} // Sesuaikan dengan path di App.js kamu
          style={{
            backgroundColor: "#28a745",
            color: "white",
            padding: "10px 20px",
            border: "none",
            borderRadius: "5px",
            cursor: "pointer",
            fontWeight: "bold"
          }}
        >
          + Tambah Buku Baru
        </button>
      </div>

      <div className="card-container" style={{ display: "flex", flexWrap: "wrap", gap: "20px" }}>
        {novels.length > 0 ? (
          novels.map((novel) => (
            <ProductCard
              key={novel.id_novel}
              title={novel.title}
              author={novel.author}
              price={novel.price}
              image={novel.image_url}
              description={novel.publisher}
              onAdd={() => alert(`Ditambah: ${novel.title}`)}
            />
          ))
        ) : (
          <p>Belum ada data buku. Klik tombol di atas untuk menambah.</p>
        )}
      </div>
    </div>
  );
}

export default Dashboard;