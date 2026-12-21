import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminDashboard } from "@/components/admin-dashboard";
import { getServerAdminSession } from "@/lib/auth";
import { listVehicles } from "@/lib/inventory";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Painel Administrativo",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const session = await getServerAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const vehicles = listVehicles({ includeSold: true });
  return <AdminDashboard initialVehicles={vehicles} adminEmail={session.email} />;
}
