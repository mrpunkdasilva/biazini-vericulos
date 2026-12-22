import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const rootDir = process.cwd();
const envPath = path.join(rootDir, ".env.local");
const inventoryPath = path.join(rootDir, "data", "inventory.json");
const usersPath = path.join(rootDir, "data", "users.json");

const DEFAULT_ADMIN_EMAIL = "admin@biaziniveiculos.com.br";
const DEFAULT_SELLER_EMAIL = "vendedor@biaziniveiculos.com.br";
const WEAK_PASSWORDS = new Set(["biazini2026", "admin", "123456", "vendedor", "change-me-in-production"]);
const ROTATE_PASSWORD = process.argv.includes("--rotate-password");

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

/**
 * Generates a cryptographically strong 18-character password guaranteed to include
 * uppercase, lowercase, digits, and symbols.
 */
function generateStrongPassword(length = 18) {
  const upper = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  const lower = "abcdefghijkmnopqrstuvwxyz";
  const digits = "23456789";
  // Avoid '#' and '$' so unquoted .env parsers never treat them as comments or variable expansions.
  const symbols = "!@%&*_-+=";
  const all = upper + lower + digits + symbols;

  const chars = [
    upper[crypto.randomInt(upper.length)],
    lower[crypto.randomInt(lower.length)],
    digits[crypto.randomInt(digits.length)],
    symbols[crypto.randomInt(symbols.length)],
  ];

  while (chars.length < length) {
    chars.push(all[crypto.randomInt(all.length)]);
  }

  for (let i = chars.length - 1; i > 0; i -= 1) {
    const j = crypto.randomInt(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join("");
}

function parseEnvEntries(content) {
  const map = new Map();
  for (const line of content.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIndex = trimmed.indexOf("=");
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    const value = trimmed.slice(eqIndex + 1).trim();
    map.set(key, value);
  }
  return map;
}

let existingContent = "";
if (fs.existsSync(envPath)) {
  existingContent = fs.readFileSync(envPath, "utf-8");
}
const envMap = parseEnvEntries(existingContent);

if (!envMap.has("ADMIN_EMAIL")) {
  envMap.set("ADMIN_EMAIL", DEFAULT_ADMIN_EMAIL);
}

const currentAdminPass = envMap.get("ADMIN_PASSWORD") ?? "";
const needsStrongAdminPass =
  ROTATE_PASSWORD ||
  !currentAdminPass ||
  WEAK_PASSWORDS.has(currentAdminPass) ||
  currentAdminPass.length < 12;

let generatedAdminPassword = null;
if (needsStrongAdminPass) {
  generatedAdminPassword = generateStrongPassword(18);
  envMap.set("ADMIN_PASSWORD", generatedAdminPassword);
}

if (!envMap.has("SELLER_EMAIL")) {
  envMap.set("SELLER_EMAIL", DEFAULT_SELLER_EMAIL);
}

const currentSellerPass = envMap.get("SELLER_PASSWORD") ?? "";
const needsStrongSellerPass =
  ROTATE_PASSWORD ||
  !currentSellerPass ||
  WEAK_PASSWORDS.has(currentSellerPass) ||
  currentSellerPass.length < 12;

let generatedSellerPassword = null;
if (needsStrongSellerPass) {
  generatedSellerPassword = generateStrongPassword(18);
  envMap.set("SELLER_PASSWORD", generatedSellerPassword);
}

if (!envMap.get("AUTH_SECRET") || envMap.get("AUTH_SECRET").length < 32) {
  envMap.set("AUTH_SECRET", crypto.randomBytes(32).toString("hex"));
}

const serializedEnv =
  Array.from(envMap.entries())
    .map(([key, value]) => `${key}=${value}`)
    .join("\n") + "\n";

fs.writeFileSync(envPath, serializedEnv, { mode: 0o600 });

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

// Seed or synchronize default admin and seller accounts into data/users.json
let existingUsers = [];
if (fs.existsSync(usersPath)) {
  try {
    existingUsers = JSON.parse(fs.readFileSync(usersPath, "utf-8"));
  } catch {
    existingUsers = [];
  }
}

const nowIso = new Date().toISOString();
const adminEmail = (envMap.get("ADMIN_EMAIL") ?? DEFAULT_ADMIN_EMAIL).trim().toLowerCase();
const adminPassword = envMap.get("ADMIN_PASSWORD") ?? "";
const sellerEmail = (envMap.get("SELLER_EMAIL") ?? DEFAULT_SELLER_EMAIL).trim().toLowerCase();
const sellerPassword = envMap.get("SELLER_PASSWORD") ?? "";

function upsertSeedUser(users, { id, name, email, role, password, phone, unit, notes }) {
  const index = users.findIndex((u) => u.email.toLowerCase() === email.toLowerCase());
  if (index === -1) {
    users.push({
      id,
      name,
      email,
      role,
      phone,
      unit,
      notes,
      passwordHash: hashPassword(password),
      active: true,
      createdAt: nowIso,
      updatedAt: nowIso,
    });
    return;
  }
  users[index] = {
    ...users[index],
    name: users[index].name || name,
    role,
    phone: users[index].phone || phone,
    unit: users[index].unit || unit,
    notes: users[index].notes || notes,
    passwordHash: hashPassword(password),
    active: true,
    updatedAt: nowIso,
  };
}

upsertSeedUser(existingUsers, {
  id: "usr-admin-root",
  name: "Gestão Biazini",
  email: adminEmail,
  role: "admin",
  phone: "(11) 94189-5523",
  unit: "Diretoria — Matriz Franco da Rocha",
  notes: "Conta principal de gestão do pátio, preços e equipe.",
  password: adminPassword,
});

upsertSeedUser(existingUsers, {
  id: "usr-vendedor-padrao",
  name: "Vendedor Balcão",
  email: sellerEmail,
  role: "vendedor",
  phone: "(11) 4819-7611",
  unit: "Atendimento Balcão — Matriz Centro",
  notes: "Conta padrão para consulta de estoque, reservas e simulações de atendimento.",
  password: sellerPassword,
});

fs.mkdirSync(path.dirname(usersPath), { recursive: true });
fs.writeFileSync(usersPath, JSON.stringify(existingUsers, null, 2), {
  encoding: "utf-8",
  mode: 0o600,
});
console.log(`Seeded/synced ${existingUsers.length} user(s) into data/users.json.`);

console.log("\nLocal backoffice accounts ready:");
console.log("  Admin URL:   http://localhost:3101/admin/login");
console.log(`  Admin Email: ${adminEmail}`);
if (generatedAdminPassword) {
  console.log(`  Admin Pass:  ${generatedAdminPassword}  (new strong password saved to .env.local)`);
} else {
  console.log("  Admin Pass:  (kept existing strong password in .env.local; pass --rotate-password to regenerate)");
}
console.log("  Seller URL:  http://localhost:3101/vendedor/login");
console.log(`  Seller Email:${sellerEmail}`);
if (generatedSellerPassword) {
  console.log(`  Seller Pass: ${generatedSellerPassword}  (new strong password saved to .env.local)`);
} else {
  console.log("  Seller Pass: (kept existing strong password in .env.local; pass --rotate-password to regenerate)");
}
