import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const rootDir = process.cwd();
const envPath = path.join(rootDir, ".env.local");
const inventoryPath = path.join(rootDir, "data", "inventory.json");

const DEFAULT_ADMIN_EMAIL = "admin@biaziniveiculos.com.br";
const DEFAULT_ADMIN_PASSWORD = "biazini2026";

if (!fs.existsSync(envPath)) {
  const secret = crypto.randomBytes(32).toString("hex");
  const content = [
    `ADMIN_EMAIL=${DEFAULT_ADMIN_EMAIL}`,
    `ADMIN_PASSWORD=${DEFAULT_ADMIN_PASSWORD}`,
    `AUTH_SECRET=${secret}`,
    "",
  ].join("\n");
  fs.writeFileSync(envPath, content, { mode: 0o600 });
  console.log("Created .env.local with default local admin credentials.");
} else {
  console.log(".env.local already exists (kept unchanged).");
}

const seedVehicles = [
  {
    id: "veh-hb20-2021",
    slug: "hyundai-hb20-2021-comfort",
    brand: "Hyundai",
    model: "HB20",
    version: "1.0 Comfort Plus",
    year: "2021/2021",
    km: 48000,
    transmission: "Manual",
    fuel: "Flex",
    color: "Prata",
    price: 53900,
    category: "Hatch",
    status: "disponivel",
    highlight: "Econômico",
    description:
      "Hatch completo, econômico para o dia a dia e com excelente aceitação de financiamento.",
    features: ["Ar-condicionado", "Direção elétrica", "Vidros elétricos", "Airbag duplo", "ABS"],
    images: ["/vehicles/hyundai-hb20-2021.jpg"],
    createdAt: "2026-12-21T12:00:00.000Z",
    updatedAt: "2026-12-21T12:00:00.000Z",
  },
  {
    id: "veh-ka-2020",
    slug: "ford-ka-sedan-2020-se",
    brand: "Ford",
    model: "Ka Sedan",
    version: "1.5 SE Plus",
    year: "2020/2020",
    km: 56000,
    transmission: "Manual",
    fuel: "Flex",
    color: "Branco",
    price: 51900,
    category: "Sedan",
    status: "disponivel",
    highlight: "Porta-malas amplo",
    description: "Sedan espaçoso, ótimo desempenho 1.5 e conforto para família ou trabalho.",
    features: ["Ar-condicionado", "Central multimídia", "Sensor de ré", "Direção elétrica"],
    images: ["/vehicles/ford-ka-sedan-2020.jpg"],
    createdAt: "2026-12-21T12:00:00.000Z",
    updatedAt: "2026-12-21T12:00:00.000Z",
  },
  {
    id: "veh-argo-2022",
    slug: "fiat-argo-2022-drive",
    brand: "Fiat",
    model: "Argo",
    version: "1.3 Drive",
    year: "2022/2022",
    km: 39000,
    transmission: "Manual",
    fuel: "Flex",
    color: "Vermelho",
    price: 62900,
    category: "Hatch",
    status: "disponivel",
    highlight: "Baixa km",
    description: "Seminovo muito conservado, baixa quilometragem e pronto para transferência.",
    features: ["Multimídia Uconnect", "Volante multifuncional", "Ar-condicionado", "Direção elétrica"],
    images: ["/vehicles/fiat-argo-2022.jpg"],
    createdAt: "2026-12-21T12:00:00.000Z",
    updatedAt: "2026-12-21T12:00:00.000Z",
  },
  {
    id: "veh-duster-2022",
    slug: "renault-duster-2022-iconic",
    brand: "Renault",
    model: "Duster",
    version: "1.6 Iconic CVT",
    year: "2021/2022",
    km: 44000,
    transmission: "Automático",
    fuel: "Flex",
    color: "Preto",
    price: 78900,
    category: "SUV",
    status: "disponivel",
    highlight: "Automático",
    description: "SUV robusto com câmbio automático CVT, posição de dirigir elevada e ótimo porta-malas.",
    features: ["Câmbio CVT", "Câmera de ré", "Piloto automático", "Rodas de liga leve"],
    images: ["/vehicles/renault-duster-2022.jpg"],
    createdAt: "2026-12-21T12:00:00.000Z",
    updatedAt: "2026-12-21T12:00:00.000Z",
  },
  {
    id: "veh-strada-2022",
    slug: "fiat-strada-2022-freedom",
    brand: "Fiat",
    model: "Strada",
    version: "1.3 Freedom Cabine Plus",
    year: "2022/2022",
    km: 41000,
    transmission: "Manual",
    fuel: "Flex",
    color: "Branco",
    price: 84900,
    category: "Utilitário",
    status: "disponivel",
    highlight: "Pronta para trabalho",
    description: "Picape líder de mercado, caçamba ampla e mecânica confiável.",
    features: ["Capota marítima", "Protetor de caçamba", "Ar-condicionado", "Direção elétrica"],
    images: ["/vehicles/fiat-strada-2022.jpg"],
    createdAt: "2026-12-21T12:00:00.000Z",
    updatedAt: "2026-12-21T12:00:00.000Z",
  },
  {
    id: "veh-cronos-2022",
    slug: "fiat-cronos-2022-precision",
    brand: "Fiat",
    model: "Cronos",
    version: "1.8 Precision AT6",
    year: "2021/2022",
    km: 49500,
    transmission: "Automático",
    fuel: "Flex",
    color: "Cinza",
    price: 72900,
    category: "Sedan",
    status: "reservado",
    highlight: "Completo",
    description: "Sedan automático completo com amplo porta-malas de 525 litros.",
    features: ["Câmbio automático 6 marchas", "Ar digital", "Chave presencial", "Controle de estabilidade"],
    images: ["/vehicles/fiat-cronos-2022.jpg"],
    createdAt: "2026-12-21T12:00:00.000Z",
    updatedAt: "2026-12-21T12:00:00.000Z",
  },
];

if (!fs.existsSync(inventoryPath)) {
  fs.mkdirSync(path.dirname(inventoryPath), { recursive: true });
  fs.writeFileSync(inventoryPath, JSON.stringify(seedVehicles, null, 2), "utf-8");
  console.log(`Seeded ${seedVehicles.length} vehicles into data/inventory.json.`);
} else {
  console.log("data/inventory.json already exists (kept unchanged).");
}

console.log("\nLocal admin login ready:");
console.log("  URL:   http://localhost:3101/admin/login");
console.log(`  Email: ${DEFAULT_ADMIN_EMAIL}`);
console.log(`  Pass:  ${DEFAULT_ADMIN_PASSWORD}`);
