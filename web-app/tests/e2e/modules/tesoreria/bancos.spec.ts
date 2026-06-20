// Archivo: tests/e2e/tesoreria-bancos.spec.ts

import { test, expect, Page, Locator } from "@playwright/test";

const BANKS_URL = "http://localhost:3000/tesoreria/bancos";

async function openBanks(page: Page) {
  await page.goto(BANKS_URL, { waitUntil: "domcontentloaded" });
  await page.waitForLoadState("networkidle");
}

async function firstVisible(locator: Locator) {
  const count = await locator.count();
  for (let i = 0; i < count; i++) {
    const item = locator.nth(i);
    if (await item.isVisible()) return item;
  }
  return locator.first();
}

async function getSearchInput(page: Page) {
  const testIdInput = page.getByTestId("bancos-search-input");
  if (await testIdInput.isVisible().catch(() => false)) return testIdInput;

  return firstVisible(
    page.locator(`
      input[placeholder*="Buscar" i],
      input[placeholder*="buscar" i],
      input[type="search"],
      [role="searchbox"]
    `)
  );
}

async function ensureTreasurySectionExpanded(page: Page) {
  const sidebarCandidates = [
    page.getByRole("button", { name: /Tesorería/i }),
    page.getByRole("link", { name: /Tesorería/i }),
    page.getByText(/^Tesorería$/i),
  ];

  let treasuryTrigger: Locator | null = null;

  for (const candidate of sidebarCandidates) {
    const visible = await candidate.count().then(async (count) => {
      for (let i = 0; i < count; i++) {
        if (await candidate.nth(i).isVisible()) return true;
      }
      return false;
    });

    if (visible) {
      treasuryTrigger = await firstVisible(candidate);
      break;
    }
  }

  if (!treasuryTrigger) return;

  const positionGlobal = page.getByText(/Posición Global/i).first();
  const cashPooling = page.getByText(/Cash Pooling/i).first();

  const alreadyExpanded =
    (await positionGlobal.isVisible().catch(() => false)) ||
    (await cashPooling.isVisible().catch(() => false));

  if (!alreadyExpanded) {
    await treasuryTrigger.click().catch(() => {});
    await page.waitForTimeout(400);
  }
}

test.describe("Tesorería > Bancos", () => {
  test("smoke test: carga la vista principal y renderiza la estructura clave", async ({ page }) => {
    await openBanks(page);

    await expect(page).toHaveURL(/\/tesoreria\/bancos/);

    const heroTitle = page
      .locator('text=/NUESTRAS ENTIDADES|Bancos y conectividad|BANCOS Y CONECTIVIDAD/i')
      .first();
    await expect(heroTitle).toBeVisible();

    const connectButton = page
      .getByRole("button", { name: /Conectar Banco|Conectar banco/i })
      .first();
    await expect(connectButton).toBeVisible();

    const searchInput = await getSearchInput(page);
    await expect(searchInput).toBeVisible();

    const tabs = [
      "Resumen",
      "Cuentas",
      "Transacciones",
      "Transferencias",
      "Pagos y remesas",
      "Conciliación",
      "Productos",
    ];

    for (const tab of tabs) {
      await expect(page.getByText(tab, { exact: false }).first()).toBeVisible();
    }

    const uploadArea = page
      .locator('text=/SUBIR EXTRACTO BANCARIO|Subir extracto bancario|Subir extracto/i')
      .first();
    await expect(uploadArea).toBeVisible();
  });

  test("permite buscar un banco/producto desde el input principal", async ({ page }) => {
    await openBanks(page);

    const searchInput = await getSearchInput(page);
    await expect(searchInput).toBeVisible();

    await searchInput.fill("Santander");
    await expect(searchInput).toHaveValue("Santander");
  });

  test("muestra acciones del bloque de extractos", async ({ page }) => {
    await openBanks(page);

    await expect(
      page.getByRole("button", { name: /Procesar extracto/i }).first()
    ).toBeVisible();

    await expect(
      page.getByRole("button", { name: /Limpiar/i }).first()
    ).toBeVisible();

    await expect(
      page.locator('text=/Arrastra y suelta un archivo|haz clic para seleccionar/i').first()
    ).toBeVisible();
  });

  test("mantiene visibles los accesos laterales clave de Tesorería", async ({ page }) => {
    await openBanks(page);
    await ensureTreasurySectionExpanded(page);

    const treasuryItems = [
      "Posición Global",
      "Bancos",
      "Previsiones",
      "Cash Pooling",
      "Deuda & Financiación",
      "Configuración",
    ];

    for (const item of treasuryItems) {
      await expect(page.getByText(item, { exact: false }).first()).toBeVisible();
    }
  });

  test("no debe redirigir al login al abrir /tesoreria/bancos", async ({ page }) => {
    await openBanks(page);
    await expect(page).not.toHaveURL(/login|signin|auth/i);
  });
});
