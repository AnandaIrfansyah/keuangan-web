import { useState } from "react";
import {
  createCategory,
  deleteCategory,
  updateCategory,
} from "../api/categories";
import { useCategories } from "../hooks/useCategories";
import Modal from "../components/Modal";
import NameForm from "../components/NameForm";
import ManageItem from "../components/ManageItem";
import { confirmDelete, toast } from "../utils/notify";

const TABS = [
  { value: "expense", label: "Pengeluaran" },
  { value: "income", label: "Pemasukan" },
];

export default function Categories() {
  const [tab, setTab] = useState("expense");
  const [version, setVersion] = useState(0);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const { categories, loading, error } = useCategories(tab, version);

  const reload = () => setVersion((v) => v + 1);

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setFormOpen(true);
  };

    const handleSubmit = async (name) => {
    if (editing) {
      await updateCategory(editing.id, { name });
    } else {
      await createCategory({ type: tab, name });
    }
    setFormOpen(false);
    reload();
    toast.success(editing ? "Kategori diperbarui" : "Kategori ditambahkan");
  };

  const handleDelete = async (item) => {
    const ok = await confirmDelete(`Kategori "${item.name}" akan dihapus.`);
    if (!ok) return;

    try {
      await deleteCategory(item.id);
      reload();
      toast.success("Kategori dihapus");
    } catch (err) {
      toast.error(err.response?.data?.message || "Gagal menghapus kategori");
    }
  };

  const label = TABS.find((t) => t.value === tab).label.toLowerCase();

  return (
    <>
      <h1>Kategori</h1>
      <p>Atur jenis pemasukan dan pengeluaranmu.</p>

      <div className="chips">
        {TABS.map((t) => (
          <button
            key={t.value}
            className={`chip ${tab === t.value ? "active" : ""}`}
            onClick={() => setTab(t.value)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {error && <div className="error">{error}</div>}
      {loading && categories.length === 0 && <p>Memuat...</p>}

      <ul className={`tx-list ${loading ? "dim" : ""}`}>
        {categories.map((c) => (
          <ManageItem
            key={c.id}
            title={c.name}
            onEdit={() => openEdit(c)}
            onDelete={() => handleDelete(c)}
          />
        ))}
      </ul>

      <button
        className="fab"
        onClick={openCreate}
        aria-label="Tambah kategori"
      >
        +
      </button>

      {formOpen && (
        <Modal
          title={editing ? "Ubah Kategori" : `Kategori ${label} baru`}
          onClose={() => setFormOpen(false)}
        >
          <NameForm
            initialName={editing?.name ?? ""}
            submitLabel={editing ? "Simpan perubahan" : "Tambah"}
            onSubmit={handleSubmit}
          />
        </Modal>
      )}
    </>
  );
}