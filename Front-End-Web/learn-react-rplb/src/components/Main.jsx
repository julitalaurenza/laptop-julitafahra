import { useState } from 'react'

function Main() {
  const [isLogin, setIsLogin] = useState(false)

  return (
    <main className="main">
      {!isLogin ? (
        <>
          <section className="about">
            <h2>Tentang Project</h2>
            <p>
              Project ini merupakan aplikasi <b>Toko Buku</b> yang dibuat pada
              semester sebelumnya. Aplikasi ini digunakan untuk mengelola
              penjualan buku, data pelanggan, dan transaksi pembelian.
            </p>

            <p>
              Tujuan pembuatan aplikasi ini adalah untuk melatih penerapan
              konsep pemrograman web dan React dalam membangun aplikasi nyata.
            </p>

            <button onClick={() => setIsLogin(true)}>
              Masuk ke Login
            </button>
          </section>
        </>
      ) : (
        <>
          <section className="login">
            <h2>Login</h2>

            <input type="text" placeholder="Username" />
            <input type="password" placeholder="Password" />

            <button>Login</button>

            <p className="back" onClick={() => setIsLogin(false)}>
              ← Kembali ke halaman awal
            </p>
          </section>
        </>
      )}
    </main>
  )
}

export default Main