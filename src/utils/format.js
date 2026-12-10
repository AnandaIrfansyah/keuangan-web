export const rupiah = (angka) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(angka);

export const tanggal = (teks) =>
  new Date(`${teks}T00:00:00`).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

export const tanggalPendek = (teks) =>
  new Date(`${teks}T00:00:00`).toLocaleDateString("id-ID", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });

const pad = (n) => String(n).padStart(2, "0");

export const ymd = (d) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export const ALL_PRESET = { value: "all", label: "Semua", title: "semua tanggal" };

export const PRESETS = [
  { value: "today", label: "Hari ini", title: "hari ini" },
  { value: "yesterday", label: "Kemarin", title: "kemarin" },
  { value: "last7", label: "7 hari", title: "7 hari terakhir" },
  { value: "month", label: "Bulan ini", title: "bulan ini" },
  { value: "lastMonth", label: "Bulan lalu", title: "bulan lalu" },
  { value: "custom", label: "Pilih tanggal", title: "periode ini" },
];

export function presetRange(preset) {
  const now = new Date();
  const y = now.getFullYear();
  const m = now.getMonth();
  const d = now.getDate();

  switch (preset) {
    case "today":
      return { from: ymd(now), to: ymd(now) };
    case "yesterday": {
      const t = ymd(new Date(y, m, d - 1));
      return { from: t, to: t };
    }
    case "last7":
      return { from: ymd(new Date(y, m, d - 6)), to: ymd(now) };
    case "month":
      return { from: ymd(new Date(y, m, 1)), to: ymd(new Date(y, m + 1, 0)) };
    case "lastMonth":
      return { from: ymd(new Date(y, m - 1, 1)), to: ymd(new Date(y, m, 0)) };
    default:
      return { from: "", to: "" };
  }
}