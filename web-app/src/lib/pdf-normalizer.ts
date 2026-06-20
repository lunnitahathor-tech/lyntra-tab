import fs from 'fs';
import path from 'path';
import os from 'os';
import { execSync } from 'child_process';

/**
 * Phase 4.5: Normalization Middleware
 * Ensures the PDF has a readable text layer. If not, runs OCRmyPDF.
 */
export async function ensurePdfIsReadable(buffer: Buffer): Promise<Buffer> {
    console.log('[Normalization] Checking PDF text layer...');

    // 1. Heuristic Check: Check text length
    try {
        // pdf-parse v1.1.1 is CommonJS. Using strict require for reliability.
        const { createRequire } = await import('module');
        const req = createRequire(import.meta.url);
        const pdf = req('pdf-parse');

        const data = await pdf(buffer);
        const textLength = data.text ? data.text.trim().length : 0;
        console.log(`[Normalization] Detected text length: ${textLength}`);

        if (textLength > 100) {
            console.log('[Normalization] PDF has sufficient text (>100 chars). Skipping normalization.');
            return buffer; // Pass-through
        }
    } catch (e: any) {
        console.warn('[Normalization] pdf-parse check failed or returned error. Treating as scanned.', e.message);
    }

    // 2. Normalize (Force OCR) if low text
    console.log('[Normalization] Low/No text detected. Attempting to normalize with ocrmypdf...');

    const execPromise = (await import('util')).promisify((await import('child_process')).exec);

    // Check availability
    try {
        await execPromise('ocrmypdf --version');
    } catch (e) {
        console.warn('[Normalization] WARNING: ocrmypdf is not installed or not in PATH. Skipping normalization.');
        console.warn('[Normalization] Please install ocrmypdf (apt-get install ocrmypdf) to enable Phase 4.5.');
        return buffer; // Fail open
    }

    const tempDir = os.tmpdir();
    const inputPath = path.join(tempDir, `input_${Date.now()}.pdf`);
    const outputPath = path.join(tempDir, `output_${Date.now()}.pdf`);

    try {
        await fs.promises.writeFile(inputPath, buffer);

        // Execute ocrmypdf
        // Added --jobs 4 to speed up parallel processing if multi-core
        const cmd = `ocrmypdf --force-ocr --jobs 4 -l spa --deskew "${inputPath}" "${outputPath}"`;
        console.log(`[Normalization] Executing async: ${cmd}`);

        const { stdout, stderr } = await execPromise(cmd);
        if (stdout) console.log('[Normalization] stdout:', stdout);
        if (stderr) console.warn('[Normalization] stderr:', stderr);

        if (fs.existsSync(outputPath)) {
            const newBuffer = await fs.promises.readFile(outputPath);
            console.log(`[Normalization] Success. Normalized PDF size: ${newBuffer.length} bytes.`);
            return newBuffer;
        } else {
            throw new Error("ocrmypdf finished but output file was not created.");
        }
    } catch (error: any) {
        console.error('[Normalization] Failed to normalize PDF:', error.message);
        return buffer;
    } finally {
        try {
            if (fs.existsSync(inputPath)) fs.unlinkSync(inputPath);
            if (fs.existsSync(outputPath)) fs.unlinkSync(outputPath);
        } catch (cleanupErr) {
            console.error('[Normalization] Cleanup warning:', cleanupErr);
        }
    }
}
