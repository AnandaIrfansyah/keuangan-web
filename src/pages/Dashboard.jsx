import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Bike } from "lucide-react";
import { useSummary } from "../hooks/useSummary";
import { getWallets } from "../api/wallets";
import { getTransactions } from "../api/transactions";
import { rupiah } from "../utils/format";
import { TONE_CLASS } from "../utils/tone";
import StatCard from "../components/StatCard";
import TransactionItem from "../components/TransactionItem";

const PERIODS = [
  { value: "today", label: "Hari ini" },
  { value: "month", label: "Bulan ini" },
];

function Row({ label, value, tone, strong = false }) {
  return (
    <div
      className={`flex justify-between py-1.5 text-sm ${
        strong ? "mt-1 border-t border-slate-100 pt-3 font-bold" : ""
      }`}
    >
      <span className="text-slate-600">{label}</span>
      <span className={TONE_CLASS[tone] ?? "text-slate-900"}>{value}</span>
    </div>
  );
}

export default function Dashboard() {
  const [period, setPeriod] = useState("today");
  const { summary, loading, error } = useSummary(period);

  const [wallets, setWallets] = useState([]);
  const [recent, setRecent] = useState([]);
  const [listError, setListError] = useState("");

  useEffect(() => {
    let ignore = false;

    Promise.all([getWallets(), getTransactions({ per_page: 5 })])
      .then(([wals, tx]) => {
        if (ignore) return;
        setWallets(wals);
        setRecent(tx.data);
      })
      .catch(() => {
        if (!ignore) setListError("Gagal memuat dompet dan transaksi terbaru");
      });

    return () => {
      ignore = true;
    };
  }, []);

  const totalSaldo = wallets.reduce((sum, w) => sum + w.balance, 0);
  const periodLabel = period === "today" ? "hari ini" : "bulan ini";

  return (
    <div className="space-y-5">
      <div className="inline-flex rounded-full bg-slate-200 p-1">
        {PERIODS.map((p) => (
          <button
            key={p.value}
            onClick={() => setPeriod(p.value)}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${
              period === p.value
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-500"
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-expense">{error}</div>
      )}
      {loading && !summary && <p className="text-sm text-slate-500">Memuat...</p>}

      {summary && (
        <div className={`space-y-4 transition-opacity ${loading ? "opacity-50" : ""}`}>
          <div className="rounded-2xl bg-linear-to-br from-brand to-brand-dark p-5 text-white shadow-lg">
            <span className="text-sm text-white/80">Sisa {periodLabel}</span>
            <div className="mt-1 text-3xl font-bold">{rupiah(summary.balance)}</div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <StatCard label="Pemasukan" value={summary.income} tone="income" />
            <StatCard label="Pengeluaran" value={summary.expense} tone="expense" />
          </div>

          <div className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-100">
            <div className="mb-2 flex items-center gap-2 text-sm font-bold text-slate-900">
              <Bike size={18} className="text-brand" />
              ShopeeFood
            </div>
            <Row label="Pendapatan" value={rupiah(summary.shopeefood.income)} />
            <Row label="Pengeluaran kerja" value={`-${rupiah(summary.shopeefood.expense)}`} />
            <Row
              strong
              label="Untung bersih"
              value={rupiah(summary.shopeefood.net)}
              tone={summary.shopeefood.net >= 0 ? "income" : "expense"}
            />
          </div>
        </div>
      )}

      {listError && (
        <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-expense">{listError}</div>
      )}

      <section>
        <h2 className="mb-2 text-base font-bold text-slate-900">Dompet</h2>
        <div className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-100">
          {wallets.map((w) => (
            <Row key={w.id} label={w.name} value={rupiah(w.balance)} />
          ))}
          <Row strong label="Total saldo" value={rupiah(totalSaldo)} />
        </div>
      </section>

      <section>
        <div className="mb-2 flex items-baseline justify-between">
          <h2 className="m-0 text-base font-bold text-slate-900">Terbaru</h2>
          <Link to="/transaksi" className="text-sm font-semibold text-brand">
            Lihat semua
          </Link>
        </div>

        {recent.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">Belum ada transaksi.</p>
        ) : (
          <ul className="tx-list">
            {recent.map((item) => (
              <TransactionItem key={item.id} item={item} />
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}