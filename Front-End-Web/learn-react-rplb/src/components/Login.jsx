import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

function Login() {
  const [username, setUser] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError(""); // Reset error setiap mencoba
    
    try {
      const response = await axios.post("http://localhost:5000/auth/login", {
        username,
        password,
      });

      if (response.data.token) {
        // SIMPAN DATA KE SESSION (Penting agar App.js bisa baca)
        sessionStorage.setItem("token", response.data.token);
        sessionStorage.setItem("role", response.data.role);
        sessionStorage.setItem("username", response.data.username);

        alert(`Login Berhasil! Selamat datang ${response.data.username}`);
        
        // PINDAH KE HALAMAN DASHBOARD (RUTE UTAMA)
        navigate("/"); 
      }
    } catch (err) {
      if (err.response) {
        setError(err.response.data.message || "Username/Password Salah");
      } else {
        setError("Koneksi server gagal. Pastikan Backend jalan di port 5000.");
      }
    }
  };

  return (
    <div className="card"> {/* Pakai class card punyamu agar desain tetap cantik */}
      <h2>🔐 Login Petugas</h2>
      <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <input
          type="text"
          placeholder="Username"
          value={username}
          onChange={(e) => setUser(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <button type="submit">Masuk</button>
      </form>
      {error && <p style={{ color: "red", marginTop: "10px" }}>{error}</p>}
      <p className="back" onClick={() => navigate("/")} style={{ cursor: 'pointer' }}>← Kembali</p>
    </div>
  );
}

export default Login;