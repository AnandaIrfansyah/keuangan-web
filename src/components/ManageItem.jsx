export default function ManageItem({ title, subtitle, onEdit, onDelete }) {
  return (
    <li className="tx-item">
      <div className="tx-row">
        <div className="tx-info">
          <strong>{title}</strong>
          {subtitle && <span className="tx-meta">{subtitle}</span>}
        </div>

        <div className="tx-actions">
          <button onClick={onEdit}>Ubah</button>
          <button className="danger" onClick={onDelete}>
            Hapus
          </button>
        </div>
      </div>
    </li>
  );
}