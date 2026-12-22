import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminLoginForm } from "@/components/admin-login-form";
import { getServerSession } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Login do Vendedor — Biazini Veículos",
  robots: { index: false, follow: false },
};

export default async function SellerLoginPage() {
  const session = await getServerSession();
  if (session) {
    redirect(session.role === "admin" ? "/admin" : "/vendedor");
  }

  return <AdminLoginForm portal="vendedor" />;
}
