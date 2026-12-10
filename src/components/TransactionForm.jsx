import { useState } from "react";

const today = () => new Date().toLocaleDateString("sv-SE");

const WORK_CATEGORIES = [
  "Pendapatan ShopeeFood",
  "Bensin",
  "Oli",
  "Service Motor",
];

export default function TransactionForm({ initial, categories, wallets, onSaved }) {
  const isEdit = Boolean(initial);

  const [form, setForm] = useState(() => ({
    type: initial?.type ?? "expense",
    date: initial?.date ?? today(),
    amount: initial?.amount ?? "",
    category_id: initial?.category.id ?? "",
    wallet_id: initial?.wallet.id ?? wallets[0]?.id ?? "",
    note: initial?.note ?? "",
    is_work_related: initial?.is_work_related ?? false,
  }));
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const visibleCategories = categories.filter((c) => c.type === form.type);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === "checkbox" ? checked : value }));
  };

  const handleType = (type) => {
    setForm((f) => ({ ...f, type, category_id: "" }));
  };

  const handleCategory = (e) => {
    const id = e.target.value;
    const category = categories.find((c) => String(c.id) === id);

    setForm((f) => ({
      ...f,
      category_id: id,
      is_work_related: WORK_CATEGORIES.includes(category?.name)
        ? true
        : f.is_work_related,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setErrors({});
    setMessage("");

    const payload = {
      ...form,
      amount: Number(form.amount),
      category_id: Number(form.category_id),
      wallet_id: Number(form.wallet_id),
    };

    try {
      const { createTransaction, updateTransaction } = await import(
        "../api/transactions"
      );
      if (isEdit) {
        await updateTransaction(initial.id, payload);
      } else {
        await createTransaction(payload);
      }
      onSaved(!isEdit);
    } catch (err) {
      if (err.response?.status === 422) {
        setErrors(err.response.data.errors ?? {});
      } else {
        setMessage(err.response?.data?.message || "Gagal menyimpan transaksi");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const fieldError = (name) =>
    errors[name] && (
      <small className="mt-1 block text-xs text-[#ef4444]">
        {errors[name][0]}
      </small>
    );

  const inputClass =
    "w-full rounded-xl border border-[#262626] bg-[#141414] px-3 py-3 text-base text-[#fafafa] placeholder-[#737373] outline-none transition focus:border-[#f59e0b] focus:ring-4 focus:ring-[#f59e0b]/20";

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {message && (
        <div className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-[#ef4444]">
          {message}
        </div>
      )}

      {/* Type toggle */}
      <div className="grid grid-cols-2 gap-2 rounded-xl border border-[#262626] bg-[#141414] p-1">
        <button
          type="button"
          onClick={() => handleType("expense")}
          className={`rounded-lg py-2 text-sm font-semibold transition ${
            form.type === "expense"
              ? "bg-[#ef4444] text-white"
              : "text-[#737373] hover:text-[#fafafa]"
          }`}
        >
          Pengeluaran
        </button>
        <button
          type="button"
          onClick={() => handleType("income")}
          className={`rounded-lg py-2 text-sm font-semibold transition ${
            form.type === "income"
              ? "bg-[#10b981] text-white"
              : "text-[#737373] hover:text-[#fafafa]"
          }`}
        >
          Pemasukan
        </button>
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
          className={`${inputClass} font-display text-lg font-bold`}
        />
        {fieldError("amount")}
      </div>

      <div>
        <label
          htmlFor="category_id"
          className="mb-1.5 block text-sm font-semibold text-[#a1a1a1]"
        >
          Kategori
        </label>
        <select
          id="category_id"
          name="category_id"
          value={form.category_id}
          onChange={handleCategory}
          required
          className={inputClass}
        >
          <option value="">Pilih kategori</option>
          {visibleCategories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        {fieldError("category_id")}
      </div>

      <div>
        <label
          htmlFor="wallet_id"
          className="mb-1.5 block text-sm font-semibold text-[#a1a1a1]"
        >
          Dompet
        </label>
        <select
          id="wallet_id"
          name="wallet_id"
          value={form.wallet_id}
          onChange={handleChange}
          required
          className={inputClass}
        >
          {wallets.map((w) => (
            <option key={w.id} value={w.id}>
              {w.name}
            </option>
          ))}
        </select>
        {fieldError("wallet_id")}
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
          value={form.note}
          onChange={handleChange}
          className={inputClass}
        />
        {fieldError("note")}
      </div>

      <label className="flex cursor-pointer items-center gap-2 text-sm text-[#a1a1a1]">
        <input
          name="is_work_related"
          type="checkbox"
          checked={form.is_work_related}
          onChange={handleChange}
          className="h-4 w-4 rounded border-[#333333] bg-[#141414] text-[#f59e0b] focus:ring-[#f59e0b]/40"
        />
        Terkait kerja ShopeeFood
      </label>

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-xl bg-[#f59e0b] py-3 text-base font-bold text-[#0a0a0a] transition hover:bg-[#d97706] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting ? "Menyimpan..." : isEdit ? "Simpan perubahan" : "Simpan"}
      </button>
    </form>
  );
}