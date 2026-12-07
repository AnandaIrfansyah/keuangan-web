import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useSummary } from "../hooks/useSummary";
import { getWallets } from "../api/wallets";
import { getTransactions } from "../api/transactions";
import { rupiah } from "../utils/format";
import StatCard from "../components/StatCard";
import TransactionItem from "../components/TransactionItem";

const PERIODS = [
  { value: "today", label: "Hari ini" },
  { value: "month", label: "Bulan ini" },
];

export default function Dashboard() {
  const { user } = useAuth();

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

  return (
    <>
      <h1>Halo, {user.name}</h1>
      <p>Ringkasan keuanganmu.</p>

      <div className="chips">
        {PERIODS.map((p) => (
          <button
            key={p.value}
            className={`chip ${period === p.value ? "active" : ""}`}
            onClick={() => setPeriod(p.value)}
          >
            {p.label}
          </button>
        ))}
      </div>

      {error && <div className="error">{error}</div>}
      {loading && !summary && <p>Memuat...</p>}

      {summary && (
        <div className={loading ? "dim" : ""}>
          <div className="stats">
            <StatCard label="Pemasukan" value={summary.income} tone="income" />
            <StatCard label="Pengeluaran" value={summary.expense} tone="expense" />
          </div>

          <StatCard
            label="Sisa"
            value={summary.balance}
            tone={summary.balance >= 0 ? "income" : "expense"}
            big
          />

          <div className="card work-card">
            <h2 className="section-title">ShopeeFood</h2>
            <div className="work-row">
              <span>Pendapatan</span>
              <span>{rupiah(summary.shopeefood.income)}</span>
            </div>
            <div className="work-row">
              <span>Pengeluaran kerja</span>
              <span>-{rupiah(summary.shopeefood.expense)}</span>
            </div>
            <div className="work-row work-net">
              <span>Untung bersih</span>
              <span
                className={
                  summary.shopeefood.net >= 0 ? "tone-income" : "tone-expense"
                }
              >
                {rupiah(summary.shopeefood.net)}
              </span>
            </div>
          </div>
        </div>
      )}

      {listError && <div className="error">{listError}</div>}

      <h2 className="section-title">Dompet</h2>
      <div className="card">
        {wallets.map((w) => (
          <div className="work-row" key={w.id}>
            <span>{w.name}</span>
            <span>{rupiah(w.balance)}</span>
          </div>
        ))}
        <div className="work-row work-net">
          <span>Total saldo</span>
          <span>{rupiah(totalSaldo)}</span>
        </div>
      </div>

      <div className="section-head">
        <h2 className="section-title">Terbaru</h2>
        <Link to="/transaksi">Lihat semua</Link>
      </div>

      {recent.length === 0 ? (
        <p className="empty">Belum ada transaksi.</p>
      ) : (
        <ul className="tx-list">
          {recent.map((item) => (
            <TransactionItem key={item.id} item={item} />
          ))}
        </ul>
      )}
    </>
  );
}