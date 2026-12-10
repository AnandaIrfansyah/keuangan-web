import { Pencil, Trash2 } from "lucide-react";

export default function ManageItem({ title, subtitle, icon: Icon, onEdit, onDelete }) {
  return (
    <li className="rounded-xl border border-[#262626] bg-[#141414] transition hover:border-[#333333]">
      <div className="flex items-center gap-3 p-3.5">
        {Icon && (
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#f59e0b]/15 text-[#f59e0b]">
            <Icon size={18} strokeWidth={2.2} />
          </div>
        )}

        <div className="min-w-0 flex-1">
          <strong className="block truncate text-sm font-semibold text-[#fafafa]">
            {title}
          </strong>
          {subtitle && (
            <span className="mt-0.5 block truncate text-xs text-[#737373]">
              {subtitle}
            </span>
          )}
        </div>

        <div className="flex shrink-0 gap-1">
          <button
            onClick={onEdit}
            aria-label="Ubah"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#737373] transition hover:bg-[#1c1c1c] hover:text-[#fafafa]"
          >
            <Pencil size={15} />
          </button>
          <button
            onClick={onDelete}
            aria-label="Hapus"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#737373] transition hover:bg-[#ef4444]/10 hover:text-[#ef4444]"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>
    </li>
  );
}