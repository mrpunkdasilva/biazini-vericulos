import { expect, test } from "@playwright/test";
import { loginViaPortal, readLocalCredentials } from "./helpers";

test.describe("Biazini Veículos — End-to-End Smoke Flows", () => {
  test("public landing page renders hero, simulation form, and navigates to catalog", async ({
    page,
  }) => {
    await page.goto("/");

    await expect(
      page.getByRole("heading", { level: 1 })
    ).toContainText(/seminovos/i);

    await expect(page.getByLabel(/seu nome/i)).toBeVisible();
    await expect(
      page.getByRole("button", { name: /quero simular pelo whatsapp/i })
    ).toBeVisible();

    await page.getByRole("link", { name: /ver estoque/i }).first().click();
    await expect(page).toHaveURL(/\/estoque/);
    await expect(
      page.getByRole("heading", { level: 1 })
    ).toBeVisible();
  });

  test("catalog filters vehicles, opens comparator, and loads vehicle detail with financing simulator", async ({
    page,
  }) => {
    await page.goto("/estoque");

    const searchInput = page.getByPlaceholder(/buscar marca, modelo ou ano/i);
    await expect(searchInput).toBeVisible();
    await searchInput.fill("Fiat");

    await expect(page.getByText(/Fiat Argo|Fiat Cronos|Fiat Strada/i).first()).toBeVisible();

    const compareButtons = page.getByRole("button", { name: "Comparar", exact: true });
    const count = await compareButtons.count();
    if (count >= 2) {
      await compareButtons.first().click();
      await compareButtons.first().click();
      await expect(page.getByRole("button", { name: /comparar \(2\/3\)/i })).toBeVisible();
    }

    await searchInput.fill("");
    await page.getByRole("link", { name: /ver detalhes|simular/i }).first().click();
    await expect(page).toHaveURL(/\/estoque\/.+/);
    await page.getByRole("link", { name: /simular financiamento/i }).click();
    await expect(page).toHaveURL(/\/estoque\/.+\/financiamento/);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });

  test("seller logs into /vendedor and cannot access /admin (RBAC)", async ({
    page,
  }) => {
    const creds = readLocalCredentials();
    test.skip(!creds.sellerPassword, "SELLER_PASSWORD not set in .env.local");

    await loginViaPortal(page, "/vendedor/login", creds.sellerEmail, creds.sellerPassword);
    await expect(page).toHaveURL(/\/vendedor$/);
    await expect(page.getByText(/balcão|atendimento/i).first()).toBeVisible();

    // Seller must be redirected away from /admin
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/vendedor$/);
  });

  test("admin logs into /admin and sees inventory intelligence and team tabs", async ({
    page,
  }) => {
    const creds = readLocalCredentials();
    test.skip(!creds.adminPassword, "ADMIN_PASSWORD not set in .env.local");

    await loginViaPortal(page, "/admin/login", creds.adminEmail, creds.adminPassword);
    await expect(page).toHaveURL(/\/admin$/);
    await expect(
      page.getByRole("heading", { name: /inteligência de pátio/i })
    ).toBeVisible();
    await expect(page.getByRole("button", { name: /vendedores/i })).toBeVisible();
  });
});
