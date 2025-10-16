import React, { useEffect, useMemo, useState } from "react";
import logo from "./assets/icon.png"; 
import "./styles/dashboard.css"; 

const storageKey = "manajemen_produk_v1";

const loadData = () => {
  try {
    const raw = localStorage.getItem(storageKey);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

const saveData = (arr) => localStorage.setItem(storageKey, JSON.stringify(arr));

const sampleProducts = () => [
  { id: 1, nama: "Kopi Arabika 250gr", harga: 45000, stok: 120 },
  { id: 2, nama: "Teh Hijau Premium", harga: 30000, stok: 80 },
  { id: 3, nama: "Coklat Batangan 70%", harga: 25000, stok: 40 },
];

export default function App() {
  const [view, setView] = useState("dashboard");
  const [products, setProducts] = useState(() => {
    const data = loadData();
    return data.length ? data : sampleProducts();
  });
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState({ field: "id", dir: "desc" });
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [theme, setTheme] = useState(() => localStorage.getItem("theme") || "light");

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  useEffect(() => saveData(products), [products]);

  const stats = useMemo(() => {
    const total = products.length;
    const totalStok = products.reduce((s, p) => s + Number(p.stok), 0);
    const lowStock = products.filter((p) => Number(p.stok) <= 10).length;
    return { total, totalStok, lowStock };
  }, [products]);

  const filtered = useMemo(() => {
    let arr = products.filter((p) =>
      p.nama.toLowerCase().includes(query.toLowerCase())
    );
    const { field, dir } = sortBy;
    arr = arr.sort((a, b) => {
      if (a[field] < b[field]) return dir === "asc" ? -1 : 1;
      if (a[field] > b[field]) return dir === "asc" ? 1 : -1;
      return 0;
    });
    return arr;
  }, [products, query, sortBy]);

  const openAdd = () => {
    setEditing(null);
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setEditing(p);
    setModalOpen(true);
  };

  const remove = (id) => {
    if (!confirm("Hapus produk ini?")) return;
    setProducts((prev) => prev.filter((x) => x.id !== id));
  };

  const onSave = (data) => {
    if (editing) {
      setProducts((prev) =>
        prev.map((p) => (p.id === editing.id ? { ...p, ...data } : p))
      );
    } else {
      const id = Date.now();
      setProducts((prev) => [{ id, ...data }, ...prev]);
    }
    setModalOpen(false);
  };

  return (
    <div className="app-shell">
      {/* SIDEBAR */}
      <aside className="sidebar">
        <div className="brand">
          <img src={logo} alt="Logo" className="brand-logo" />
          <div>
            <div className="brand-title">Manajemen Produk</div>
            <div className="small">Admin Dashboard</div>
          </div>
        </div>

        <nav className="nav">
          <button
            className={view === "dashboard" ? "active" : ""}
            onClick={() => setView("dashboard")}
          >
            Dashboard
          </button>
          <button
            className={view === "produk" ? "active" : ""}
            onClick={() => setView("produk")}
          >
            Produk
          </button>
          
        </nav>

        <div className="theme-section">
          <div className="small">Tema</div>
          <div className="theme-buttons">
            <button
              className={theme === "light" ? "btn primary" : "btn ghost"}
              onClick={() => setTheme("light")}
            >
              ☀️
            </button>
            <button
              className={theme === "dark" ? "btn primary" : "btn ghost"}
              onClick={() => setTheme("dark")}
            >
              🌙
            </button>
          </div>
        </div>

        <div className="quick-actions">
          <div className="small">Aksi Cepat</div>
          <button className="btn primary" onClick={openAdd}>
            + Tambah Produk
          </button>
        </div>
      </aside>

      {/* MAIN */}
      <main className="main">
        <div className="header">
          <input
            className="search"
            placeholder="Cari produk..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <div className="stats">
            <div className="pill blue">Total Produk: {stats.total}</div>
            <div className="pill green">Total Stok: {stats.totalStok}</div>
            <div
              className={`pill ${
                stats.lowStock > 0 ? "red" : "gray"
              }`}
            >
              Low Stock: {stats.lowStock}
            </div>
          </div>
        </div>

        {view === "dashboard" && (
          <>
            <div className="card-grid">
              <div className="card blue">
                <h3>Total Produk</h3>
                <p>{stats.total}</p>
              </div>
              <div className="card green">
                <h3>Total Stok</h3>
                <p>{stats.totalStok}</p>
              </div>
              <div
                className={`card ${
                  stats.lowStock > 0 ? "red" : "gray"
                }`}
              >
                <h3>Produk Low Stock</h3>
                <p>{stats.lowStock}</p>
              </div>
            </div>

            <div className="table-card">
              <h3>Ringkasan Produk</h3>
              <table className="table">
                <thead>
                  <tr>
                    <th>Nama</th>
                    <th>Harga</th>
                    <th>Stok</th>
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan="4" className="empty">
                        Tidak ada produk
                      </td>
                    </tr>
                  ) : (
                    filtered.map((p) => (
                      <tr key={p.id}>
                        <td>{p.nama}</td>
                        <td>Rp {Number(p.harga).toLocaleString()}</td>
                        <td>{p.stok}</td>
                        <td>
                          <div className="row-actions">
                            <button className="btn" onClick={() => openEdit(p)}>
                              Edit
                            </button>
                            <button
                              className="btn danger"
                              onClick={() => remove(p.id)}
                            >
                              Hapus
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}

        {view === "produk" && (
          <div className="table-card">
            <div className="table-header">
              <h3>Daftar Produk</h3>
              <button className="btn primary" onClick={openAdd}>
                + Tambah
              </button>
            </div>
            <table className="table">
              <thead>
                <tr>
                  <th>Nama</th>
                  <th>Harga</th>
                  <th>Stok</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((p) => (
                  <tr key={p.id}>
                    <td>{p.nama}</td>
                    <td>Rp {Number(p.harga).toLocaleString()}</td>
                    <td>{p.stok}</td>
                    <td>
                      <div className="row-actions">
                        <button className="btn" onClick={() => openEdit(p)}>
                          Edit
                        </button>
                        <button
                          className="btn danger"
                          onClick={() => remove(p.id)}
                        >
                          Hapus
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}


        {modalOpen && (
          <Modal
            onClose={() => setModalOpen(false)}
            onSave={onSave}
            editing={editing}
          />
        )}
      </main>
    </div>
  );
}

function Modal({ onClose, onSave, editing }) {
  const [nama, setNama] = useState(editing ? editing.nama : "");
  const [harga, setHarga] = useState(editing ? editing.harga : "");
  const [stok, setStok] = useState(editing ? editing.stok : "");

  const submit = () => {
    if (!nama || !harga || !stok) return alert("Lengkapi semua field");
    onSave({ nama, harga: Number(harga), stok: Number(stok) });
  };

  return (
    <div className="modal-backdrop">
      <div className="modal">
        <h3>{editing ? "Edit Produk" : "Tambah Produk"}</h3>
        <input
          placeholder="Nama Produk"
          value={nama}
          onChange={(e) => setNama(e.target.value)}
        />
        <input
          placeholder="Harga"
          type="number"
          value={harga}
          onChange={(e) => setHarga(e.target.value)}
        />
        <input
          placeholder="Stok"
          type="number"
          value={stok}
          onChange={(e) => setStok(e.target.value)}
        />
        <div className="modal-actions">
          <button className="btn ghost" onClick={onClose}>
            Batal
          </button>
          <button className="btn primary" onClick={submit}>
            {editing ? "Simpan" : "Tambah"}
          </button>
        </div>
      </div>
    </div>
  );
}
