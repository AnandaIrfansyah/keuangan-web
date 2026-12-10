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
    <div className="flex min-h-screen flex-col bg-[#0a0a0a]">
      <header className="sticky top-0 z-10 border-b border-[#262626] bg-[#0a0a0a]/90 backdrop-blur">
        <div className="mx-auto flex max-w-md items-center justify-between px-4 py-3">
          <div>
            <p className="m-0 text-xs text-[#737373]">Selamat datang</p>
            <p className="m-0 font-display text-base font-bold text-[#fafafa]">
              {user.name}
            </p>
          </div>

          <button
            onClick={logout}
            className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-[#a1a1a1] transition hover:bg-[#1c1c1c] hover:text-[#fafafa]"
          >
            <LogOut size={18} />
            Keluar
          </button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-md flex-1 px-4 pt-4 pb-28">
        <Outlet />
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-10 border-t border-[#262626] bg-[#0a0a0a]/95 backdrop-blur pb-[env(safe-area-inset-bottom)]">
        <div className="mx-auto flex max-w-md">
          {MENU.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `relative flex flex-1 flex-col items-center gap-1 py-2.5 text-xs font-semibold transition-colors ${
                  isActive ? "text-[#f59e0b]" : "text-[#737373] hover:text-[#a1a1a1]"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span className="absolute top-0 left-1/2 h-[2px] w-8 -translate-x-1/2 rounded-b-full bg-[#f59e0b]" />
                  )}
                  <Icon size={22} />
                  {label}
                </>
              )}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}