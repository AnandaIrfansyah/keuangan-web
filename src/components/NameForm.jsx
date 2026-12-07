import { useState } from "react";

export default function NameForm({ initialName = "", submitLabel, onSubmit }) {
  const [name, setName] = useState(initialName);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      await onSubmit(name.trim());
    } catch (err) {
      const first = err.response?.data?.errors?.name?.[0];
      setError(first || err.response?.data?.message || "Gagal menyimpan");
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {error && <div className="error">{error}</div>}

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
      </div>

      <button className="btn" type="submit" disabled={submitting}>
        {submitting ? "Menyimpan..." : submitLabel}
      </button>
    </form>
  );
}