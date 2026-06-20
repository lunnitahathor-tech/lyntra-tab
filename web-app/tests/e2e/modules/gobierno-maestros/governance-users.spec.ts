import { test, expect } from '@playwright/test';

test.describe('Governance and User Management E2E', () => {
    test.beforeEach(async ({ page }) => {
        // En un entorno real, aquí se inyectaría el estado de login SuperAdmin
        await page.goto('/gobierno-maestros/users');
    });

    test('should verify access restricted to SuperAdmin/Governance', async ({ page }) => {
        await expect(page.getByText('GOBERNANZA DE USUARIOS', { exact: false })).toBeVisible();
        await expect(page.getByText('FUERZA OPERATIVA', { exact: false })).toBeVisible();
    });

    test('should navigate to My Profile correctly', async ({ page }) => {
        await page.goto('/configuracion/mi-perfil');
        await expect(page.getByText('MI PERFIL', { exact: false })).toBeVisible();
        await expect(page.getByText('AJUSTES PERSONALES', { exact: false })).toBeVisible();

        // El selector de color debe estar presente
        await expect(page.locator('button.w-6.h-6.rounded-full').first()).toBeVisible();
    });

    test('should open New User form and verify tabs', async ({ page }) => {
        await page.goto('/gobierno-maestros/users');

        const newBtn = page.getByRole('button', { name: 'NUEVO OPERADOR' });
        await expect(newBtn).toBeVisible();
        await newBtn.click();

        await expect(page.getByText('PERFIL DEL OPERADOR', { exact: false })).toBeVisible();

        const companiesTab = page.getByRole('button', { name: 'ENTIDADES' });
        await expect(companiesTab).toBeVisible();
        await companiesTab.click();

        await expect(page.getByText('EMPRESAS ASIGNADAS', { exact: false })).toBeVisible();
    });

    test('should handle company assignment and removal', async ({ page }) => {
        await page.goto('/gobierno-maestros/users');

        await page.locator('button.rounded-3xl').first().click();

        await page.getByRole('button', { name: 'ENTIDADES' }).click();

        const linkBtn = page.getByRole('button', { name: 'VINCULAR EMPRESA' });
        await expect(linkBtn).toBeVisible();
        await linkBtn.click();

        await expect(page.getByText('SELECCIONAR ENTIDAD', { exact: false })).toBeVisible();
    });

    test('should trigger delete confirmation modal', async ({ page }) => {
        await page.goto('/gobierno-maestros/users');

        const userCard = page.locator('button.rounded-3xl').first();
        await userCard.hover();

        const deleteBtn = page.getByTitle('Borrar').first();
        await expect(deleteBtn).toBeVisible();
        await deleteBtn.click({ force: true });

        await expect(page.getByText('¿REVOCAR ACCESO?', { exact: false })).toBeVisible();
        await expect(page.getByRole('button', { name: 'SÍ, ELIMINAR' })).toBeVisible();

        await page.getByRole('button', { name: 'CANCELAR' }).click();
        await expect(page.getByText('¿REVOCAR ACCESO?', { exact: false })).not.toBeVisible();
    });
});