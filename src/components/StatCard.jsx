import { rupiah } from "../utils/format";
import { TONE_CLASS } from "../utils/tone";

export default function StatCard({ label, value, tone, big = false }) {
  return (
    <div className="flex flex-col gap-1 rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-100">
      <span className="text-xs font-medium text-slate-500">{label}</span>
      <span
        className={`font-bold ${big ? "text-2xl" : "text-lg"} ${
          TONE_CLASS[tone] ?? "text-slate-900"
        }`}
      >
        {rupiah(value)}
      </span>
    </div>
  );
}