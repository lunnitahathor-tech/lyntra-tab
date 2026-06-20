import { createRequire } from 'module';

export type PdfStrategy = 'NATIVE' | 'OCR';

export interface DetectionResult {
    strategy: PdfStrategy;
    confidence: number;
    pageCount: number;
    reason: string;
    text?: string; // Cache the text found during detection
}

/**
 * Smart PDF Router
 * Analyzes document structure to determine the most efficient extraction strategy.
 */
export async function detectPdfStrategy(buffer: Buffer): Promise<DetectionResult> {
    try {
        // Use lightweight pdf-parse for detection
        const require = createRequire(import.meta.url);
        // Direct import to avoid index.js debug side-effect (which tries to read a test file)
        const pdf = require('pdf-parse');

        // Parse (Fast operation, just text layer)
        const data = await pdf(buffer);
        const text = data.text || '';
        const pages = data.numpages || 1;
        const totalChars = text.trim().length;
        const avgChars = totalChars / pages;

        console.log(`[PdfRouter] Detected: ${pages} pages, ${totalChars} chars. Avg: ${avgChars.toFixed(2)}`);

        // DECISION LOGIC
        if (totalChars > 100 && avgChars > 50) {
            return {
                strategy: 'NATIVE',
                confidence: 0.95,
                pageCount: pages,
                reason: `High text density (${avgChars.toFixed(0)} chars/page)`,
                text: text // Return the text we found!
            };
        } else {
            return {
                strategy: 'OCR',
                confidence: 0.9,
                pageCount: pages,
                reason: `Low text density (${avgChars.toFixed(0)} chars/page)`,
                text: text
            };
        }

    } catch (e: any) {
        console.warn("[PdfRouter] Detection failed, defaulting to OCR", e.message);
        return {
            strategy: 'OCR',
            confidence: 0.5,
            pageCount: 1, // Unknown
            reason: `Detection Error: ${e.message}`,
            text: ''
        };
    }
}
