import { useState } from "react";
import { Navigate } from "react-router-dom";
import { ArrowRight, Lock, Mail, Wallet } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { user, login } = useAuth();

  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await login(form.email, form.password);
    } catch (err) {
      setError(err.response?.data?.message || "Tidak dapat terhubung ke server");
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-[#262626] bg-[#0a0a0a] py-3.5 pr-3.5 pl-11 text-base text-[#fafafa] placeholder-[#737373] outline-none transition focus:border-[#f59e0b] focus:ring-2 focus:ring-[#f59e0b]/30";

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-[#0a0a0a] px-5">
      {/* ===== ZONA ATAS: Branding ===== */}
      <div className="relative z-10 flex flex-1 flex-col items-center justify-center pt-16 pb-8">
        <div className="mb-6 flex h-[72px] w-[72px] items-center justify-center rounded-[20px] bg-[#f59e0b] text-[#0a0a0a] shadow-lg">
          <Wallet size={34} strokeWidth={2.5} />
        </div>
        <h1 className="m-0 font-display text-3xl font-bold tracking-tight text-[#fafafa]">
          Catatan Uang
        </h1>
        <p className="m-0 mt-2 max-w-[240px] text-center text-sm text-[#a1a1a1]">
          Catat pemasukan dan pengeluaranmu dengan rapi
        </p>
      </div>

      {/* ===== ZONA BAWAH: Card Form ===== */}
      <div className="relative z-10 mx-auto w-full max-w-sm pb-8">
        <div className="rounded-2xl border border-[#262626] bg-[#141414] p-6 shadow-xl">
          {error && (
            <div className="mb-5 rounded-lg bg-[#ef4444]/10 px-3 py-2.5 text-sm text-[#ef4444]">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className="mb-1.5 block text-sm font-semibold text-[#a1a1a1]"
              >
                Email
              </label>
              <div className="relative">
                <Mail
                  size={18}
                  className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#737373]"
                />
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={form.email}
                  onChange={handleChange}
                  className={inputClass}
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="password"
                className="mb-1.5 block text-sm font-semibold text-[#a1a1a1]"
              >
                Password
              </label>
              <div className="relative">
                <Lock
                  size={18}
                  className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#737373]"
                />
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  value={form.password}
                  onChange={handleChange}
                  className={inputClass}
                  required
                />
              </div>
            </div>

            {/* Tombol Masuk */}
            <button
              type="submit"
              disabled={submitting}
              className="group mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-[#f59e0b] py-3.5 text-base font-bold text-[#0a0a0a] transition hover:bg-[#d97706] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                "Memproses..."
              ) : (
                <>
                  Masuk
                  <ArrowRight
                    size={18}
                    strokeWidth={2.5}
                    className="transition-transform group-hover:translate-x-0.5"
                  />
                </>
              )}
            </button>
          </form>
        </div>

        <p className="mt-6 text-center text-xs text-[#737373]">
          © {new Date().getFullYear()} Catatan Uang
        </p>
      </div>
    </div>
  );
}