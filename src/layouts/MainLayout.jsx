import { NavLink, Outlet } from "react-router-dom";
import { ArrowLeftRight, House, LogOut, Tags, Wallet } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const MENU = [
  { to: "/", label: "Beranda", icon: House, end: true },
  { to: "/transaksi", label: "Transaksi", icon: ArrowLeftRight },
  { to: "/kategori", label: "Kategori", icon: Tags },
  { to: "/dompet", label: "Dompet", icon: Wallet },
];

export default function MainLayout() {
  const { user, logout } = useAuth();

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-md items-center justify-between px-4 py-3">
          <div>
            <p className="m-0 text-xs text-slate-500">Selamat datang</p>
            <p className="m-0 text-base font-bold text-slate-900">{user.name}</p>
          </div>

          <button
            onClick={logout}
            className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
          >
            <LogOut size={18} />
            Keluar
          </button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-md flex-1 px-4 pt-4 pb-28">
        <Outlet />
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-10 border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)]">
        <div className="mx-auto flex max-w-md">
          {MENU.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex flex-1 flex-col items-center gap-1 py-2.5 text-xs font-semibold ${
                  isActive ? "text-brand" : "text-slate-400"
                }`
              }
            >
              <Icon size={22} />
              {label}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}