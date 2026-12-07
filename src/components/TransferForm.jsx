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

  // data turunan: dihitung saat render, bukan state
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
    errors[name] && <small className="field-error">{errors[name][0]}</small>;

  const walletOptions = wallets.map((w) => (
    <option key={w.id} value={w.id}>
      {w.name}
    </option>
  ));

  return (
    <form onSubmit={handleSubmit}>
      {message && <div className="error">{message}</div>}

      <div className="field">
        <label htmlFor="from_wallet_id">Dari dompet</label>
        <select
          id="from_wallet_id"
          name="from_wallet_id"
          value={form.from_wallet_id}
          onChange={handleChange}
        >
          {walletOptions}
        </select>
        {fieldError("from_wallet_id")}
      </div>

      <div style={{ textAlign: "center", marginBottom: 8 }}>
        <button type="button" className="chip" onClick={swap}>
          <ArrowUpDown size={14} style={{ verticalAlign: "middle" }} /> Tukar
        </button>
      </div>

      <div className="field">
        <label htmlFor="to_wallet_id">Ke dompet</label>
        <select
          id="to_wallet_id"
          name="to_wallet_id"
          value={form.to_wallet_id}
          onChange={handleChange}
        >
          {walletOptions}
        </select>
        {fieldError("to_wallet_id")}
        {sameWallet && (
          <small className="field-error">Dompet asal dan tujuan harus berbeda</small>
        )}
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
          placeholder="Contoh: COD, top up, tarik saldo"
          value={form.note}
          onChange={handleChange}
        />
        {fieldError("note")}
      </div>

      <button className="btn" type="submit" disabled={submitting || sameWallet}>
        {submitting ? "Menyimpan..." : isEdit ? "Simpan perubahan" : "Catat transfer"}
      </button>
    </form>
  );
}