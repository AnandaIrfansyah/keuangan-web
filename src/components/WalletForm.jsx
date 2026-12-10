import { useState } from "react";

export default function WalletForm({ initial, onSubmit }) {
  const isEdit = Boolean(initial);

  const [name, setName] = useState(initial?.name ?? "");
  const [initialBalance, setInitialBalance] = useState(
    String(initial?.initial_balance ?? 0)
  );
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    setMessage("");
    setSubmitting(true);

    try {
      await onSubmit({
        name: name.trim(),
        initial_balance: Number(initialBalance) || 0,
      });
    } catch (err) {
      if (err.response?.status === 422) {
        setErrors(err.response.data.errors ?? {});
      } else {
        setMessage(err.response?.data?.message || "Gagal menyimpan dompet");
      }
      setSubmitting(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-[#262626] bg-[#141414] px-3 py-3 text-base text-[#fafafa] placeholder-[#737373] outline-none transition focus:border-[#f59e0b] focus:ring-4 focus:ring-[#f59e0b]/20";

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {message && (
        <div className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-[#ef4444]">
          {message}
        </div>
      )}

      <div>
        <label
          htmlFor="name"
          className="mb-1.5 block text-sm font-semibold text-[#a1a1a1]"
        >
          Nama
        </label>
        <input
          id="name"
          type="text"
          maxLength={50}
          value={name}
          onChange={(e) => setName(e.target.value)}
          autoFocus
          required
          className={inputClass}
        />
        {errors.name && (
          <small className="mt-1 block text-xs text-[#ef4444]">
            {errors.name[0]}
          </small>
        )}
      </div>

      <div>
        <label
          htmlFor="initial_balance"
          className="mb-1.5 block text-sm font-semibold text-[#a1a1a1]"
        >
          Saldo awal (Rp)
        </label>
        <input
          id="initial_balance"
          type="number"
          inputMode="numeric"
          step="1"
          value={initialBalance}
          onChange={(e) => setInitialBalance(e.target.value)}
          className={inputClass}
        />
        <small className="mt-1 block text-xs text-[#737373]">
          Saldo saat mulai memakai aplikasi. Boleh minus.
        </small>
        {errors.initial_balance && (
          <small className="mt-1 block text-xs text-[#ef4444]">
            {errors.initial_balance[0]}
          </small>
        )}
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-xl bg-[#f59e0b] py-3 text-base font-bold text-[#0a0a0a] transition hover:bg-[#d97706] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting ? "Menyimpan..." : isEdit ? "Simpan perubahan" : "Tambah"}
      </button>
    </form>
  );
}