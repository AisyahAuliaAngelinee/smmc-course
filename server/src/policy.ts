export function resolveRole(
  roles: string[],
  direksi: string,
  staff: string,
  fto: string,
) {
  if (!direksi || !staff) return "viewer";
  if (roles.includes(direksi)) return "staff";
  if (roles.includes(staff))
    return fto && roles.includes(fto) ? "staff" : "student";
  return "viewer";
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
