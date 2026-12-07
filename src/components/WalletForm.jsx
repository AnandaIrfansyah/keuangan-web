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

  return (
    <form onSubmit={handleSubmit}>
      {message && <div className="error">{message}</div>}

      <div className="field">
        <label htmlFor="name">Nama</label>
        <input
          id="name"
          type="text"
          maxLength={50}
          value={name}
          onChange={(e) => setName(e.target.value)}
          autoFocus
          required
        />
        {errors.name && <small className="field-error">{errors.name[0]}</small>}
      </div>

      <div className="field">
        <label htmlFor="initial_balance">Saldo awal (Rp)</label>
        <input
          id="initial_balance"
          type="number"
          inputMode="numeric"
          step="1"
          value={initialBalance}
          onChange={(e) => setInitialBalance(e.target.value)}
        />
        <small>Saldo saat mulai memakai aplikasi. Boleh minus.</small>
        {errors.initial_balance && (
          <small className="field-error">{errors.initial_balance[0]}</small>
        )}
      </div>

      <button className="btn" type="submit" disabled={submitting}>
        {submitting ? "Menyimpan..." : isEdit ? "Simpan perubahan" : "Tambah"}
      </button>
    </form>
  );
}