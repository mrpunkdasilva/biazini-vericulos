import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminLoginForm } from "@/components/admin-login-form";
import { getServerAdminSession } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Login Administrativo",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage() {
  const session = await getServerAdminSession();
  if (session) {
    redirect("/admin");
  }

  return <AdminLoginForm />;
}
