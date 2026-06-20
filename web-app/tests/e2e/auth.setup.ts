import { test as setup, expect } from '@playwright/test';

const authFile = 'playwright/.auth/admin.json';

setup('authenticate', async ({ page }) => {
  // 1. Navegar a la página de login
  await page.goto('/auth/login');
  
  // 2. Rellenar credenciales maestro
  await page.fill('input[type="email"]', 'luna_tester_e2e@lyntra.io');
  await page.fill('input[type="password"]', 'Admin123!');
  
  // 3. Ejecutar login
  await page.click('button:has-text("Acceder al Sistema")');
  
  // 4. Verificar entrada (la app redirige a / después del login)
  await page.waitForURL('**/'); 
  
  // Opcional: Verificar que un elemento del dashboard esté visible
  await expect(page.locator('text=Configuración')).toBeVisible();

  // 5. Guardar estado de autenticación
  await page.context().storageState({ path: authFile });
});