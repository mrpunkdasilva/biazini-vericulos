import type { Metadata } from "next";
import { CatalogBrowser } from "@/components/catalog-browser";
import { listVehicles } from "@/lib/inventory";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Estoque de Seminovos",
  description:
    "Confira os carros seminovos disponíveis na Biazini Veículos em Franco da Rocha - SP. Filtre por categoria ou faixa de preço e chame no WhatsApp.",
  alternates: {
    canonical: "/estoque",
  },
};

export default function EstoquePage() {
  const vehicles = listVehicles({ includeSold: false });
  return <CatalogBrowser vehicles={vehicles} />;
}
