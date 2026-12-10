import { PRESETS, presetRange } from "../utils/format";

const chipBase =
  "shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition";
const chipOn = "border-[#f59e0b] bg-[#f59e0b] text-[#0a0a0a]";
const chipOff =
  "border-[#262626] bg-[#141414] text-[#a1a1a1] hover:border-[#333333] hover:text-[#fafafa]";

const dateInput =
  "min-w-0 flex-1 rounded-xl border border-[#262626] bg-[#141414] px-3 py-2 text-sm text-[#fafafa] outline-none transition [color-scheme:dark] focus:border-[#f59e0b] focus:ring-4 focus:ring-[#f59e0b]/20";

export default function PeriodPicker({ value, onChange, presets = PRESETS }) {
  const selectPreset = (p) => {
    if (p.value === "custom") {
      const base = value.from ? value : presetRange("today");
      onChange({ preset: "custom", from: base.from, to: base.to });
      return;
    }
    onChange({ preset: p.value, ...presetRange(p.value) });
  };

  const changeFrom = (e) => {
    const from = e.target.value;
    if (!from) return;
    onChange({ preset: "custom", from, to: value.to < from ? from : value.to });
  };

  const changeTo = (e) => {
    const to = e.target.value;
    if (!to) return;
    onChange({ preset: "custom", from: value.from > to ? to : value.from, to });
  };

  return (
    <div className="space-y-2">
      <div className="flex gap-2 overflow-x-auto pb-1">
        {presets.map((p) => (
          <button
            key={p.value}
            onClick={() => selectPreset(p)}
            className={`${chipBase} ${value.preset === p.value ? chipOn : chipOff}`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {value.preset === "custom" && (
        <div className="flex items-center gap-2">
          <input type="date" value={value.from} onChange={changeFrom} className={dateInput} />
          <span className="text-xs text-[#737373]">s/d</span>
          <input type="date" value={value.to} onChange={changeTo} className={dateInput} />
        </div>
      )}
    </div>
  );
}