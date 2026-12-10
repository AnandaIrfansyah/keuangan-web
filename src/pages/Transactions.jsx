import { useEffect, useMemo, useState } from "react";
import { Plus, Search, SlidersHorizontal, X } from "lucide-react";
import { deleteTransaction, getTransactions } from "../api/transactions";
import { useDebounce } from "../hooks/useDebounce";
import { useLookups } from "../hooks/useLookups";
import { ALL_PRESET, PRESETS, rupiah, tanggal, ymd } from "../utils/format";
import { confirmDelete, toast } from "../utils/notify";
import Modal from "../components/Modal";
import PeriodPicker from "../components/PeriodPicker";
import FilterSheet from "../components/FilterSheet";
import TransactionForm from "../components/TransactionForm";
import TransactionItem from "../components/TransactionItem";

const TYPES = [
  { value: "", label: "Semua" },
  { value: "income", label: "Pemasukan" },
  { value: "expense", label: "Pengeluaran" },
];

const PRESET_OPTIONS = [ALL_PRESET, ...PRESETS];
const EMPTY_FILTERS = { category_id: "", wallet_id: "", work: "" };

// Label grup tanggal: "Hari Ini", "Kemarin", atau tanggal lengkap
function groupLabel(dateStr) {
  const today = new Date();
  if (dateStr === ymd(today)) return "Hari Ini";

  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  if (dateStr === ymd(yesterday)) return "Kemarin";

  return tanggal(dateStr);
}

export default function Transactions() {
  const [search, setSearch] = useState("");
  const [type, setType] = useState("");
  const [range, setRange] = useState({ preset: "all", from: "", to: "" });
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [page, setPage] = useState(1);
  const [refresh, setRefresh] = useState(0);

  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [filterOpen, setFilterOpen] = useState(false);

  const { categories, wallets, ready, error: lookupError } = useLookups();
  const debouncedSearch = useDebounce(search);

  useEffect(() => {
    let ignore = false;

    async function load() {
      setLoading(true);
      setError("");
      try {
        const res = await getTransactions({
          search: debouncedSearch || undefined,
          type: type || undefined,
          date_from: range.from || undefined,
          date_to: range.to || undefined,
          category_id: filters.category_id || undefined,
          wallet_id: filters.wallet_id || undefined,
          is_work_related:
            filters.work === "" ? undefined : filters.work === "yes" ? 1 : 0,
          page,
          per_page: 10,
        });
        if (ignore) return;
        setItems(res.data);
        setMeta(res.meta);
      } catch (err) {
        if (ignore) return;
        setError(err.response?.data?.message || "Gagal memuat transaksi");
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    load();

    return () => {
      ignore = true;
    };
  }, [
    debouncedSearch,
    type,
    range.from,
    range.to,
    filters.category_id,
    filters.wallet_id,
    filters.work,
    page,
    refresh,
  ]);

  // data turunan: dihitung tiap render, bukan state
  const activeCount = Object.values(filters).filter(Boolean).length;
  const hasFilter = Boolean(debouncedSearch || type || range.from || activeCount);

  const handleSearch = (e) => {
    setSearch(e.target.value);
    setPage(1);
  };

  const handleType = (value) => {
    setType(value);
    setPage(1);
  };

  const handleRange = (next) => {
    setRange(next);
    setPage(1);
  };

  const applyFilters = (values) => {
    setFilters(values);
    setFilterOpen(false);
    setPage(1);
  };

  const resetAll = () => {
    setSearch("");
    setType("");
    setRange({ preset: "all", from: "", to: "" });
    setFilters(EMPTY_FILTERS);
    setPage(1);
  };

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setFormOpen(true);
  };

  const closeForm = () => setFormOpen(false);

  const handleSaved = (isNew) => {
    setFormOpen(false);
    if (isNew) setPage(1);
    setRefresh((n) => n + 1);
    toast.success(isNew ? "Transaksi ditambahkan" : "Transaksi diperbarui");
  };

  const handleDelete = async (item) => {
    const ok = await confirmDelete(
      `${item.category.name} ${rupiah(item.amount)} akan dihapus.`
    );
    if (!ok) return;

    try {
      await deleteTransaction(item.id);
      toast.success("Transaksi dihapus");
      if (items.length === 1 && page > 1) {
        setPage(page - 1);
      } else {
        setRefresh((n) => n + 1);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Gagal menghapus transaksi");
    }
  };

  // Group items per tanggal
  const grouped = useMemo(() => {
    const map = new Map();
    items.forEach((item) => {
      const key = item.date;
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(item);
    });
    return Array.from(map.entries());
  }, [items]);

  return (
    <>
      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h1 className="m-0 font-display text-2xl font-bold text-[#fafafa]">
            Transaksi
          </h1>
          <p className="m-0 mt-0.5 text-sm text-[#737373]">
            Semua catatan keuanganmu
          </p>
        </div>
      </div>

      {/* Search */}
      <div className="relative mb-3">
        <Search
          size={16}
          className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#737373]"
        />
        <input
          type="search"
          placeholder="Cari catatan..."
          value={search}
          onChange={handleSearch}
          className="w-full rounded-xl border border-[#262626] bg-[#141414] py-2.5 pr-10 pl-10 text-sm text-[#fafafa] placeholder-[#737373] outline-none transition focus:border-[#f59e0b] focus:ring-4 focus:ring-[#f59e0b]/20"
        />
        {search && (
          <button
            onClick={() => {
              setSearch("");
              setPage(1);
            }}
            className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full p-1 text-[#737373] hover:bg-[#1c1c1c] hover:text-[#fafafa]"
            aria-label="Hapus pencarian"
          >
            <X size={14} />
          </button>
        )}
      </div>

      {/* Periode */}
      <div className="mb-3">
        <PeriodPicker value={range} onChange={handleRange} presets={PRESET_OPTIONS} />
      </div>

      {/* Filter chips */}
      <div className="mb-3 flex gap-2 overflow-x-auto">
        {TYPES.map((t) => (
          <button
            key={t.value}
            className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
              type === t.value
                ? "border-[#f59e0b] bg-[#f59e0b] text-[#0a0a0a]"
                : "border-[#262626] bg-[#141414] text-[#a1a1a1] hover:border-[#333333] hover:text-[#fafafa]"
            }`}
            onClick={() => handleType(t.value)}
          >
            {t.label}
          </button>
        ))}

        <button
          onClick={() => setFilterOpen(true)}
          disabled={!ready}
          className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition disabled:opacity-40 ${
            activeCount > 0
              ? "border-[#f59e0b] text-[#f59e0b]"
              : "border-[#262626] bg-[#141414] text-[#a1a1a1] hover:border-[#333333] hover:text-[#fafafa]"
          }`}
        >
          <SlidersHorizontal size={13} />
          Filter{activeCount > 0 && ` (${activeCount})`}
        </button>
      </div>

      {!loading && !error && meta && meta.total > 0 && (
        <p className="mb-3 text-xs text-[#737373]">{meta.total} transaksi</p>
      )}

      {(error || lookupError) && (
        <div className="mb-3 rounded-lg bg-red-500/10 px-3 py-2 text-sm text-[#ef4444]">
          {error || lookupError}
        </div>
      )}

      {/* Loading skeleton */}
      {loading && items.length === 0 && (
        <ul className="space-y-2">
          {[1, 2, 3, 4].map((i) => (
            <li
              key={i}
              className="flex items-center gap-3 rounded-xl border border-[#262626] bg-[#141414] p-3.5"
            >
              <div className="h-10 w-10 shrink-0 animate-pulse rounded-full bg-[#1c1c1c]" />
              <div className="flex-1 space-y-2">
                <div className="h-3 w-1/2 animate-pulse rounded bg-[#1c1c1c]" />
                <div className="h-2.5 w-2/3 animate-pulse rounded bg-[#1c1c1c]" />
              </div>
              <div className="h-4 w-16 animate-pulse rounded bg-[#1c1c1c]" />
            </li>
          ))}
        </ul>
      )}

      {/* Empty */}
      {!loading && !error && items.length === 0 && (
        <div className="rounded-xl border border-dashed border-[#262626] bg-[#141414]/50 py-12 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#1c1c1c]">
            <Search size={20} className="text-[#737373]" />
          </div>
          <p className="m-0 text-sm font-semibold text-[#fafafa]">
            {hasFilter ? "Tidak ada hasil" : "Belum ada transaksi"}
          </p>
          <p className="m-0 mt-1 text-xs text-[#737373]">
            {hasFilter
              ? "Coba ubah kata kunci, periode, atau filter"
              : "Mulai catat transaksi pertamamu"}
          </p>
          {hasFilter && (
            <button
              onClick={resetAll}
              className="mt-4 rounded-full border border-[#262626] px-4 py-1.5 text-xs font-semibold text-[#a1a1a1] transition hover:border-[#333333] hover:text-[#fafafa]"
            >
              Reset semua filter
            </button>
          )}
        </div>
      )}

      {/* Grouped list */}
      {grouped.map(([date, list]) => (
        <section key={date} className="mb-4">
          <div className="mb-2 flex items-center justify-between px-1">
            <h2 className="m-0 text-xs font-semibold tracking-wide text-[#737373] uppercase">
              {groupLabel(date)}
            </h2>
            <span className="text-xs text-[#737373]">{list.length} item</span>
          </div>
          <ul className="space-y-2">
            {list.map((item) => (
              <TransactionItem
                key={item.id}
                item={item}
                onEdit={openEdit}
                onDelete={handleDelete}
              />
            ))}
          </ul>
        </section>
      ))}

      {/* Pagination */}
      {meta && meta.last_page > 1 && (
        <div className="mt-4 flex items-center justify-between rounded-xl border border-[#262626] bg-[#141414] p-2">
          <button
            disabled={page <= 1}
            onClick={() => setPage(page - 1)}
            className="rounded-lg px-3 py-1.5 text-sm font-medium text-[#a1a1a1] transition hover:bg-[#1c1c1c] hover:text-[#fafafa] disabled:cursor-not-allowed disabled:opacity-30"
          >
            Sebelumnya
          </button>
          <span className="text-xs text-[#737373]">
            {meta.current_page} / {meta.last_page}
          </span>
          <button
            disabled={page >= meta.last_page}
            onClick={() => setPage(page + 1)}
            className="rounded-lg px-3 py-1.5 text-sm font-medium text-[#a1a1a1] transition hover:bg-[#1c1c1c] hover:text-[#fafafa] disabled:cursor-not-allowed disabled:opacity-30"
          >
            Berikutnya
          </button>
        </div>
      )}

      {/* FAB */}
      <button
        onClick={openCreate}
        disabled={!ready}
        aria-label="Tambah transaksi"
        className="fixed right-4 bottom-[calc(76px+env(safe-area-inset-bottom))] z-20 flex h-14 w-14 items-center justify-center rounded-full bg-[#f59e0b] text-[#0a0a0a] shadow-lg shadow-[#f59e0b]/40 transition hover:bg-[#d97706] hover:scale-105 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
      >
        <Plus size={26} strokeWidth={2.5} />
      </button>

      {/* Modal form */}
      {formOpen && ready && (
        <Modal
          title={editing ? "Ubah Transaksi" : "Tambah Transaksi"}
          onClose={closeForm}
        >
          <TransactionForm
            initial={editing}
            categories={categories}
            wallets={wallets}
            onSaved={handleSaved}
          />
        </Modal>
      )}

      {/* Modal filter lanjutan */}
      {filterOpen && ready && (
        <Modal title="Filter lanjutan" onClose={() => setFilterOpen(false)}>
          <FilterSheet
            initial={filters}
            categories={categories}
            wallets={wallets}
            onApply={applyFilters}
          />
        </Modal>
      )}
    </>
  );
}