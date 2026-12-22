import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminDashboard } from "@/components/admin-dashboard";
import { listAuditLogs } from "@/lib/audit";
import { getServerSession } from "@/lib/auth";
import { listVehicles } from "@/lib/inventory";
import { listLeads } from "@/lib/leads";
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
  const leads = listLeads();
  const auditLogs = listAuditLogs(80);
  return (
    <AdminDashboard
      initialVehicles={vehicles}
      initialUsers={users}
      initialLeads={leads}
      initialAuditLogs={auditLogs}
      session={session}
    />
  );
}
