
import { createWorker, createScheduler, PSM } from 'tesseract.js';
import { convertPdfToImages } from './pdf-service';

// Helper to perform OCR on a list of image URIs/paths
async function performOcrOnImages(images: string[], onProgress?: (status: string) => void): Promise<string> {
    if (!images || images.length === 0) return "[OCR] No images extracted from file.";

    const totalPages = images.length;
    onProgress?.(`Prepared ${totalPages} page images for OCR.`);
    console.log(`[OCR] Starting OCR for ${totalPages} pages with Scheduler...`);

    // 2. Initialize Scheduler & Workers
    const WORKER_COUNT = 2; // Keep low for stability
    const scheduler = createScheduler();

    onProgress?.(`Initializing ${WORKER_COUNT} OCR workers...`);

    const spawnWorker = async () => {
        // 'eng' is standard. 'spa' could be added if needed: 'eng+spa'
        const w = await createWorker('eng', 1, {
            logger: m => { } // Squealch verbose logs
        });
        await w.setParameters({
            tessedit_pageseg_mode: PSM.AUTO, // AUTO is usually better than SINGLE_BLOCK for varied docs
        });
        return w;
    };

    const workers = [];
    try {
        for (let i = 0; i < Math.min(totalPages, WORKER_COUNT); i++) {
            const w = await spawnWorker();
            scheduler.addWorker(w);
            workers.push(w);
        }

        const results: string[] = new Array(totalPages).fill('');
        let completed = 0;

        // 3. Process in chunks
        const CHUNK_SIZE = 5;
        for (let i = 0; i < totalPages; i += CHUNK_SIZE) {
            const chunk = images.slice(i, i + CHUNK_SIZE);

            const batchPromises = chunk.map(async (img, idx) => {
                const globalIndex = i + idx;
                // onProgress?.(`[OCR] Queuing page ${globalIndex + 1}/${totalPages}...`);

                return scheduler.addJob('recognize', img)
                    .then((res) => {
                        completed++;
                        const pct = Math.round((completed / totalPages) * 100);
                        onProgress?.(`[OCR] Progress: ${pct}% (Page ${globalIndex + 1}/${totalPages})`);
                        return res.data.text;
                    })
                    .catch(err => {
                        console.error(`[OCR] Page ${globalIndex + 1} failed:`, err);
                        return `\n[Page ${globalIndex + 1} Error]\n`;
                    });
            });

            const batchResults = await Promise.all(batchPromises);
            batchResults.forEach((res, idx) => {
                results[i + idx] = res;
            });
        }

        onProgress?.('Finalizing OCR results...');

        const fullText = results.join('\n\n--- Page Break ---\n\n');
        console.log(`[OCR] Success. Extracted ${fullText.length} chars from ${totalPages} pages.`);
        return fullText;

    } catch (e: any) {
        console.error("[OCR] Scheduler Error:", e);
        throw e;
    } finally {
        // Cleanup
        await scheduler.terminate();
    }
}

export const ocrService = {
    /**
     * Public method to run OCR on a list of pre-rendered images.
     * Useful for pipelines that separate rendering from recognition (e.g. strict sequential flows).
     */
    async recognizeImages(images: string[], onProgress?: (status: string) => void): Promise<string> {
        return performOcrOnImages(images, onProgress);
    },

    /**
     * Full pipeline: Takes a file URL/Path + MimeType -> Renders Images -> Runs OCR.
     */
    async extractText(
        fileUrl: string,
        mimeType: string,
        onProgress?: (status: string) => void
    ): Promise<string> {
        console.log(`[OCR Service] Starting extraction for ${mimeType} at ${fileUrl}`);
        let images: string[] = [];

        try {
            if (mimeType === 'application/pdf') {
                onProgress?.('Pre-optimizing & Rendering PDF...');
                console.log(`[OCR] Converting PDF to images...`);
                images = await convertPdfToImages(fileUrl);
            } else if (mimeType.startsWith('image/')) {
                images = [fileUrl];
            } else {
                return `[OCR] Unsupported file type: ${mimeType}`;
            }

            return await performOcrOnImages(images, onProgress);

        } catch (err: any) {
            console.error("[OCR] Critical Failure:", err);
            throw new Error(`OCR Critical Failure: ${err.message}`);
        }
    },

    /**
     * Convenience method for Buffers (converts to Data URI first).
     * Note: For PDFs, this passes Data URI to puppeteer.
     */
    async extractTextFromBuffer(
        buffer: Buffer,
        mimeType: string,
        onProgress?: (status: string) => void
    ): Promise<string> {
        console.log(`[OCR Service] Starting BUFFER extraction for ${mimeType}`);
        const base64 = buffer.toString('base64');
        const dataUri = `data:${mimeType};base64,${base64}`;
        return this.extractText(dataUri, mimeType, onProgress);
    }
};
