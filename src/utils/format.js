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

const pad = (n) => String(n).padStart(2, "0");

const ymd = (d) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export function periodRange(period) {
  const now = new Date();

  if (period === "today") {
    const t = ymd(now);
    return { date_from: t, date_to: t };
  }

  const first = new Date(now.getFullYear(), now.getMonth(), 1);
  const last = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  return { date_from: ymd(first), date_to: ymd(last) };
}