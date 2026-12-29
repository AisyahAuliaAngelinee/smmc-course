// Login Discord di HP lewat aplikasinya, tempat pengguna sudah login, agar tidak terkena captcha di web.
// Skema discord:// tidak didokumentasikan Discord, jadi login lewat browser harus selalu tersedia.
export type Phone = "ios" | "android";
export function phoneType(userAgent: string, touchPoints: number) {
  if (/Android/i.test(userAgent)) return "android";
  if (/iPhone|iPad|iPod/i.test(userAgent)) return "ios";
  // iPad mengaku sebagai Mac; layar sentuh membedakannya.
  if (/Macintosh/i.test(userAgent) && touchPoints > 1) return "ios";
  return null;
}
export function discordAppUrl(authorizeUrl: string, phone: Phone) {
  const { search } = new URL(authorizeUrl);
  if (phone === "ios") return "discord://-/oauth2/authorize" + search;
  // Android kembali ke halaman web bila aplikasinya tidak terpasang.
  return (
    `intent://-/oauth2/authorize${search}#Intent;scheme=discord;package=com.discord;` +
    `S.browser_fallback_url=${encodeURIComponent(authorizeUrl)};end`
  );
}
