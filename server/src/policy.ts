// Role tertinggi pengguna di Discord; kosong berarti tidak boleh login.
export function resolveTitle(roles: string[], direksi: string, staff: string) {
  if (!direksi || !staff) return "";
  if (roles.includes(direksi)) return "Direksi";
  return roles.includes(staff) ? "Staff Management" : "";
}
export function allowedTransition(
  role: string,
  owner: boolean,
  status: string,
) {
  return role === "staff"
    ? ["Disetujui", "Ditolak", "Dibatalkan"].includes(status)
    : owner && status === "Dibatalkan";
}
// Event boleh dimulai pada menit berapa pun, paling lama setahun mendatang.
export function futureTime(date: string, time: string, now = Date.now()) {
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)
  )
    return false;
  const day = Date.parse(date + "T00:00:00Z");
  if (
    !Number.isFinite(day) ||
    new Date(day).toISOString().slice(0, 10) !== date
  )
    return false;
  const stamp = Date.parse(`${date}T${time}:00+07:00`);
  return Number.isFinite(stamp) && stamp > now && stamp < now + 366 * 86400000;
}
// Slot appointment selalu jam bulat.
export const futureDate = (date: string, time: string, now = Date.now()) =>
  time.endsWith(":00") && futureTime(date, time, now);
