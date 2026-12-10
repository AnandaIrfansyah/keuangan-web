import { useState } from "react";
import { Plus, Tags } from "lucide-react";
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
      <div className="mb-4">
        <h1 className="m-0 font-display text-2xl font-bold text-[#fafafa]">
          Kategori
        </h1>
        <p className="m-0 mt-0.5 text-sm text-[#737373]">
          Atur jenis pemasukan dan pengeluaranmu
        </p>
      </div>

      <div className="mb-4 inline-flex rounded-full border border-[#262626] bg-[#141414] p-1">
        {TABS.map((t) => (
          <button
            key={t.value}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${
              tab === t.value
                ? "bg-[#f59e0b] text-[#0a0a0a]"
                : "text-[#737373] hover:text-[#fafafa]"
            }`}
            onClick={() => setTab(t.value)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {error && (
        <div className="mb-3 rounded-lg bg-red-500/10 px-3 py-2 text-sm text-[#ef4444]">
          {error}
        </div>
      )}

      {loading && categories.length === 0 && (
        <ul className="space-y-2">
          {[1, 2, 3].map((i) => (
            <li
              key={i}
              className="flex items-center gap-3 rounded-xl border border-[#262626] bg-[#141414] p-3.5"
            >
              <div className="h-10 w-10 shrink-0 animate-pulse rounded-full bg-[#1c1c1c]" />
              <div className="h-3 w-1/3 animate-pulse rounded bg-[#1c1c1c]" />
            </li>
          ))}
        </ul>
      )}

      {!loading && !error && categories.length === 0 && (
        <div className="rounded-xl border border-dashed border-[#262626] bg-[#141414]/50 py-12 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#1c1c1c]">
            <Tags size={20} className="text-[#737373]" />
          </div>
          <p className="m-0 text-sm font-semibold text-[#fafafa]">
            Belum ada kategori {label}
          </p>
          <p className="m-0 mt-1 text-xs text-[#737373]">
            Tambah kategori pertamamu
          </p>
        </div>
      )}

      <ul className={`space-y-2 ${loading && categories.length > 0 ? "opacity-50" : ""}`}>
        {categories.map((c) => (
          <ManageItem
            key={c.id}
            title={c.name}
            icon={Tags}
            onEdit={() => openEdit(c)}
            onDelete={() => handleDelete(c)}
          />
        ))}
      </ul>

      <button
        onClick={openCreate}
        aria-label="Tambah kategori"
        className="fixed right-4 bottom-[calc(76px+env(safe-area-inset-bottom))] z-20 flex h-14 w-14 items-center justify-center rounded-full bg-[#f59e0b] text-[#0a0a0a] shadow-lg shadow-[#f59e0b]/40 transition hover:bg-[#d97706] hover:scale-105 active:scale-95"
      >
        <Plus size={26} strokeWidth={2.5} />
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