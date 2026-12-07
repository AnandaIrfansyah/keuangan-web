import { rupiah, tanggal } from "../utils/format";

export default function TransactionItem({ item, onEdit, onDelete }) {
  const isIncome = item.type === "income";
  const hasActions = onEdit && onDelete;

  return (
    <li className="tx-item">
      <div className="tx-row">
        <div className="tx-info">
          <strong>{item.category.name}</strong>
          <span className="tx-meta">
            {tanggal(item.date)} · {item.wallet.name}
          </span>
          {item.note && <span className="tx-note">{item.note}</span>}
        </div>

        <div className={`tx-amount ${isIncome ? "income" : "expense"}`}>
          {isIncome ? "+" : "-"}
          {rupiah(item.amount)}
        </div>
      </div>

      {hasActions && (
        <div className="tx-actions">
          <button onClick={() => onEdit(item)}>Ubah</button>
          <button className="danger" onClick={() => onDelete(item)}>
            Hapus
          </button>
        </div>
      )}
    </li>
  );
}