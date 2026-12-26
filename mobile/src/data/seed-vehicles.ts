import type { ImageSource } from "expo-image";
import type { Vehicle } from "@/lib/types";

export const LOCAL_VEHICLE_IMAGES: Record<string, number> = {
  "/vehicles/hyundai-hb20-2021.jpg": require("../../assets/images/vehicles/hyundai-hb20-2021.jpg"),
  "/vehicles/ford-ka-sedan-2020.jpg": require("../../assets/images/vehicles/ford-ka-sedan-2020.jpg"),
  "/vehicles/fiat-argo-2022.jpg": require("../../assets/images/vehicles/fiat-argo-2022.jpg"),
  "/vehicles/fiat-cronos-2022.jpg": require("../../assets/images/vehicles/fiat-cronos-2022.jpg"),
  "/vehicles/renault-duster-2022.jpg": require("../../assets/images/vehicles/renault-duster-2022.jpg"),
  "/vehicles/fiat-strada-2022.jpg": require("../../assets/images/vehicles/fiat-strada-2022.jpg"),
};

export function resolveVehicleImageSource(
  imagePath: string | undefined,
  apiBaseUrl: string
): ImageSource | number | undefined {
  if (!imagePath) return undefined;
  if (LOCAL_VEHICLE_IMAGES[imagePath]) {
    return LOCAL_VEHICLE_IMAGES[imagePath];
  }
  if (imagePath.startsWith("http://") || imagePath.startsWith("https://")) {
    return { uri: imagePath };
  }
  if (imagePath.startsWith("/")) {
    return { uri: `${apiBaseUrl.replace(/\/$/, "")}${imagePath}` };
  }
  return undefined;
}

export const SEED_VEHICLES: Vehicle[] = [
  {
    id: "veh-hb20-2021",
    slug: "hyundai-hb20-10-comfort-2021",
    brand: "Hyundai",
    model: "HB20",
    version: "1.0 Comfort Plus",
    year: "2021/2021",
    km: 48500,
    price: 53900,
    transmission: "Manual",
    fuel: "Flex",
    color: "Prata",
    category: "Hatch",
    status: "disponivel",
    highlight: "Baixa km · Revisado",
    description:
      "Hatch econômico, completo com multimídia, direção elétrica, ar-condicionado e histórico de revisões.",
    features: ["Ar-condicionado", "Direção elétrica", "Multimídia", "Airbag duplo", "ABS"],
    images: ["/vehicles/hyundai-hb20-2021.jpg"],
    createdAt: "2026-12-20T12:00:00.000Z",
    updatedAt: "2026-12-20T12:00:00.000Z",
  },
  {
    id: "veh-ka-sedan-2020",
    slug: "ford-ka-sedan-15-se-plus-2020",
    brand: "Ford",
    model: "Ka Sedan",
    version: "1.5 SE Plus",
    year: "2020/2020",
    km: 56000,
    price: 51900,
    transmission: "Manual",
    fuel: "Flex",
    color: "Branco",
    category: "Sedan",
    status: "disponivel",
    highlight: "Porta-malas amplo",
    description:
      "Sedan espaçoso para família ou aplicativo, motor 1.5 ágil, vidros elétricos nas 4 portas e sensor de ré.",
    features: ["Sensor de ré", "Vidros elétricos", "SYNC", "Ar-condicionado"],
    images: ["/vehicles/ford-ka-sedan-2020.jpg"],
    createdAt: "2026-12-20T12:00:00.000Z",
    updatedAt: "2026-12-20T12:00:00.000Z",
  },
  {
    id: "veh-argo-2022",
    slug: "fiat-argo-drive-13-2022",
    brand: "Fiat",
    model: "Argo",
    version: "1.3 Drive",
    year: "2022/2022",
    km: 38200,
    price: 62900,
    transmission: "Manual",
    fuel: "Flex",
    color: "Vermelho",
    category: "Hatch",
    status: "disponivel",
    highlight: "Único dono",
    description:
      "Visual esportivo, central multimídia Uconnect com Android Auto/Apple CarPlay e excelente consumo urbano.",
    features: ["CarPlay/Android Auto", "Volante multifuncional", "Computador de bordo", "ABS"],
    images: ["/vehicles/fiat-argo-2022.jpg"],
    createdAt: "2026-12-20T12:00:00.000Z",
    updatedAt: "2026-12-20T12:00:00.000Z",
  },
  {
    id: "veh-cronos-2022",
    slug: "fiat-cronos-drive-13-at-2022",
    brand: "Fiat",
    model: "Cronos",
    version: "1.3 Drive Automático",
    year: "2021/2022",
    km: 49100,
    price: 72900,
    transmission: "Automático",
    fuel: "Flex",
    color: "Cinza",
    category: "Sedan",
    status: "disponivel",
    highlight: "Câmbio CVT · Completo",
    description:
      "Sedan automático com porta-malas de 525 litros, ótimo custo-benefício para viagens e uso diário.",
    features: ["Câmbio automático", "Câmera de ré", "Piloto automático", "Multimídia"],
    images: ["/vehicles/fiat-cronos-2022.jpg"],
    createdAt: "2026-12-20T12:00:00.000Z",
    updatedAt: "2026-12-20T12:00:00.000Z",
  },
  {
    id: "veh-duster-2022",
    slug: "renault-duster-iconic-16-cvt-2022",
    brand: "Renault",
    model: "Duster",
    version: "1.6 Iconic CVT",
    year: "2021/2022",
    km: 44000,
    price: 78900,
    transmission: "Automático",
    fuel: "Flex",
    color: "Preto",
    category: "SUV",
    status: "disponivel",
    highlight: "Automático",
    description:
      "SUV robusto com suspensão elevada, câmera multiview, chave presencial e ótimo espaço interno.",
    features: ["Câmbio CVT", "Câmera de ré", "Piloto automático", "Rodas liga leve"],
    images: ["/vehicles/renault-duster-2022.jpg"],
    createdAt: "2026-12-20T12:00:00.000Z",
    updatedAt: "2026-12-20T12:00:00.000Z",
  },
  {
    id: "veh-strada-2022",
    slug: "fiat-strada-freedom-13-cd-2022",
    brand: "Fiat",
    model: "Strada",
    version: "1.3 Freedom Cabine Plus",
    year: "2022/2022",
    km: 41000,
    price: 84900,
    transmission: "Manual",
    fuel: "Flex",
    color: "Branco",
    category: "Utilitário",
    status: "disponivel",
    highlight: "Pronta para trabalho",
    description:
      "Picape líder de mercado, caçamba com protetor e capota marítima, ideal para comércio e serviços.",
    features: ["Capota marítima", "Protetor de caçamba", "Ar-condicionado", "Direção elétrica"],
    images: ["/vehicles/fiat-strada-2022.jpg"],
    createdAt: "2026-12-20T12:00:00.000Z",
    updatedAt: "2026-12-20T12:00:00.000Z",
  },
];
