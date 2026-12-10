import {
  ArrowDownLeft,
  ArrowUpRight,
  Bike,
  Coffee,
  Fuel,
  Home,
  MoreHorizontal,
  ShoppingBag,
  Utensils,
  Wrench,
  Zap,
} from "lucide-react";
import { rupiah, tanggal } from "../utils/format";

// Mapping nama kategori → icon. Fallback ke ShoppingBag kalau tidak ketemu.
const CATEGORY_ICON = {
  "Pendapatan ShopeeFood": Bike,
  Bensin: Fuel,
  Oli: Wrench,
  "Service Motor": Wrench,
  Makan: Utensils,
  "Makanan": Utensils,
  Minuman: Coffee,
  Kopi: Coffee,
  Belanja: ShoppingBag,
  Listrik: Zap,
  "Biaya Rumah": Home,
};

function iconFor(name) {
  return CATEGORY_ICON[name] ?? ShoppingBag;
}

export default function TransactionItem({ item, onEdit, onDelete }) {
  const isIncome = item.type === "income";
  const hasActions = onEdit && onDelete;
  const Icon = iconFor(item.category.name);

  return (
    <li className="rounded-xl border border-[#262626] bg-[#141414] transition hover:border-[#333333]">
      <div className="flex items-center gap-3 p-3.5">
        {/* Icon kategori */}
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
            isIncome
              ? "bg-[#10b981]/15 text-[#10b981]"
              : "bg-[#f59e0b]/15 text-[#f59e0b]"
          }`}
        >
          <Icon size={18} strokeWidth={2.2} />
        </div>

        {/* Info */}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            {isIncome ? (
              <ArrowDownLeft size={13} className="shrink-0 text-[#10b981]" />
            ) : (
              <ArrowUpRight size={13} className="shrink-0 text-[#ef4444]" />
            )}
            <strong className="truncate text-sm font-semibold text-[#fafafa]">
              {item.category.name}
            </strong>
          </div>
          <span className="mt-0.5 block truncate text-xs text-[#737373]">
            {tanggal(item.date)} · {item.wallet.name}
          </span>
          {item.note && (
            <span className="mt-0.5 block truncate text-xs text-[#a1a1a1]">
              {item.note}
            </span>
          )}
        </div>

        {/* Amount */}
        <div
          className={`shrink-0 text-right font-display text-sm font-bold ${
            isIncome ? "text-[#10b981]" : "text-[#ef4444]"
          }`}
        >
          {isIncome ? "+" : "-"}
          {rupiah(item.amount)}
        </div>
      </div>

      {hasActions && (
        <div className="flex gap-2 border-t border-[#262626] px-3.5 py-2">
          <button
            onClick={() => onEdit(item)}
            className="flex-1 rounded-lg border border-[#262626] bg-[#1c1c1c] py-1.5 text-xs font-medium text-[#a1a1a1] transition hover:border-[#333333] hover:text-[#fafafa]"
          >
            Ubah
          </button>
          <button
            onClick={() => onDelete(item)}
            className="flex-1 rounded-lg border border-[#ef4444]/30 bg-[#ef4444]/5 py-1.5 text-xs font-medium text-[#ef4444] transition hover:bg-[#ef4444]/10"
          >
            Hapus
          </button>
        </div>
      )}
    </li>
  );
}