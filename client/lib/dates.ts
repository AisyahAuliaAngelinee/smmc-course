const pad = (n: number) => String(n).padStart(2, "0");
// Tanggal lokal sebagai YYYY-MM-DD, seperti yang disimpan server.
export const iso = (d: Date) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const fromIso = (date: string) => new Date(date + "T00:00:00");
// Semua jadwal memakai WIB, apa pun zona waktu perangkat.
export const today = () =>
  new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });
export const range = (length: number) =>
  Array.from({ length }, (_, i) => ({ value: pad(i), label: pad(i) }));
