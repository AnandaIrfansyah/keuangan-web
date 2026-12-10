import { useState } from "react";
import { ArrowUpDown } from "lucide-react";

const today = () => new Date().toLocaleDateString("sv-SE");

export default function TransferForm({ initial, wallets, onSubmit }) {
  const isEdit = Boolean(initial);

  const [form, setForm] = useState(() => ({
    from_wallet_id: String(initial?.from_wallet.id ?? wallets[0]?.id ?? ""),
    to_wallet_id: String(initial?.to_wallet.id ?? wallets[1]?.id ?? ""),
    amount: initial?.amount ?? "",
    date: initial?.date ?? today(),
    note: initial?.note ?? "",
  }));
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const sameWallet = form.from_wallet_id === form.to_wallet_id;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const swap = () => {
    setForm((f) => ({
      ...f,
      from_wallet_id: f.to_wallet_id,
      to_wallet_id: f.from_wallet_id,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    setMessage("");
    setSubmitting(true);

    try {
      await onSubmit({
        ...form,
        from_wallet_id: Number(form.from_wallet_id),
        to_wallet_id: Number(form.to_wallet_id),
        amount: Number(form.amount),
      });
    } catch (err) {
      if (err.response?.status === 422) {
        setErrors(err.response.data.errors ?? {});
      } else {
        setMessage(err.response?.data?.message || "Gagal menyimpan transfer");
      }
      setSubmitting(false);
    }
  };

  const fieldError = (name) =>
    errors[name] && (
      <small className="mt-1 block text-xs text-[#ef4444]">
        {errors[name][0]}
      </small>
    );

  const walletOptions = wallets.map((w) => (
    <option key={w.id} value={w.id}>
      {w.name}
    </option>
  ));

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
          htmlFor="from_wallet_id"
          className="mb-1.5 block text-sm font-semibold text-[#a1a1a1]"
        >
          Dari dompet
        </label>
        <select
          id="from_wallet_id"
          name="from_wallet_id"
          value={form.from_wallet_id}
          onChange={handleChange}
          className={inputClass}
        >
          {walletOptions}
        </select>
        {fieldError("from_wallet_id")}
      </div>

      <div className="flex justify-center">
        <button
          type="button"
          onClick={swap}
          className="flex items-center gap-1.5 rounded-full border border-[#262626] bg-[#141414] px-3 py-1.5 text-xs font-semibold text-[#a1a1a1] transition hover:border-[#f59e0b]/50 hover:text-[#f59e0b]"
        >
          <ArrowUpDown size={14} /> Tukar
        </button>
      </div>

      <div>
        <label
          htmlFor="to_wallet_id"
          className="mb-1.5 block text-sm font-semibold text-[#a1a1a1]"
        >
          Ke dompet
        </label>
        <select
          id="to_wallet_id"
          name="to_wallet_id"
          value={form.to_wallet_id}
          onChange={handleChange}
          className={inputClass}
        >
          {walletOptions}
        </select>
        {fieldError("to_wallet_id")}
        {sameWallet && (
          <small className="mt-1 block text-xs text-[#ef4444]">
            Dompet asal dan tujuan harus berbeda
          </small>
        )}
      </div>

      <div>
        <label
          htmlFor="amount"
          className="mb-1.5 block text-sm font-semibold text-[#a1a1a1]"
        >
          Jumlah (Rp)
        </label>
        <input
          id="amount"
          name="amount"
          type="number"
          inputMode="numeric"
          min="1"
          value={form.amount}
          onChange={handleChange}
          required
          className={inputClass}
        />
        {fieldError("amount")}
      </div>

      <div>
        <label
          htmlFor="date"
          className="mb-1.5 block text-sm font-semibold text-[#a1a1a1]"
        >
          Tanggal
        </label>
        <input
          id="date"
          name="date"
          type="date"
          value={form.date}
          onChange={handleChange}
          required
          className={inputClass}
        />
        {fieldError("date")}
      </div>

      <div>
        <label
          htmlFor="note"
          className="mb-1.5 block text-sm font-semibold text-[#a1a1a1]"
        >
          Catatan (opsional)
        </label>
        <input
          id="note"
          name="note"
          type="text"
          maxLength={255}
          placeholder="Contoh: COD, top up, tarik saldo"
          value={form.note}
          onChange={handleChange}
          className={inputClass}
        />
        {fieldError("note")}
      </div>

      <button
        type="submit"
        disabled={submitting || sameWallet}
        className="w-full rounded-xl bg-[#f59e0b] py-3 text-base font-bold text-[#0a0a0a] transition hover:bg-[#d97706] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting ? "Menyimpan..." : isEdit ? "Simpan perubahan" : "Catat transfer"}
      </button>
    </form>
  );
}