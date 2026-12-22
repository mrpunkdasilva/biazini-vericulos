import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminDashboard } from "@/components/admin-dashboard";
import { getServerSession } from "@/lib/auth";
import { listVehicles } from "@/lib/inventory";
import { listUsers } from "@/lib/users";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Painel Administrativo — Biazini Veículos",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const session = await getServerSession();
  if (!session) {
    redirect("/admin/login");
  }

  if (session.role !== "admin") {
    redirect("/vendedor");
  }

  const vehicles = listVehicles({ includeSold: true });
  const users = listUsers();
  return (
    <AdminDashboard
      initialVehicles={vehicles}
      initialUsers={users}
      session={session}
    />
  );
}
