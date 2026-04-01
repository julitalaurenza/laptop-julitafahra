import React, { useState, useEffect } from "react";

const AddProduct = ({ onSuccess, isEdit, initialData }) => {
  const [productData, setProductData] = useState({
    title: "",
    price: "",
    category_name: "", 
    author: "",
    publisher: "",
    stock: "",
  });

  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState(null);

  
  useEffect(() => {
    if (isEdit && initialData) {
      setProductData({
        title: initialData.title || "",
        price: initialData.price || "",
        category_name: initialData.category_name || "", 
        author: initialData.author || "",
        publisher: initialData.publisher || "",
        stock: initialData.stock || "",
      });
      
      if (initialData.image_url) {
        setPreview(`http://localhost:5000/images/${initialData.image_url}`);
      }
    }
  }, [isEdit, initialData]);

  const handleChange = (e) => {
    setProductData({ ...productData, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    setImageFile(file);
    if (file) {
      setPreview(URL.createObjectURL(file));
    } else {
      setPreview(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const token = localStorage.getItem("token") || sessionStorage.getItem("token");

    if (!token) {
      showAlert("Sesi login tidak ditemukan. Silakan login kembali.");
      return;
    }

    let payload = new FormData();
    payload.append("title", productData.title);
    payload.append("price", productData.price);
    payload.append("category_name", productData.category_name);
    payload.append("author", productData.author);
    payload.append("publisher", productData.publisher);
    payload.append("stock", productData.stock);

    if (imageFile) {
      payload.append("image_url", imageFile);
    }

    try {
      
      const url = isEdit 
        ? `http://localhost:5000/products/${initialData.id_novel}` 
        : "http://localhost:5000/products";
      
      const method = isEdit ? "PUT" : "POST";

      const response = await fetch(url, {
        method: method,
        headers: {
          "Authorization": `Bearer ${token}`
        },
        body: payload,
      });

      const result = await response.json();

      if (response.ok) {
        showAlert(isEdit ? "Data berhasil diperbarui! ✅" : "Produk berhasil ditambahkan! ✨");
        
        if (!isEdit) {
          // Reset form jika cuma tambah produk
          setProductData({ title: "", price: "", category_name: "", author: "", publisher: "", stock: "" });
          setImageFile(null);
          setPreview(null);
        }
        
        if (onSuccess) onSuccess(); 
      } else {
        showAlert(`Gagal: ${result.message}`);
      }
    } catch (error) {
      console.error("Error Fetch:", error);
      showAlert("Koneksi ke server gagal.");
    }
  };

  const labelStyle = { display: "block", marginBottom: "5px", fontWeight: "bold", color: "#b3004b", textAlign: "left", fontSize: "14px" };
  const inputStyle = { width: "100%", padding: "10px", marginTop: "5px", borderRadius: "5px", border: "1px solid #ff4d94", color: "#333", backgroundColor: "#fff", boxSizing: "border-box" };

  return (
    <div style={{ maxWidth: "450px", margin: "0 auto", padding: "20px", backgroundColor: "#fff0f5", borderRadius: "15px", boxShadow: "0 4px 10px rgba(0,0,0,0.1)" }}>
      <h3 style={{ color: "#ff4d94", marginBottom: "20px", textAlign: "center" }}>
        {isEdit ? "✏️ Edit Koleksi Buku" : "🌸 Form Tambah Koleksi Buku"}
      </h3>
      <form onSubmit={handleSubmit}>
        
        <div style={{ marginBottom: "12px" }}>
          <label style={labelStyle}>Judul Buku:</label>
          <input type="text" name="title" placeholder="Masukkan judul..." value={productData.title} onChange={handleChange} required style={inputStyle} />
        </div>

        <div style={{ display: "flex", gap: "10px", marginBottom: "12px" }}>
          <div style={{ flex: 1 }}>
            <label style={labelStyle}>Penulis:</label>
            <input type="text" name="author" placeholder="Nama penulis..." value={productData.author} onChange={handleChange} required style={inputStyle} />
          </div>
          <div style={{ flex: 1 }}>
            <label style={labelStyle}>Penerbit:</label>
            <input type="text" name="publisher" placeholder="Nama penerbit..." value={productData.publisher} onChange={handleChange} required style={inputStyle} />
          </div>
        </div>

        <div style={{ display: "flex", gap: "10px", marginBottom: "12px" }}>
          <div style={{ flex: 1 }}>
            <label style={labelStyle}>Harga (Rp):</label>
            <input type="number" name="price" placeholder="Harga" value={productData.price} onChange={handleChange} required style={inputStyle} />
          </div>
          <div style={{ flex: 1 }}>
            <label style={labelStyle}>Stok:</label>
            <input type="number" name="stock" placeholder="Jml" value={productData.stock} onChange={handleChange} required style={inputStyle} />
          </div>
        </div>

        <div style={{ marginBottom: "12px" }}>
          <label style={labelStyle}>Kategori Buku:</label>
          <input 
            type="text" 
            name="category_name" 
            placeholder="Contoh: Novel, Horor, Komik..." 
            value={productData.category_name} 
            onChange={handleChange} 
            required 
            style={inputStyle} 
          />
        </div>

        <div style={{ marginBottom: "12px" }}>
          <label style={labelStyle}>Cover Buku {isEdit && "(Kosongkan jika tidak ganti)"}:</label>
          <input type="file" accept="image/*" onChange={handleImageChange} style={{ ...inputStyle, border: "none", backgroundColor: "transparent" }} />
        </div>

        {preview && (
          <div style={{ marginBottom: "15px", textAlign: "center" }}>
            <img src={preview} alt="Preview" style={{ width: "90px", height: "120px", objectFit: "cover", borderRadius: "8px", border: "2px solid #ff4d94" }} />
          </div>
        )}

        <button type="submit" style={{ width: "100%", padding: "12px", backgroundColor: isEdit ? "#ffc107" : "#ff4d94", color: isEdit ? "black" : "white", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: "bold", fontSize: "16px", marginTop: "10px" }}>
          {isEdit ? "Update Data Buku ✅" : "Simpan Buku Baru ✨"}
        </button>
      </form>
    </div>
  );
};

export default AddProduct;