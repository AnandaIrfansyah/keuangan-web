import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function MainLayout() {
  const { logout } = useAuth();

  return (
    <div className="app">
      <header className="app-header">
        <span className="app-title">Catatan Uang</span>
        <button className="link-btn" onClick={logout}>
          Keluar
        </button>
      </header>

      <main className="app-content">
        <Outlet />
      </main>

            <nav className="bottom-nav">
        <NavLink to="/" end>
          Beranda
        </NavLink>
        <NavLink to="/transaksi">Transaksi</NavLink>
        <NavLink to="/kategori">Kategori</NavLink>
        <NavLink to="/dompet">Dompet</NavLink>
      </nav>
    </div>
  );
}