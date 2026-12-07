import { useState } from "react";
import { ArrowLeftRight } from "lucide-react";
import { createWallet, deleteWallet, updateWallet } from "../api/wallets";
import {
  createTransfer,
  deleteTransfer,
  updateTransfer,
} from "../api/transfers";
import { useWallets } from "../hooks/useWallets";
import { useTransfers } from "../hooks/useTransfers";
import { confirmDelete, toast } from "../utils/notify";
import { rupiah, tanggal } from "../utils/format";
import Modal from "../components/Modal";
import WalletForm from "../components/WalletForm";
import TransferForm from "../components/TransferForm";
import ManageItem from "../components/ManageItem";

export default function Wallets() {
  const [version, setVersion] = useState(0);
  const [modal, setModal] = useState(null); // { kind: "wallet" | "transfer", item }

  const { wallets, loading, error } = useWallets(version);
  const { transfers, error: transferError } = useTransfers(version);

  const reload = () => setVersion((v) => v + 1);
  const closeModal = () => setModal(null);

  const saveWallet = async (payload) => {
    const editing = modal.item;
    if (editing) {
      await updateWallet(editing.id, payload);
    } else {
      await createWallet(payload);
    }
    closeModal();
    reload();
    toast.success(editing ? "Dompet diperbarui" : "Dompet ditambahkan");
  };

  const saveTransfer = async (payload) => {
    const editing = modal.item;
    if (editing) {
      await updateTransfer(editing.id, payload);
    } else {
      await createTransfer(payload);
    }
    closeModal();
    reload();
    toast.success(editing ? "Transfer diperbarui" : "Transfer dicatat");
  };

  const handleDeleteWallet = async (item) => {
    const ok = await confirmDelete(`Dompet "${item.name}" akan dihapus.`);
    if (!ok) return;

    try {
      await deleteWallet(item.id);
      reload();
      toast.success("Dompet dihapus");
    } catch (err) {
      toast.error(err.response?.data?.message || "Gagal menghapus dompet");
    }
  };

  const handleDeleteTransfer = async (item) => {
    const ok = await confirmDelete(
      `Transfer ${rupiah(item.amount)} dari ${item.from_wallet.name} ke ${item.to_wallet.name} akan dihapus.`
    );
    if (!ok) return;

    try {
      await deleteTransfer(item.id);
      reload();
      toast.success("Transfer dihapus");
    } catch (err) {
      toast.error(err.response?.data?.message || "Gagal menghapus transfer");
    }
  };

  const total = wallets.reduce((sum, w) => sum + w.balance, 0);

  return (
    <>
      <h1>Dompet</h1>
      <p>Tempat uangmu disimpan: tunai, rekening, saldo aplikasi.</p>

      <button
        className="btn"
        style={{ marginBottom: 16 }}
        disabled={wallets.length < 2}
        onClick={() => setModal({ kind: "transfer", item: null })}
      >
        <ArrowLeftRight size={16} style={{ verticalAlign: "middle" }} /> Transfer antar dompet
      </button>

      {error && <div className="error">{error}</div>}
      {loading && wallets.length === 0 && <p>Memuat...</p>}

      <ul className={`tx-list ${loading ? "dim" : ""}`}>
        {wallets.map((w) => (
          <ManageItem
            key={w.id}
            title={w.name}
            subtitle={`Saldo ${rupiah(w.balance)}`}
            onEdit={() => setModal({ kind: "wallet", item: w })}
            onDelete={() => handleDeleteWallet(w)}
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

      <h2 className="section-title">Riwayat transfer</h2>
      {transferError && <div className="error">{transferError}</div>}

      {transfers.length === 0 ? (
        <p className="empty">Belum ada transfer.</p>
      ) : (
        <ul className="tx-list">
          {transfers.map((t) => (
            <ManageItem
              key={t.id}
              title={`${t.from_wallet.name} → ${t.to_wallet.name}`}
              subtitle={`${rupiah(t.amount)} · ${tanggal(t.date)}${
                t.note ? ` · ${t.note}` : ""
              }`}
              onEdit={() => setModal({ kind: "transfer", item: t })}
              onDelete={() => handleDeleteTransfer(t)}
            />
          ))}
        </ul>
      )}

      <button
        className="fab"
        onClick={() => setModal({ kind: "wallet", item: null })}
        aria-label="Tambah dompet"
      >
        +
      </button>

      {modal?.kind === "wallet" && (
        <Modal
          title={modal.item ? "Ubah Dompet" : "Dompet baru"}
          onClose={closeModal}
        >
          <WalletForm initial={modal.item} onSubmit={saveWallet} />
        </Modal>
      )}

      {modal?.kind === "transfer" && (
        <Modal
          title={modal.item ? "Ubah Transfer" : "Transfer antar dompet"}
          onClose={closeModal}
        >
          <TransferForm
            initial={modal.item}
            wallets={wallets}
            onSubmit={saveTransfer}
          />
        </Modal>
      )}
    </>
  );
}