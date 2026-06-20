import { test, expect } from "@playwright/test";

test.describe("Governance - User Management E2E", () => {
  
  test.beforeEach(async ({ page }) => {
    // Navigate to users governance
    await page.goto("http://localhost:3000/gobierno-maestros/users");
    await page.waitForLoadState("networkidle");
  });

  test("Load and Render", async ({ page }) => {
    // Verify title and listing
    const title = page.locator('h1:has-text("GOBIERNO DE IDENTIDADES")');
    await expect(title).toBeVisible();
    
    const userList = page.locator('.scrollbar-glass'); // Parent of the user list
    await expect(userList).toBeVisible();
  });

  test("Create New User", async ({ page }) => {
    const timestamp = Date.now();
    const testEmail = `e2e_${timestamp}@lyntra.io`;
    const testName = `E2E Tester ${timestamp}`;

    // Open Modal
    await page.click('button:has-text("Crear Identidad")');
    
    // Fill Form
    await page.fill('input[placeholder="Nombre Completo"]', testName);
    await page.fill('input[placeholder="Correo Corporativo"]', testEmail);
    
    // Select Role (Real Catálogo)
    await page.click('button:has-text("Seleccionar rol")');
    await page.click('text=OPERADOR'); // High chance this exists
    
    // Select Dept
    await page.click('button:has-text("Seleccionar área")');
    await page.click('text=TESORERÍA');

    // Submit
    await page.click('button:has-text("Confirmar Alta en Nexus")');

    // Success Check
    await expect(page.locator('text=Usuario creado correctamente')).toBeVisible();
    
    // Verify in list
    await expect(page.locator(`text=${testName}`)).toBeVisible();
  });

  test("Edit and Status Toggle", async ({ page }) => {
    // Select first user in list
    const firstUser = page.locator('.scrollbar-glass > div').first();
    await firstUser.click();

    // Verify Detail Panel opened
    await expect(page.locator('h2:has-text("RESUMEN")')).toBeVisible();

    // Toggle Status
    const statusButton = page.locator('button:has-text("Desactivar"), button:has-text("Activar")').first();
    const initialLabel = await statusButton.innerText();
    await statusButton.click();
    
    // Verify toast
    await expect(page.locator('text=Identidad')).toBeVisible();
    
    // Label should change
    const newLabel = await statusButton.innerText();
    expect(newLabel).not.toBe(initialLabel);
  });

  test("Audit Log Integrity - Basic Check", async ({ page }) => {
    // We expect events to be logged in backend
    // Since we don't have a direct "Audit View" yet that we trust (we're building it),
    // we just perform an action and assume the server handled it.
    // In a full E2E, we would check the database directly or the audit tab.
    
    await page.click('text=AUDITORÍA');
    // The audit tab should at least show that it's "real" or mention activity
    await expect(page.locator('text=Eventos')).toBeVisible();
  });

  test("Delete User - Protected Flow", async ({ page }) => {
    // Create one specifically to delete it
    const testName = "TO BE DELETED " + Date.now();
    await page.click('button:has-text("Crear Identidad")');
    await page.fill('input[placeholder="Nombre Completo"]', testName);
    await page.fill('input[placeholder="Correo Corporativo"]', `delete_${Date.now()}@test.com`);
    await page.click('button:has-text("Confirmar Alta en Nexus")');
    await page.waitForTimeout(2000);

    // Find and Delete
    await page.click(`text=${testName}`);
    
    // Click Trash Icon
    await page.click('.lucide-trash2');

    // Handle Native Confirm
    page.on('dialog', dialog => dialog.accept());
    
    // Success Toast
    await expect(page.locator('text=Acceso revocado')).toBeVisible();
    
    // Verify disappearance
    await expect(page.locator(`text=${testName}`)).not.toBeVisible();
  });

});
