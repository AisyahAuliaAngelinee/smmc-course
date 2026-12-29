"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Activity, ArrowLeft, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { Button } from "./ui/button";
import Preferences from "./preferences";
import { DEMO_ROLE_KEY, demo } from "@/lib/demo";
import { usePreferences } from "@/lib/preferences";
export default function Login() {
  const { tr } = usePreferences();
  const router = useRouter();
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
            <a className="button" href="/api/auth/discord">
              {tr("Masuk dengan Discord", "Log in with Discord")}{" "}
              <ArrowRight size={17} />
            </a>
            <small>
              {tr(
                "Khusus role Direksi atau Staff Management di server SMMC.",
                "Only for the Direksi or Staff Management role on the SMMC server.",
              )}
            </small>
            {/* Verifikasi manusia di HP milik Discord dan sering gagal di browser dalam aplikasi. */}
            <div className="info-box login-tip">
              {tr(
                "Terpental saat verifikasi “Are you human”? Buka portal ini langsung di Chrome atau Safari, bukan dari dalam aplikasi Discord. Login dulu di ",
                "Sent back at the “Are you human” check? Open this portal directly in Chrome or Safari, not inside the Discord app. Log in first at ",
              )}
              <a
                href="https://discord.com/login"
                target="_blank"
                rel="noreferrer"
              >
                discord.com
              </a>
              {tr(
                " pada browser yang sama, lalu kembali ke sini.",
                " in the same browser, then come back here.",
              )}
            </div>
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
