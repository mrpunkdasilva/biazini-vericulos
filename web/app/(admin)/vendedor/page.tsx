import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SellerDashboard } from "@/components/seller-dashboard";
import { getServerSession } from "@/lib/auth";
import { listVehicles } from "@/lib/inventory";
import { listLeads } from "@/lib/leads";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Balcão de Vendas — Biazini Veículos",
  robots: { index: false, follow: false },
};

export default async function SellerPage() {
  const session = await getServerSession();
  if (!session) {
    redirect("/vendedor/login");
  }

  const activeVehicles = listVehicles({ includeSold: false });
  const leads = listLeads();
  return (
    <SellerDashboard
      initialVehicles={activeVehicles}
      initialLeads={leads}
      session={session}
    />
  );
}
