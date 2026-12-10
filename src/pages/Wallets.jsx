import { useState } from "react";
import { ArrowLeftRight, Plus, Wallet } from "lucide-react";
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
  const [modal, setModal] = useState(null);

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

  const total = wallets.reduce((sum, w) => sum + Number(w.balance), 0);

  return (
    <>
      <div className="mb-4">
        <h1 className="m-0 font-display text-2xl font-bold text-[#fafafa]">
          Dompet
        </h1>
        <p className="m-0 mt-0.5 text-sm text-[#737373]">
          Tempat uangmu disimpan: tunai, rekening, saldo aplikasi
        </p>
      </div>

      <button
        disabled={wallets.length < 2}
        onClick={() => setModal({ kind: "transfer", item: null })}
        className="mb-4 flex w-full items-center justify-center gap-2 rounded-xl border border-[#262626] bg-[#141414] py-3 text-sm font-semibold text-[#fafafa] transition hover:border-[#333333] hover:bg-[#1c1c1c] disabled:cursor-not-allowed disabled:opacity-40"
      >
        <ArrowLeftRight size={16} className="text-[#f59e0b]" />
        Transfer antar dompet
      </button>

      {error && (
        <div className="mb-3 rounded-lg bg-red-500/10 px-3 py-2 text-sm text-[#ef4444]">
          {error}
        </div>
      )}

      {loading && wallets.length === 0 && (
        <ul className="space-y-2">
          {[1, 2].map((i) => (
            <li
              key={i}
              className="flex items-center gap-3 rounded-xl border border-[#262626] bg-[#141414] p-3.5"
            >
              <div className="h-10 w-10 shrink-0 animate-pulse rounded-full bg-[#1c1c1c]" />
              <div className="flex-1 space-y-2">
                <div className="h-3 w-1/3 animate-pulse rounded bg-[#1c1c1c]" />
                <div className="h-2.5 w-1/2 animate-pulse rounded bg-[#1c1c1c]" />
              </div>
            </li>
          ))}
        </ul>
      )}

      {!loading && !error && wallets.length === 0 && (
        <div className="rounded-xl border border-dashed border-[#262626] bg-[#141414]/50 py-12 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#1c1c1c]">
            <Wallet size={20} className="text-[#737373]" />
          </div>
          <p className="m-0 text-sm font-semibold text-[#fafafa]">
            Belum ada dompet
          </p>
          <p className="m-0 mt-1 text-xs text-[#737373]">
            Tambah dompet pertamamu
          </p>
        </div>
      )}

      <ul className={`space-y-2 ${loading && wallets.length > 0 ? "opacity-50" : ""}`}>
        {wallets.map((w) => (
          <ManageItem
            key={w.id}
            title={w.name}
            subtitle={`Saldo ${rupiah(w.balance)}`}
            icon={Wallet}
            onEdit={() => setModal({ kind: "wallet", item: w })}
            onDelete={() => handleDeleteWallet(w)}
          />
        ))}
      </ul>

      {wallets.length > 0 && (
        <div className="mt-3 rounded-xl border border-[#f59e0b]/30 bg-gradient-to-br from-[#1c1c1c] to-[#141414] p-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-[#a1a1a1]">
              Total saldo
            </span>
            <span className="font-display text-lg font-bold text-[#fafafa]">
              {rupiah(total)}
            </span>
          </div>
        </div>
      )}

      <h2 className="mt-6 mb-2 font-display text-base font-bold text-[#fafafa]">
        Riwayat transfer
      </h2>

      {transferError && (
        <div className="mb-3 rounded-lg bg-red-500/10 px-3 py-2 text-sm text-[#ef4444]">
          {transferError}
        </div>
      )}

      {transfers.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#262626] bg-[#141414]/50 py-8 text-center">
          <p className="m-0 text-sm text-[#737373]">Belum ada transfer.</p>
        </div>
      ) : (
        <ul className="space-y-2">
          {transfers.map((t) => (
            <ManageItem
              key={t.id}
              title={`${t.from_wallet.name} → ${t.to_wallet.name}`}
              subtitle={`${rupiah(t.amount)} · ${tanggal(t.date)}${
                t.note ? ` · ${t.note}` : ""
              }`}
              icon={ArrowLeftRight}
              onEdit={() => setModal({ kind: "transfer", item: t })}
              onDelete={() => handleDeleteTransfer(t)}
            />
          ))}
        </ul>
      )}

      <button
        onClick={() => setModal({ kind: "wallet", item: null })}
        aria-label="Tambah dompet"
        className="fixed right-4 bottom-[calc(76px+env(safe-area-inset-bottom))] z-20 flex h-14 w-14 items-center justify-center rounded-full bg-[#f59e0b] text-[#0a0a0a] shadow-lg shadow-[#f59e0b]/40 transition hover:bg-[#d97706] hover:scale-105 active:scale-95"
      >
        <Plus size={26} strokeWidth={2.5} />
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