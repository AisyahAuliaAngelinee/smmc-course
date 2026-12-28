import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "SMMC Course — Learn. Practice. Care.",
  description: "Portal pembelajaran dan Diklat Rumah Sakit Satu Mimpi.",
};
// Dijalankan sebelum halaman digambar agar tema tidak berkedip. Kunci sama dengan lib/preferences.
const applyPreferences = `try{var e=document.documentElement;if(localStorage.getItem("smmc-theme")==="dark")e.dataset.theme="dark";if(localStorage.getItem("smmc-lang")==="en")e.lang="en"}catch(_){}`;
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: applyPreferences }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
