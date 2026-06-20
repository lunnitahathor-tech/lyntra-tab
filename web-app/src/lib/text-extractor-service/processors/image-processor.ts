
import { createWorker } from 'tesseract.js';

export async function runOCR(imageBuffer: Buffer, language: string = 'eng+spa'): Promise<string> {
    console.log(`[OCR] Starting OCR for image (${imageBuffer.length} bytes), lang: ${language}`);
    let worker: any = null;

    // Hard limit for single page OCR (20s)
    const PAGE_TIMEOUT = 20000;

    try {
        const ocrTask = async () => {
            worker = await createWorker(language);
            const { data: { text } } = await worker.recognize(imageBuffer);
            return text;
        };

        const timeoutTask = new Promise<never>((_, reject) =>
            setTimeout(() => reject(new Error(`OCR timed out after ${PAGE_TIMEOUT / 1000}s`)), PAGE_TIMEOUT)
        );

        const text = await Promise.race([ocrTask(), timeoutTask]) as string;

        console.log(`[OCR] Success. Extracted ${text.length} chars.`);
        if (worker) await worker.terminate();
        return text;
    } catch (error: any) {
        console.error("[OCR] Error:", error);
        if (worker) {
            try { await worker.terminate(); } catch (e) { console.error("[OCR] Cleanup error:", e); }
        }
        throw new Error(`OCR Failed: ${error.message}`);
    }
}
