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
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-[#ef4444]">
          {error}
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
          className="w-full rounded-xl border border-[#262626] bg-[#141414] px-3 py-3 text-base text-[#fafafa] placeholder-[#737373] outline-none transition focus:border-[#f59e0b] focus:ring-4 focus:ring-[#f59e0b]/20"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-xl bg-[#f59e0b] py-3 text-base font-bold text-[#0a0a0a] transition hover:bg-[#d97706] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting ? "Menyimpan..." : submitLabel}
      </button>
    </form>
  );
}