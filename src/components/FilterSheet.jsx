import { useState } from "react";

const EMPTY = { category_id: "", wallet_id: "", work: "" };

const labelClass = "mb-1.5 block text-xs font-semibold text-[#a1a1a1]";
const selectClass =
  "w-full rounded-xl border border-[#262626] bg-[#0a0a0a] px-3 py-3 text-sm text-[#fafafa] outline-none transition [color-scheme:dark] focus:border-[#f59e0b] focus:ring-4 focus:ring-[#f59e0b]/20";

export default function FilterSheet({ initial, categories, wallets, onApply }) {
  const [values, setValues] = useState(initial);

  const handleChange = (e) => {
    setValues((v) => ({ ...v, [e.target.name]: e.target.value }));
  };

  const expense = categories.filter((c) => c.type === "expense");
  const income = categories.filter((c) => c.type === "income");

  return (
    <div className="space-y-4">
      <div>
        <label htmlFor="category_id" className={labelClass}>
          Kategori
        </label>
        <select
          id="category_id"
          name="category_id"
          value={values.category_id}
          onChange={handleChange}
          className={selectClass}
        >
          <option value="">Semua kategori</option>
          <optgroup label="Pengeluaran">
            {expense.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </optgroup>
          <optgroup label="Pemasukan">
            {income.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </optgroup>
        </select>
      </div>

      <div>
        <label htmlFor="wallet_id" className={labelClass}>
          Dompet
        </label>
        <select
          id="wallet_id"
          name="wallet_id"
          value={values.wallet_id}
          onChange={handleChange}
          className={selectClass}
        >
          <option value="">Semua dompet</option>
          {wallets.map((w) => (
            <option key={w.id} value={w.id}>
              {w.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="work" className={labelClass}>
          Terkait kerja
        </label>
        <select
          id="work"
          name="work"
          value={values.work}
          onChange={handleChange}
          className={selectClass}
        >
          <option value="">Semua</option>
          <option value="yes">Ya (ShopeeFood)</option>
          <option value="no">Bukan</option>
        </select>
      </div>

      <div className="flex gap-2 pt-1">
        <button
          type="button"
          onClick={() => onApply(EMPTY)}
          className="rounded-xl border border-[#262626] px-4 py-3 text-sm font-semibold text-[#a1a1a1] transition hover:border-[#333333] hover:text-[#fafafa]"
        >
          Reset
        </button>
        <button
          type="button"
          onClick={() => onApply(values)}
          className="flex-1 rounded-xl bg-[#f59e0b] py-3 text-sm font-bold text-[#0a0a0a] transition hover:bg-[#d97706]"
        >
          Terapkan
        </button>
      </div>
    </div>
  );
}