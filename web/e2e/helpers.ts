import fs from "node:fs";
import path from "node:path";
import type { Page } from "@playwright/test";

export interface LocalCredentials {
  adminEmail: string;
  adminPassword: string;
  sellerEmail: string;
  sellerPassword: string;
}

/**
 * Reads local test credentials from `.env.local` without ever hardcoding or logging secrets.
 */
export function readLocalCredentials(): LocalCredentials {
  const envPath = path.join(process.cwd(), ".env.local");
  const envMap = new Map<string, string>();

  if (fs.existsSync(envPath)) {
    const raw = fs.readFileSync(envPath, "utf8");
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eqIdx = trimmed.indexOf("=");
      if (eqIdx === -1) continue;
      const key = trimmed.slice(0, eqIdx).trim();
      let value = trimmed.slice(eqIdx + 1).trim();
      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1);
      }
      envMap.set(key, value);
    }
  }

  return {
    adminEmail: process.env.ADMIN_EMAIL || envMap.get("ADMIN_EMAIL") || "admin@biaziniveiculos.com.br",
    adminPassword: process.env.ADMIN_PASSWORD || envMap.get("ADMIN_PASSWORD") || "",
    sellerEmail: process.env.SELLER_EMAIL || envMap.get("SELLER_EMAIL") || "vendedor@biaziniveiculos.com.br",
    sellerPassword: process.env.SELLER_PASSWORD || envMap.get("SELLER_PASSWORD") || "",
  };
}

export async function loginViaPortal(
  page: Page,
  portalUrl: "/admin/login" | "/vendedor/login",
  email: string,
  password: string
): Promise<void> {
  await page.goto(portalUrl);
  await page.locator('input[name="email"]').fill(email);
  await page.locator('input[name="password"]').fill(password);
  await page.getByRole("button", { name: /entrar no painel/i }).click();
}
