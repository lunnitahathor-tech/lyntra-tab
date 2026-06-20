
import { processPdf } from './processors/pdf-processor';
import { processDocx, processExcel, processHtml, processPlainText } from './processors/doc-processor';
import { runOCR } from './processors/image-processor';

export type TextExtractionResult = {
    text: string;
    source: "PDF_TEXT" | "OCR" | "PLAIN" | "DOCX" | "EXCEL" | "HTML" | "IMAGE_OCR" | "NATIVE" | "NONE";
    error?: string;
    metadata?: any;
};

export async function extractTextFromFile(
    buffer: Buffer,
    mimeType: string,
    options: { allowOcr: boolean; forceOcr?: boolean; onProgress?: (msg: string) => void } = { allowOcr: true }
): Promise<TextExtractionResult> {

    // Timeouts
    const PDF_TIMEOUT = 300000; // 5 mins (OCR can be slow)
    const OFFICE_TIMEOUT = 30000;
    const IMAGE_TIMEOUT = 60000;

    console.log(`[TextExtractor] Processing ${mimeType} (${buffer.length} bytes)...`);

    try {
        if (mimeType === 'application/pdf') {
            // Map forceOcr option to Strategy
            const strategy = options.forceOcr ? 'OCR_ONLY' : 'AUTO';

            const result = await withTimeout(
                processPdf(buffer, { allowOcr: options.allowOcr, strategy, onProgress: options.onProgress }),
                PDF_TIMEOUT, "PDF Processing"
            );
            return {
                text: result.text,
                source: result.source,
                metadata: { pagesProcessed: result.pagesProcessed }
            };
        }

        if (mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
            const text = await withTimeout(processDocx(buffer), OFFICE_TIMEOUT, "DOCX Processing");
            return { text, source: "DOCX" };
        }

        if (['application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'application/vnd.ms-excel', 'text/csv'].includes(mimeType)) {
            const text = await withTimeout(processExcel(buffer), OFFICE_TIMEOUT, "Excel Processing");
            return { text, source: "EXCEL" };
        }

        if (mimeType === 'text/html') {
            const text = await withTimeout(processHtml(buffer), 10000, "HTML Processing");
            return { text, source: "HTML" };
        }

        if (mimeType.startsWith('image/')) {
            if (options.allowOcr) {
                const text = await withTimeout(runOCR(buffer), IMAGE_TIMEOUT, "Image OCR");
                return { text, source: "IMAGE_OCR" };
            } else {
                return { text: "", source: "NONE", error: "OCR not allowed for image." };
            }
        }

        if (mimeType === 'text/plain') {
            const text = await withTimeout(processPlainText(buffer), 5000, "Text Processing");
            return { text, source: "PLAIN" };
        }

        return { text: "", source: "NONE", error: `Unsupported MIME type: ${mimeType}` };

    } catch (e: any) {
        console.error(`[TextExtractor] Error processing ${mimeType}:`, e);
        return { text: "", source: "NONE", error: e.message || "Unknown Error" };
    }
}

async function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
    let timeoutHandle: NodeJS.Timeout;
    const timeoutPromise = new Promise<never>((_, reject) => {
        timeoutHandle = setTimeout(() => reject(new Error(`${label} timed out after ${ms / 1000}s`)), ms);
    });

    return Promise.race([promise, timeoutPromise]).finally(() => clearTimeout(timeoutHandle));
}
