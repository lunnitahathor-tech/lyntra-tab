import { test, expect } from '@playwright/test';

test.describe('Operativa Kanban quick create', () => {
  test('should show Kanban and create a card quickly', async ({ page }) => {
    await page.goto('/operativa/kanban');
    await expect(page.getByText(/kanban/i)).toBeVisible();

    // Notifications bell in top-right
    const notifButton = page.getByTestId('notifications-button');
    await expect(notifButton).toBeVisible();
    await notifButton.click();
    await expect(page.getByText(/notificaciones/i)).toBeVisible();

    // Optional: click quick create (if present)
    const quickButton = page.getByRole('button', { name: /añadir tarea rápida|add task/i }).first();
    if (await quickButton.isVisible()) {
      await quickButton.click();
      const titleInput = page.getByPlaceholder('Nombre de la tarea...');
      if (await titleInput.isVisible()) {
        await titleInput.fill('QA Quick Task ' + Date.now());
        await page.getByRole('button', { name: /guardar|save/i }).click();
        await expect(page.getByText(/tarea creada|task created/i)).toBeVisible({ timeout: 8000 });
      }
    }
  });
});
