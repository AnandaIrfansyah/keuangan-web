import { useEffect, useState } from "react";
import { deleteTransaction, getTransactions } from "../api/transactions";
import { useDebounce } from "../hooks/useDebounce";
import { useLookups } from "../hooks/useLookups";
import { rupiah } from "../utils/format";
import Modal from "../components/Modal";
import TransactionForm from "../components/TransactionForm";
import TransactionItem from "../components/TransactionItem";
import { confirmDelete, toast } from "../utils/notify";

const TYPES = [
  { value: "", label: "Semua" },
  { value: "income", label: "Pemasukan" },
  { value: "expense", label: "Pengeluaran" },
];

export default function Transactions() {
  const [search, setSearch] = useState("");
  const [type, setType] = useState("");
  const [page, setPage] = useState(1);
  const [refresh, setRefresh] = useState(0);

  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);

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
  }, [debouncedSearch, type, page, refresh]);

  const handleSearch = (e) => {
    setSearch(e.target.value);
    setPage(1);
  };

  const handleType = (value) => {
    setType(value);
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

  return (
    <>
      <h1>Transaksi</h1>

      <input
        className="search"
        type="search"
        placeholder="Cari catatan..."
        value={search}
        onChange={handleSearch}
      />

      <div className="chips">
        {TYPES.map((t) => (
          <button
            key={t.value}
            className={`chip ${type === t.value ? "active" : ""}`}
            onClick={() => handleType(t.value)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {(error || lookupError) && (
        <div className="error">{error || lookupError}</div>
      )}
      {loading && <p>Memuat...</p>}

      {!loading && !error && items.length === 0 && (
        <p className="empty">Belum ada transaksi.</p>
      )}

      <ul className="tx-list">
        {items.map((item) => (
          <TransactionItem
            key={item.id}
            item={item}
            onEdit={openEdit}
            onDelete={handleDelete}
          />
        ))}
      </ul>

      {meta && meta.last_page > 1 && (
        <div className="pagination">
          <button disabled={page <= 1} onClick={() => setPage(page - 1)}>
            Sebelumnya
          </button>
          <span>
            {meta.current_page} / {meta.last_page}
          </span>
          <button
            disabled={page >= meta.last_page}
            onClick={() => setPage(page + 1)}
          >
            Berikutnya
          </button>
        </div>
      )}

      <button
        className="fab"
        onClick={openCreate}
        disabled={!ready}
        aria-label="Tambah transaksi"
      >
        +
      </button>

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
    </>
  );
}