import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "SMMC Course — Learn. Practice. Care.",
  description: "Portal pembelajaran dan Diklat Rumah Sakit Satu Mimpi.",
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
