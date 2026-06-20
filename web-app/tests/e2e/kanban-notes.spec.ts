import { test, expect } from "@playwright/test";

test("Kanban Notepad - Full cycle (Add, Archive, Delete)", async ({ page }) => {
    await page.goto("http://localhost:3000/operativa/kanban");
    await page.waitForLoadState("networkidle");
    
    // 0. Ensure we are in Notes view
    await page.click('button:has-text("Notas")');
    await page.waitForTimeout(1000);
    
    // 1. Wait for Notes section
    const notepadSection = page.locator('h2:has-text("Bloc de Notas")');
    await expect(notepadSection).toBeVisible();

    // 2. Add a note
    const textarea = page.locator('textarea[placeholder*="Escribe algo"]');
    const uniqueTitle = "E2E NOTE " + Date.now();
    await textarea.fill(uniqueTitle);
    await page.click('button:has-text("Añadir")');

    // 3. Verify it appeared in list
    const noteCard = page.locator(`text=${uniqueTitle}`);
    await expect(noteCard).toBeVisible();

    // 4. Archive (Click Check)
    // There might be multiple notes, find the one with our title and click the check button inside it
    const checkButton = page.locator(`div:has-text("${uniqueTitle}") button`).first();
    await checkButton.click();

    // 5. Verify it's gone from "Pendientes"
    await expect(noteCard).not.toBeVisible();

    // 6. Switch to "Archivadas"
    await page.click('button:has-text("Archivadas")');
    await expect(noteCard).toBeVisible();

    // 7. Delete (Hover and Trash)
    await noteCard.hover();
    const trashButton = page.locator('button:has(.lucide-trash2)').first(); // Simplified selector
    await trashButton.click();

    // 8. Verify it's gone forever
    await expect(noteCard).not.toBeVisible();
});
