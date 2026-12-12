import { Wallet } from "lucide-react";

export default function PageLoader() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#0a0a0a]">
      <div className="relative flex h-24 w-24 items-center justify-center">
        {/* Cincin gelombang (radar) yang memancar keluar */}
        <div className="absolute inset-0 animate-ping rounded-full border border-[#f59e0b]/40" style={{ animationDuration: '2s' }} />
        <div className="absolute inset-0 animate-ping rounded-full border border-[#f59e0b]/20" style={{ animationDuration: '2s', animationDelay: '0.5s' }} />
        
        {/* Logo Utama */}
        <div className="relative z-10 flex h-[72px] w-[72px] items-center justify-center rounded-2xl bg-[#f59e0b] text-[#0a0a0a] shadow-lg shadow-[#f59e0b]/30">
          <Wallet size={32} strokeWidth={2.5} />
        </div>
      </div>

      {/* Teks Loading */}
      <div className="mt-8 flex flex-col items-center gap-2">
        <p className="font-display text-lg font-bold tracking-tight text-[#fafafa]">
          Catatan Uang
        </p>
        <div className="flex items-center gap-1.5">
          <span className="text-sm text-[#737373]">Menyiapkan data</span>
          {/* Titik tiga yang berkedip bergantian */}
          <span className="flex gap-1">
            <span className="h-1 w-1 animate-bounce rounded-full bg-[#f59e0b]" style={{ animationDelay: "0ms" }} />
            <span className="h-1 w-1 animate-bounce rounded-full bg-[#f59e0b]" style={{ animationDelay: "150ms" }} />
            <span className="h-1 w-1 animate-bounce rounded-full bg-[#f59e0b]" style={{ animationDelay: "300ms" }} />
          </span>
        </div>
      </div>
    </div>
  );
}