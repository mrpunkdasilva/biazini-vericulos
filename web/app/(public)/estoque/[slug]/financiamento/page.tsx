import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FinancingSimulator } from "@/components/financing-simulator";
import { getVehicleBySlug } from "@/lib/inventory";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const vehicle = getVehicleBySlug(slug);
  if (!vehicle) {
    return { title: "Veículo não encontrado" };
  }

  return {
    title: `Simular financiamento — ${vehicle.brand} ${vehicle.model} ${vehicle.year}`,
    description: `Simule entrada, parcelas e troca para ${vehicle.brand} ${vehicle.model} ${vehicle.year} na Biazini Veículos em Franco da Rocha - SP.`,
    robots: { index: false, follow: true },
  };
}

export default async function VehicleFinancingPage({ params }: PageProps) {
  const { slug } = await params;
  const vehicle = getVehicleBySlug(slug);
  if (!vehicle) {
    notFound();
  }

  return <FinancingSimulator vehicle={vehicle} />;
}
