"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Activity, ArrowLeft, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { Button } from "./ui/button";
import Preferences from "./preferences";
import { api } from "@/lib/api";
import { DEMO_ROLE_KEY, demo } from "@/lib/demo";
import { discordAppUrl, phoneType, type Phone } from "@/lib/discord-app";
import { usePreferences } from "@/lib/preferences";
// Alamat login berlaku 10 menit; yang hampir habis disiapkan ulang.
const URL_AGE = 5 * 60000;
const prepare = () => ({
  at: Date.now(),
  url: api("GET", "/auth/discord/url").then(
    (r): string => r.url,
    () => "",
  ),
});
export default function Login() {
  const { tr } = usePreferences();
  const router = useRouter();
  const [phone, setPhone] = useState<Phone | null>(null),
    // Discord kembali ke browser yang berbeda dari tempat login dimulai.
    [again, setAgain] = useState(false);
  // Disiapkan sebelum tombol ditekan karena browser hanya membuka aplikasi langsung dari ketukan.
  const login = useRef<ReturnType<typeof prepare> | null>(null);
  useEffect(() => {
    if (demo) return;
    setAgain(new URLSearchParams(location.search).has("again"));
    const type = phoneType(navigator.userAgent, navigator.maxTouchPoints);
    setPhone(type);
    if (type) login.current ??= prepare();
  }, []);
  async function openApp(type: Phone) {
    if (!login.current || Date.now() - login.current.at > URL_AGE)
      login.current = prepare();
    const url = await login.current.url;
    if (!url) login.current = null;
    location.href = url ? discordAppUrl(url, type) : "/api/auth/discord";
  }
  return (
    <main className="login-page">
      <Preferences />
      <section className="login-card">
        <span className="brand-mark">
          <Activity size={25} />
        </span>
        <h1>{tr("Login Diklat", "Diklat Login")}</h1>
        <p>
          {tr(
            "Khusus tim Diklat untuk menambah materi serta menerbitkan pengumuman dan event. Murid dapat belajar tanpa login.",
            "For the Diklat team to add material and publish announcements and events. Students can learn without logging in.",
          )}
        </p>
        {demo ? (
          <>
            <Button
              onClick={() => {
                sessionStorage.setItem(DEMO_ROLE_KEY, "staff");
                toast.success(tr("Berhasil login.", "You are logged in."));
                router.push("/");
              }}
            >
              {tr("Masuk sebagai Diklat", "Log in as Diklat")}{" "}
              <ArrowRight size={17} />
            </Button>
            <small>
              {tr(
                "Mode demo: login hanya simulasi, tanpa akun Discord.",
                "Demo mode: login is simulated, no Discord account needed.",
              )}
            </small>
          </>
        ) : (
          <>
            {again && (
              <div className="info-box login-tip" role="status">
                {tr(
                  "Satu langkah lagi: Discord kembali ke browser yang berbeda. Tekan Masuk dengan Discord sekali lagi untuk menyelesaikan login.",
                  "One more step: Discord returned to a different browser. Press Log in with Discord once more to finish logging in.",
                )}
              </div>
            )}
            <a
              className="button"
              href="/api/auth/discord"
              onClick={(e) => {
                if (!phone) return;
                e.preventDefault();
                openApp(phone);
              }}
            >
              {tr("Masuk dengan Discord", "Log in with Discord")}{" "}
              <ArrowRight size={17} />
            </a>
            <small>
              {tr(
                "Khusus role Direksi atau Staff Management di server SMMC.",
                "Only for the Direksi or Staff Management role on the SMMC server.",
              )}
            </small>
            {phone && (
              <div className="info-box login-tip">
                {tr(
                  "Tombol di atas membuka aplikasi Discord; tekan Authorize di sana. Aplikasi tidak terbuka? ",
                  "The button above opens the Discord app; press Authorize there. App did not open? ",
                )}
                <a href="/api/auth/discord">
                  {tr("Masuk lewat browser", "Log in through the browser")}
                </a>
              </div>
            )}
          </>
        )}
        <div className="login-links">
          <Link href="/">
            <ArrowLeft size={15} /> {tr("Kembali", "Back")}
          </Link>
          <Link href="/?contact=1">
            {tr(
              "Belum punya akses? Hubungi Direksi",
              "No access yet? Contact the Board",
            )}
          </Link>
        </div>
      </section>
    </main>
  );
}
