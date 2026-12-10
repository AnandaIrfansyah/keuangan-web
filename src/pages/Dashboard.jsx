import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Bike, ChevronRight } from "lucide-react";
import { useSummary } from "../hooks/useSummary";
import { getWallets } from "../api/wallets";
import { getTransactions } from "../api/transactions";
import { PRESETS, presetRange, rupiah, tanggalPendek } from "../utils/format";
import { TONE_CLASS } from "../utils/tone";
import PeriodPicker from "../components/PeriodPicker";
import StatCard from "../components/StatCard";
import TransactionItem from "../components/TransactionItem";

function Row({ label, value, tone, strong = false }) {
  return (
    <div
      className={`flex justify-between py-1.5 text-sm ${
        strong
          ? "mt-1 border-t border-[#262626] pt-3 font-bold text-[#fafafa]"
          : ""
      }`}
    >
      <span className={strong ? "text-[#fafafa]" : "text-[#a1a1a1]"}>{label}</span>
      <span className={`font-display ${TONE_CLASS[tone] ?? "text-[#fafafa]"}`}>
        {value}
      </span>
    </div>
  );
}

function DayRow({ day }) {
  const net = day.workIncome - day.workExpense;

  return (
    <li className="flex items-center justify-between gap-3 rounded-xl border border-[#262626] bg-[#141414] p-3">
      <div className="min-w-0">
        <div className="text-sm font-semibold text-[#fafafa]">
          {tanggalPendek(day.date)}
        </div>
        <div className="text-xs text-[#737373]">
          Masuk {rupiah(day.income)} · Keluar {rupiah(day.expense)}
        </div>
      </div>
      <div className="text-right">
        <div
          className={`font-display text-sm font-bold ${
            TONE_CLASS[net >= 0 ? "income" : "expense"]
          }`}
        >
          {rupiah(net)}
        </div>
        <div className="text-[11px] text-[#737373]">untung ShopeeFood</div>
      </div>
    </li>
  );
}

export default function Dashboard() {
  const [range, setRange] = useState(() => ({
    preset: "today",
    ...presetRange("today"),
  }));
  const { summary, loading, error } = useSummary(range.from, range.to);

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

  const totalSaldo = wallets.reduce((sum, w) => sum + Number(w.balance), 0);
  const title = PRESETS.find((p) => p.value === range.preset)?.title ?? "periode ini";
  const multiDay = range.from !== range.to;

  return (
    <div className="space-y-5">
      <PeriodPicker value={range} onChange={setRange} />

      {error && (
        <div className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-[#ef4444]">
          {error}
        </div>
      )}
      {loading && !summary && (
        <p className="text-sm text-[#737373]">Memuat...</p>
      )}

      {summary && (
        <div
          className={`space-y-4 transition-opacity ${
            loading ? "opacity-50" : ""
          }`}
        >
          {/* Kartu saldo utama */}
          <div className="relative overflow-hidden rounded-2xl border border-[#f59e0b]/30 bg-gradient-to-br from-[#1c1c1c] to-[#141414] p-5">
            <div className="pointer-events-none absolute -top-10 -right-10 h-32 w-32 rounded-full bg-[#f59e0b]/20 blur-3xl" />
            <div className="relative">
              <span className="text-sm text-[#a1a1a1]">Sisa {title}</span>
              <div className="mt-1.5 font-display text-3xl font-bold text-[#fafafa]">
                {rupiah(summary.balance)}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <StatCard label="Pemasukan" value={summary.income} tone="income" />
            <StatCard label="Pengeluaran" value={summary.expense} tone="expense" />
          </div>

          {/* Kartu ShopeeFood */}
          <div className="rounded-xl border border-[#262626] bg-[#141414] p-4">
            <div className="mb-2 flex items-center gap-2 text-sm font-bold text-[#fafafa]">
              <Bike size={18} className="text-[#f59e0b]" />
              ShopeeFood
            </div>
            <Row label="Pendapatan" value={rupiah(summary.shopeefood.income)} />
            <Row
              label="Pengeluaran kerja"
              value={`-${rupiah(summary.shopeefood.expense)}`}
            />
            <Row
              strong
              label="Untung bersih"
              value={rupiah(summary.shopeefood.net)}
              tone={summary.shopeefood.net >= 0 ? "income" : "expense"}
            />
          </div>

          {/* Rekap harian (hanya untuk rentang lebih dari satu hari) */}
          {multiDay && summary.daily.length > 0 && (
            <section>
              <h2 className="mb-2 font-display text-base font-bold text-[#fafafa]">
                Rekap harian
              </h2>
              <ul className="m-0 flex list-none flex-col gap-2 p-0">
                {[...summary.daily].reverse().map((day) => (
                  <DayRow key={day.date} day={day} />
                ))}
              </ul>
            </section>
          )}
        </div>
      )}

      {listError && (
        <div className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-[#ef4444]">
          {listError}
        </div>
      )}

      {/* Dompet */}
      <section>
        <h2 className="mb-2 font-display text-base font-bold text-[#fafafa]">
          Dompet
        </h2>
        <div className="rounded-xl border border-[#262626] bg-[#141414] p-4">
          {wallets.length === 0 ? (
            <p className="text-sm text-[#737373]">Belum ada dompet.</p>
          ) : (
            wallets.map((w) => (
              <Row key={w.id} label={w.name} value={rupiah(w.balance)} />
            ))
          )}
          {wallets.length > 0 && (
            <Row strong label="Total saldo" value={rupiah(totalSaldo)} />
          )}
        </div>
      </section>

      {/* Terbaru */}
      <section>
        <div className="mb-2 flex items-baseline justify-between">
          <h2 className="m-0 font-display text-base font-bold text-[#fafafa]">
            Terbaru
          </h2>
          <Link
            to="/transaksi"
            className="flex items-center gap-0.5 text-sm font-semibold text-[#f59e0b] hover:text-[#d97706]"
          >
            Lihat semua <ChevronRight size={16} />
          </Link>
        </div>

        {recent.length === 0 ? (
          <div className="rounded-xl border border-[#262626] bg-[#141414] py-8 text-center text-sm text-[#737373]">
            Belum ada transaksi.
          </div>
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