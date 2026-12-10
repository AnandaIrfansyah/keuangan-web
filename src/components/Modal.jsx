import { useEffect } from "react";
import { X } from "lucide-react";

export default function Modal({ title, onClose, children }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    // Lock scroll saat modal buka
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-30 flex items-end justify-center bg-black/70 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-t-2xl border border-[#262626] border-b-0 bg-[#1c1c1c] pb-[calc(20px+env(safe-area-inset-bottom))] max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drag handle */}
        <div className="flex justify-center pt-3 pb-1">
          <div className="h-1 w-10 rounded-full bg-[#333333]" />
        </div>

        <div className="flex items-center justify-between px-4 pt-1 pb-4">
          <h2 className="m-0 font-display text-lg font-bold text-[#fafafa]">
            {title}
          </h2>
          <button
            onClick={onClose}
            aria-label="Tutup"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#737373] transition hover:bg-[#262626] hover:text-[#fafafa]"
          >
            <X size={18} />
          </button>
        </div>

        <div className="px-4">{children}</div>
      </div>
    </div>
  );
}