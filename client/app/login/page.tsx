import type { Metadata } from "next";
import Login from "@/components/login";
export const metadata: Metadata = { title: "Login Diklat — SMMC Course" };
export default function Page() {
  return <Login />;
}
