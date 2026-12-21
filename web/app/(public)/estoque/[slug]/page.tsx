import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { VehicleDetailView } from "@/components/vehicle-detail-actions";
import { formatPriceBRL } from "@/lib/format";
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

  const title = `${vehicle.brand} ${vehicle.model} ${vehicle.year}`;
  return {
    title,
    description: `${title} (${vehicle.version}) por ${formatPriceBRL(vehicle.price)} na Biazini Veículos em Franco da Rocha - SP.`,
    alternates: {
      canonical: `/estoque/${vehicle.slug}`,
    },
  };
}

export default async function VehicleDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const vehicle = getVehicleBySlug(slug);
  if (!vehicle) {
    notFound();
  }

  return <VehicleDetailView vehicle={vehicle} />;
}
