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
export function futureDate(date: string, time: string, now = Date.now()) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:00$/.test(time))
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
