import { rupiah } from "../utils/format";

export default function StatCard({ label, value, tone, big = false }) {
  return (
    <div className={`stat ${big ? "stat-big" : ""}`}>
      <span className="stat-label">{label}</span>
      <span className={`stat-value ${tone ? `tone-${tone}` : ""}`}>
        {rupiah(value)}
      </span>
    </div>
  );
}