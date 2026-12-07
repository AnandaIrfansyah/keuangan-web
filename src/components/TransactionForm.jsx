import { useState } from "react";
import { createTransaction, updateTransaction } from "../api/transactions";

const today = () => new Date().toLocaleDateString("sv-SE"); // format YYYY-MM-DD, zona waktu lokal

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

  // data turunan: dihitung saat render, BUKAN state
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
    errors[name] && <small className="field-error">{errors[name][0]}</small>;

  return (
    <form onSubmit={handleSubmit}>
      {message && <div className="error">{message}</div>}

      <div className="chips">
        <button
          type="button"
          className={`chip ${form.type === "expense" ? "active" : ""}`}
          onClick={() => handleType("expense")}
        >
          Pengeluaran
        </button>
        <button
          type="button"
          className={`chip ${form.type === "income" ? "active" : ""}`}
          onClick={() => handleType("income")}
        >
          Pemasukan
        </button>
      </div>

      <div className="field">
        <label htmlFor="amount">Jumlah (Rp)</label>
        <input
          id="amount"
          name="amount"
          type="number"
          inputMode="numeric"
          min="1"
          value={form.amount}
          onChange={handleChange}
          required
        />
        {fieldError("amount")}
      </div>

      <div className="field">
        <label htmlFor="category_id">Kategori</label>
        <select
          id="category_id"
          name="category_id"
          value={form.category_id}
          onChange={handleCategory}
          required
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

      <div className="field">
        <label htmlFor="wallet_id">Dompet</label>
        <select
          id="wallet_id"
          name="wallet_id"
          value={form.wallet_id}
          onChange={handleChange}
          required
        >
          {wallets.map((w) => (
            <option key={w.id} value={w.id}>
              {w.name}
            </option>
          ))}
        </select>
        {fieldError("wallet_id")}
      </div>

      <div className="field">
        <label htmlFor="date">Tanggal</label>
        <input
          id="date"
          name="date"
          type="date"
          value={form.date}
          onChange={handleChange}
          required
        />
        {fieldError("date")}
      </div>

      <div className="field">
        <label htmlFor="note">Catatan (opsional)</label>
        <input
          id="note"
          name="note"
          type="text"
          maxLength={255}
          value={form.note}
          onChange={handleChange}
        />
        {fieldError("note")}
      </div>

      <label className="check">
        <input
          name="is_work_related"
          type="checkbox"
          checked={form.is_work_related}
          onChange={handleChange}
        />
        Terkait kerja ShopeeFood
      </label>

      <button className="btn" type="submit" disabled={submitting}>
        {submitting ? "Menyimpan..." : isEdit ? "Simpan perubahan" : "Simpan"}
      </button>
    </form>
  );
}