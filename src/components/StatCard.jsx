import { rupiah } from "../utils/format";
import { TONE_CLASS } from "../utils/tone";

export default function StatCard({ label, value, tone, big = false }) {
  return (
    <div className="flex flex-col gap-1.5 rounded-xl border border-[#262626] bg-[#141414] p-4">
      <span className="text-xs font-medium uppercase tracking-wide text-[#737373]">
        {label}
      </span>
      <span
        className={`font-display font-bold ${big ? "text-2xl" : "text-lg"} ${
          TONE_CLASS[tone] ?? "text-[#fafafa]"
        }`}
      >
        {rupiah(value)}
      </span>
    </div>
  );
}