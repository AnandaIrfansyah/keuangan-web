import { useState } from "react";
import { createWallet, deleteWallet, updateWallet } from "../api/wallets";
import { useWallets } from "../hooks/useWallets";
import { rupiah } from "../utils/format";
import Modal from "../components/Modal";
import NameForm from "../components/NameForm";
import ManageItem from "../components/ManageItem";

export default function Wallets() {
  const [version, setVersion] = useState(0);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [message, setMessage] = useState("");

  const { wallets, loading, error } = useWallets(version);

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
      await updateWallet(editing.id, { name });
    } else {
      await createWallet({ name });
    }
    setFormOpen(false);
    reload();
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Hapus dompet "${item.name}"?`)) return;

    setMessage("");
    try {
      await deleteWallet(item.id);
      reload();
    } catch (err) {
      setMessage(err.response?.data?.message || "Gagal menghapus dompet");
    }
  };

  const total = wallets.reduce((sum, w) => sum + w.balance, 0);

  return (
    <>
      <h1>Dompet</h1>
      <p>Tempat uangmu disimpan: tunai, rekening, saldo aplikasi.</p>

      {(error || message) && <div className="error">{error || message}</div>}
      {loading && wallets.length === 0 && <p>Memuat...</p>}

      <ul className={`tx-list ${loading ? "dim" : ""}`}>
        {wallets.map((w) => (
          <ManageItem
            key={w.id}
            title={w.name}
            subtitle={`Saldo ${rupiah(w.balance)}`}
            onEdit={() => openEdit(w)}
            onDelete={() => handleDelete(w)}
          />
        ))}
      </ul>

      {wallets.length > 0 && (
        <div className="card work-card">
          <div className="work-row work-net" style={{ border: 0, margin: 0, padding: 0 }}>
            <span>Total saldo</span>
            <span>{rupiah(total)}</span>
          </div>
        </div>
      )}

      <button className="fab" onClick={openCreate} aria-label="Tambah dompet">
        +
      </button>

      {formOpen && (
        <Modal
          title={editing ? "Ubah Dompet" : "Dompet baru"}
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