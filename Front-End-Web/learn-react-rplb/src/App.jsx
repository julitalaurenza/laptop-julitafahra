import { useState, useEffect } from 'react'
import './App.css'
import ProductCard from './components/ProductCard'
import AddProduct from './components/AddProduct'; 
import { Routes, Route, Navigate, useNavigate } from "react-router-dom"; 
import axios from 'axios'; 

function App() {

// 1. Ini untuk menyimpan status apakah pop-up muncul atau tidak
  const [showModal, setShowModal] = useState(false);
  const [modalMessage, setModalMessage] = useState("");
  const [modalType, setModalType] = useState("success");

  
  const showAlert = (message, type = "success") => {
    setModalMessage(message);
    setModalType(type);
    setShowModal(true);
    // Biar hilang sendiri setelah 3 detik
    setTimeout(() => setShowModal(false), 3000);
  };

const [regUsername, setRegUsername] = useState("");
const [regPassword, setRegPassword] = useState("");
const [regRole, setRegRole] = useState("kasir"); // Default sebagai kasir

  const navigate = useNavigate();
  const [page, setPage] = useState('home');
  const [cart, setCart] = useState([]);

  const [selectedProduct, setSelectedProduct] = useState(null); 
  const [userRole, setUserRole] = useState(sessionStorage.getItem("role") || "");
  
  const [dbNovels, setDbNovels] = useState([]); 

  const [usernameInput, setUsernameInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [loading, setLoading] = useState(false);

  
  const [customerName, setCustomerName] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('');
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentStatus, setPaymentStatus] = useState('');
  const [orderId, setOrderId] = useState(null);
  const [orderDate, setOrderDate] = useState('');

  
  const fetchNovels = async () => {
    try {
      const token = sessionStorage.getItem("token"); 
      const response = await axios.get("http://localhost:5000/products", {
        headers: {
          Authorization: `Bearer ${token}` 
        }
      });

      setDbNovels(response.data);
      console.log("Data berhasil ditarik oleh Kasir!");
    } catch (error) {
      console.error("Gagal ambil data:", error.response?.data?.message || error.message);
      
    }
  };

  
  useEffect(() => {
    if (page === 'catalog') {
      fetchNovels();
    }
  }, [page]);

  // --- FUNGSI LOGIN DATABASE (VERSI ANTI-UNDEFINED) ---
  const handleLoginDatabase = async () => {
    if (!usernameInput || !passwordInput) {
      showAlertt("Harap isi username dan password!");
      return;
    }
    setLoading(true);
    try {
      const response = await axios.post("http://localhost:5000/auth/login", {
        username: usernameInput,
        password: passwordInput,
      });

      if (response.data && response.data.token) {
        // 1. Simpan Token & Username
        sessionStorage.setItem("token", response.data.token);
        sessionStorage.setItem("username", usernameInput);

        // 2. DETEKSI ROLE (Mencegah Undefined)
        // Kita cek semua kemungkinan nama variabel dari backend kamu
        const roleRaw = response.data.role || response.data.Role || response.data.user_role || "guest";
        const roleClean = String(roleRaw).toLowerCase().trim();
        
        sessionStorage.setItem("role", roleClean); 
        setUserRole(roleClean); // Pasang ke state

        showAlert(`Selamat Datang, ${usernameInput}! Anda masuk sebagai ${roleClean} ✨`);
        
        setPage('catalog'); 
      } else {
        showAlert("Login gagal! Data tidak valid dari server.");
      }
    } catch (error) {
      console.error("Detail Error:", error.response?.data || error.message);
      showAlert("Login gagal! Cek kembali Username/Password.");
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
  if (!regUsername || !regPassword) {
    showAlert("Username dan Password tidak boleh kosong!");
    return;
  }
  setLoading(true);
  try {
    const response = await axios.post("http://localhost:5000/auth/register", {
      username: regUsername,
      password: regPassword,
      role: regRole, // Kirim role (admin/kasir)
      fullname: regUsername
    });

    showAlert("Pendaftaran Berhasil! 🎉 Silakan Login.");
    setPage('login'); // Lempar ke halaman login setelah sukses
    // Kosongkan inputan
    setRegUsername("");
    setRegPassword("");
  } catch (error) {
    console.error(error);
    showAlert("Gagal daftar: " + (error.response?.data?.message || "Terjadi kesalahan"));
  } finally {
    setLoading(false);
  }
};

  // --- LOGIKA KERANJANG ---
  const addToCart = (product) => {
    setCart((prev) => {
      const existingIndex = prev.findIndex((item) => item.title === product.title)
      if (existingIndex !== -1) {
        const updated = [...prev];
        updated[existingIndex].quantity += 1;
        return updated;
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const increaseQuantity = (index) => {
    const updated = [...cart];
    updated[index].quantity += 1;
    setCart(updated);
  };

  const decreaseQuantity = (index) => {
    const updated = [...cart];
    if (updated[index].quantity > 1) {
      updated[index].quantity -= 1;
      setCart(updated);
    } else {
      setCart(cart.filter((_, i) => i !== index));
    }
  };

  const getTotalPrice = () => {
    return cart.reduce((total, item) => {
      const priceString = String(item.price);
      const numericPrice = Number(priceString.replace(/[^0-9]/g, ''));
      return total + (isNaN(numericPrice) ? 0 : numericPrice * (item.quantity || 1));
    }, 0);
  };

  // --- FUNGSI BAYAR ---
  const handlePayment = () => {
    const total = getTotalPrice();
    if (!customerName || !paymentMethod) {
      showAlert("Mohon isi Nama dan Metode Pembayaran");
      return;
    }
    if (Number(paymentAmount) >= total) {
      setOrderId(Date.now());
      setOrderDate(new Date().toLocaleString('id-ID'));
      setPaymentStatus(`✅ Pembayaran Berhasil`);
      setPage('success');
    } else {
      setPaymentStatus(`❌ Uang kurang. Total Rp${total.toLocaleString('id-ID')}`);
    }
  };

  // --- FUNGSI HAPUS PRODUK (KHUSUS ADMIN) ---
  const handleDelete = async (id_novel) => {
    const confirmDelete = window.confirm("Apakah Anda yakin ingin menghapus buku ini?");
    if (!confirmDelete) return;

    try {
      const token = sessionStorage.getItem("token");
      await axios.delete(`http://localhost:5000/products/${id_novel}`, {
        headers: {
          Authorization: `Bearer ${token}` 
        }
      });

      showAlert("Buku berhasil dihapus! 🗑️");
      fetchNovels(); // Ambil data terbaru agar tampilan update
    } catch (error) {
      console.error("Gagal hapus:", error);
      showAlert("Gagal menghapus produk. Cek koneksi atau izin admin.");
    }
  };
  
  return (
    <>
    <Routes>
      <Route path="/" element={
        <div className="app-container">
          <span className="flower flower-1">🌸</span>
          <span className="flower flower-2">🌷</span>
          <span className="flower flower-3">🌺</span>
          <span className="flower flower-4">🌸</span>

          <header className="header">
            <h1>📚 BADDIE BOOK STORE</h1>
            <p>Role Kamu: {userRole}</p>
            <p className="subtitle">Aplikasi Penjualan Buku Berbasis React</p>
            {/* TAMBAHKAN KODE DI BAWAH INI */}
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', marginTop: '10px' }}>
{page === 'catalog' && (
  <button 
    onClick={() => setPage('add-product')} 
    style={{ backgroundColor: '#28a745', color: 'white', padding: '10px', borderRadius: '5px', cursor: 'pointer' }}
  >
    + Tambah Buku
  </button>
)}
          </div>
  

            <button onClick={() => setPage('cart')}>🛒 Keranjang ({cart.length})</button>
          </header>

          <main className="main">
            {/* 1. HOME */}
            {page === 'home' && (
              <div className="card home-card">
                <div className="icon-area home-icon">
                  <div className="icon big">🛒</div>
                  <div className="icon big">📖</div>
                </div>
                <div className="info home-info">
                  <h2>Read smart. Look baddie. 💅📖</h2>
                  <p className="desc">Tempat terbaik untuk menemukan buku favoritmu!</p>
                  <button onClick={() => setPage('login')}>Masuk ke Halaman Login</button>
                </div>
              </div>
            )}

            {/* 2. LOGIN (DATABASE) */}
            {page === 'login' && (
              <div className="card">
                <div className="icon-area"><div className="icon">🔐📘</div></div>
                <div className="info">
                  <h2>Login Petugas</h2>
                  <input 
                    type="text" 
                    placeholder="Username" 
                    value={usernameInput}
                    onChange={(e) => setUsernameInput(e.target.value)} 
                  />
                  <input 
                    type="password" 
                    placeholder="Password" 
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)} 
                  />
                  <button onClick={handleLoginDatabase} disabled={loading}>
                    {loading ? "Menghubungkan..." : "Login"}
                  </button>

                  <p style={{ marginTop: '15px', fontSize: '14px', color: '#666' }}>
        Belum punya akun? <span 
          onClick={() => setPage('register')} 
          style={{ color: '#ff4d94', cursor: 'pointer', fontWeight: 'bold', textDecoration: 'underline' }}
        >
          Daftar Disini
        </span>
      </p>
      {/* ---------------------------------- */}
      
                  <p className="back" onClick={() => setPage('home')} style={{cursor: 'pointer'}}>← Kembali</p>
                </div>

                
              </div>
            )}

{/* --- HALAMAN REGISTER --- */}
{page === 'register' && (
  <div className="card">
    <div className="icon-area"><div className="icon">📝✨</div></div>
    <div className="info">
      <h2>Daftar Akun Baru</h2>
      <p style={{fontSize: '12px', color: '#666'}}>Buat akun untuk akses toko buku</p>
      
      <input 
        type="text" 
        placeholder="Username Baru" 
        value={regUsername}
        onChange={(e) => setRegUsername(e.target.value)} 
      />
      <input 
        type="password" 
        placeholder="Password Baru" 
        value={regPassword}
        onChange={(e) => setRegPassword(e.target.value)} 
      />
      
      <select 
        value={regRole} 
        onChange={(e) => setRegRole(e.target.value)}
        style={{ width: '100%', padding: '10px', marginBottom: '15px', borderRadius: '8px', border: '1px solid #ddd' }}
      >
        <option value="kasir">Kasir (Staff)</option>
        <option value="admin">Admin (Owner)</option>
      </select>

      <button onClick={handleRegister} disabled={loading} style={{backgroundColor: '#ff4d94'}}>
        {loading ? "Mendaftarkan..." : "Daftar Sekarang"}
      </button>
      
      <p className="back" onClick={() => setPage('login')} style={{cursor: 'pointer', marginTop: '10px'}}>
        Sudah punya akun? <b>Login di sini</b>
      </p>
    </div>
  </div>
)}
            
{/* 3. KATALOG (DATA BUKU) */}
{page === 'catalog' && (
  <div style={{ width: '100%' }}>
    <div className="catalog">
      {dbNovels.map((novel) => {
        const rawPath = novel.image_url || "";
        const cleanFileName = rawPath.replace('/images/', '');
        const finalImageUrl = `http://localhost:5000/images/${cleanFileName}`;

        return (
          <div key={novel.id_novel} className="product-item" style={{ position: 'relative', display: 'inline-block' }}>
            
            {/* TAMPILAN BUKU */}
            <ProductCard 
              title={novel.title} 
              author={novel.author} 
              stock={novel.stock}
              publisher={novel.publisher}
              price={Number(novel.price)} 
              image={finalImageUrl}
              onAdd={() => addToCart({
                title: novel.title, 
                price: Number(novel.price), 
                image: finalImageUrl
              })} 
            />

            {/* TOMBOL ADMIN (HANYA MUNCUL JIKA ROLE ADALAH ADMIN) */}
            {userRole?.toLowerCase() === 'admin' && (
              <div style={{ 
                position: 'absolute', 
                top: '10px', 
                left: '10px', 
                display: 'flex', 
                flexDirection: 'column', 
                gap: '5px', 
                zIndex: 100 
              }}>
                <button 
                  onClick={() => { setSelectedProduct(novel); setPage('edit-product'); }}
                  style={{ backgroundColor: '#ffc107', color: 'black', border: '1px solid white', borderRadius: '5px', padding: '5px 10px', cursor: 'pointer', fontWeight: 'bold', fontSize: '12px' }}
                >
                  ✏️ Edit
                </button>
                <button 
                  onClick={() => handleDelete(novel.id_novel)}
                  style={{ backgroundColor: '#dc3545', color: 'white', border: '1px solid white', borderRadius: '5px', padding: '5px 10px', cursor: 'pointer', fontWeight: 'bold', fontSize: '12px' }}
                >
                  🗑️ Hapus
                </button>
              </div>
            )}
          </div>
        );
      })}
    </div> 

    <div style={{ textAlign: 'center', marginTop: '20px' }}>
      <button onClick={() => {sessionStorage.clear(); setPage('home')}}>Logout</button>
    </div>
  </div>
)}

{/* --- HALAMAN TAMBAH PRODUK --- */}
{page === 'add-product' && (
  <div className="card">
    <div className="info">
      <h2 style={{ color: '#ff4d94' }}>➕ Tambah Koleksi Buku</h2>
      
      {/* INI YANG BARU KAMU GANTI */}
      <AddProduct onSuccess={() => { fetchNovels(); setPage('catalog'); }} />
      
      <p className="back" onClick={() => setPage('catalog')} style={{ cursor: 'pointer', marginTop: '20px' }}>
        ← Batal
      </p>
    </div>
  </div>
)}

{page === 'edit-product' && (
  <div className="card">
    <div className="info">
      <h2 style={{ color: '#ffc107' }}>✏️ Edit Informasi Buku</h2>
      <AddProduct 
        isEdit={true} 
        initialData={selectedProduct} 
        onSuccess={() => { fetchNovels(); setPage('catalog'); }} 
      />
      <p className="back" onClick={() => setPage('catalog')} style={{ cursor: 'pointer', marginTop: '20px' }}>
        ← Batal
      </p>
    </div>
  </div>
)}

            {/* 4. CART */}
{page === 'cart' && (
  <div className="card cart-card" style={{ maxWidth: '600px', margin: '0 auto', background: '#ffffff' }}>
    <h2 style={{ color: '#b3004b', marginBottom: '20px' }}>🛒 Keranjang Belanja</h2>
    {cart.length === 0 ? (
      <div style={{ padding: '40px 0' }}>
        <p style={{ fontSize: '18px', color: '#000000' }}>Keranjangmu masih kosong nih... 🌸</p>
        <button onClick={() => setPage('catalog')} style={{ marginTop: '20px' }}>Mulai Belanja</button>
      </div>
    ) : (
      <>
        <div className="cart-table-container">
          <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '20px' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #ffe6f2', textAlign: 'left' }}>
                <th style={{ padding: '10px', color: '#000000' }}>Buku</th>
                <th style={{ padding: '10px', color: '#000000' }}>Jumlah</th>
                <th style={{ padding: '10px', textAlign: 'right', color: '#000000' }}>Subtotal</th>
              </tr>
            </thead>
            <tbody>
              {cart.map((item, index) => {
                const itemPrice = Number(String(item.price).replace(/[^0-9]/g, ''));
                return (
                  <tr key={index} style={{ borderBottom: '1px solid #fff0f5' }}>
                    <td style={{ padding: '10px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <img src={item.image} alt={item.title} style={{ width: '45px', height: '60px', borderRadius: '5px', objectFit: 'cover', boxShadow: '0 2px 5px rgba(0,0,0,0.1)' }} />
                      {/* PAKSA WARNA HITAM DISINI */}
                      <span style={{ fontWeight: 'bold', fontSize: '14px', color: '#000000' }}>{item.title}</span>
                    </td>
                    <td style={{ padding: '10px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <button className="qty-btn" onClick={() => decreaseQuantity(index)} style={{ padding: '2px 8px', borderRadius: '5px', backgroundColor: '#eee', color: '#333' }}>-</button>
                        {/* PAKSA WARNA HITAM DISINI */}
                        <span style={{ fontWeight: 'bold', color: '#000000' }}>{item.quantity}</span>
                        <button className="qty-btn" onClick={() => increaseQuantity(index)} style={{ padding: '2px 8px', borderRadius: '5px', backgroundColor: '#eee', color: '#333' }}>+</button>
                      </div>
                    </td>
                    <td style={{ padding: '10px', textAlign: 'right', fontWeight: 'bold', color: '#b3004b' }}>
                      Rp{(itemPrice * item.quantity).toLocaleString('id-ID')}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        
        <div className="cart-summary" style={{ backgroundColor: '#fff9fb', padding: '15px', borderRadius: '10px', border: '1px solid #ffe6f2' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
            {/* PAKSA WARNA HITAM DISINI */}
            <span style={{ color: '#000000', fontWeight: '500' }}>Total Barang:</span>
            <span style={{ color: '#000000', fontWeight: 'bold' }}>{cart.reduce((sum, item) => sum + item.quantity, 0)} Pcs</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.2rem', fontWeight: 'bold', color: '#b3004b' }}>
            <span>Total Bayar:</span>
            <span>Rp{getTotalPrice().toLocaleString('id-ID')}</span>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
          <button onClick={() => setPage('catalog')} style={{ flex: 1, backgroundColor: '#ccc', color: '#000' }}>🏠 Kembali</button>
          <button onClick={() => setPage('checkout')} style={{ flex: 2, backgroundColor: '#ff4d94', color: '#fff', fontSize: '16px' }}>💳 Lanjut Checkout</button>
        </div>
      </>
    )}
  </div>
)}

            {/* 5. CHECKOUT */}
            {page === 'checkout' && (
  <div className="card checkout-card" style={{ maxWidth: '500px', margin: '0 auto' }}>
    <h2 style={{ color: '#ff4d94' }}>🧾 Checkout</h2>
    <p style={{ fontSize: '14px', color: '#666', marginBottom: '20px' }}>Selesaikan pembayaranmu untuk mendapatkan buku impian!</p>
    
    <div style={{ textAlign: 'left', marginBottom: '20px' }}>
      <label style={{ fontSize: '12px', fontWeight: 'bold', color: '#ff4d94' }}>NAMA LENGKAP</label>
      <input 
        style={{ width: '100%', padding: '12px', marginBottom: '15px', borderRadius: '8px', border: '1px solid #ddd' }} 
        placeholder="Masukkan nama penerima..." 
        value={customerName} 
        onChange={(e) => setCustomerName(e.target.value)} 
      />

      <label style={{ fontSize: '12px', fontWeight: 'bold', color: '#ff4d94' }}>ALAMAT PENGIRIMAN</label>
      <textarea 
        style={{ width: '100%', padding: '12px', marginBottom: '15px', borderRadius: '8px', border: '1px solid #ddd', minHeight: '80px' }} 
        placeholder="Masukkan alamat lengkap..." 
        value={customerAddress} 
        onChange={(e) => setCustomerAddress(e.target.value)} 
      />

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
        <div>
          <label style={{ fontSize: '12px', fontWeight: 'bold', color: '#ff4d94' }}>METODE</label>
          <select 
            style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ddd' }}
            value={paymentMethod} 
            onChange={(e) => setPaymentMethod(e.target.value)}
          >
            <option value="">Pilih...</option>
            <option value="Dana">Dana 📲</option>
            <option value="Tunai">Tunai 💵</option>
            <option value="ShopeePay">ShopeePay 🧡</option>
          </select>
        </div>
        <div>
          <label style={{ fontSize: '12px', fontWeight: 'bold', color: '#ff4d94' }}>NOMINAL UANG</label>
          <input 
            type="number" 
            style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ddd' }} 
            placeholder="Rp 0" 
            value={paymentAmount} 
            onChange={(e) => setPaymentAmount(e.target.value)} 
          />
        </div>
      </div>
    </div>

    <div style={{ borderTop: '2px dashed #ffe6f2', paddingTop: '15px', marginTop: '10px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', fontSize: '18px' }}>
        <span>Total Tagihan:</span>
        <span style={{ color: '#ff4d94' }}>Rp{getTotalPrice().toLocaleString('id-ID')}</span>
      </div>
    </div>

    {paymentStatus && (
      <div style={{ 
        marginTop: '15px', 
        padding: '10px', 
        borderRadius: '8px', 
        backgroundColor: paymentStatus.includes('✅') ? '#e6fffa' : '#fff5f5',
        color: paymentStatus.includes('✅') ? '#2d3748' : '#e53e3e',
        fontSize: '14px',
        fontWeight: '500'
      }}>
        {paymentStatus}
      </div>
    )}

    <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
      <button onClick={() => setPage('cart')} style={{ flex: 1, backgroundColor: '#eee', color: '#333' }}>Batal</button>
      <button onClick={handlePayment} style={{ flex: 2, backgroundColor: '#4caf50', color: 'white' }}>Konfirmasi Bayar 🚀</button>
    </div>
  </div>
)}
            {/* 6. SUKSES (NOTA) */}
            {page === 'success' && (
              <div className="card">
                <h2 style={{color: 'green'}}>🎉 Transaksi Berhasil!</h2>
                <div className="nota" style={{textAlign: 'left', border: '1px dashed #ccc', padding: '15px', borderRadius: '8px', backgroundColor: '#f9f9f9'}}>
                  <p><strong>No. Order:</strong> {orderId}</p>
                  <p><strong>Tanggal:</strong> {orderDate}</p>
                  <p><strong>Nama:</strong> {customerName}</p>
                  <hr />
                  {cart.map((item, idx) => (
                    <p key={idx} style={{fontSize: '14px'}}>{item.title} x {item.quantity}</p>
                  ))}
                  <hr />
                  <p><strong>Total:</strong> Rp{getTotalPrice().toLocaleString('id-ID')}</p>
                  <p><strong>Bayar:</strong> Rp{Number(paymentAmount).toLocaleString('id-ID')}</p>
                  <p><strong>Kembalian:</strong> Rp{(Number(paymentAmount) - getTotalPrice()).toLocaleString('id-ID')}</p>
                </div>
                <button style={{marginTop: '15px'}} onClick={() => {setCart([]); setPage('catalog')}}>Belanja Lagi</button>
              </div>
            )}
          </main>
          <footer className="footer">© 2026 | Project Toko Buku | Julita Fahra</footer>
        </div>
      } />
    </Routes>
    {showModal && (
      <div style={{
        position: 'fixed', top: '20px', right: '20px', zIndex: 9999,
        backgroundColor: modalType === 'success' ? '#2ecc71' : '#e74c3c',
        color: 'white', padding: '16px 24px', borderRadius: '12px',
        boxShadow: '0 8px 20px rgba(0,0,0,0.2)', display: 'flex',
        alignItems: 'center', gap: '12px', fontWeight: '600',
        animation: 'munculDariKanan 0.4s ease-out'
      }}>
        <span>{modalType === 'success' ? '✅' : '⚠️'}</span>
        {modalMessage}
      </div>
    )}

    <style>{`
      @keyframes munculDariKanan {
        from { transform: translateX(120%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
      }
    `}</style>

    </>
  );
}

export default App;