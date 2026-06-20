import fs from 'fs';
import { pathToFileURL } from 'url';
import path from 'path';
import zlib from 'node:zlib';

// POLYFILL for pdfjs-dist v4+ on Node < 22 (Critical for Production)
if (typeof Promise.withResolvers === 'undefined') {
    // @ts-expect-error Promise.withResolvers polyfill for runtimes that lack it
    Promise.withResolvers = function () {
        let resolve, reject;
        const promise = new Promise((res, rej) => {
            resolve = res;
            reject = rej;
        });
        return { promise, resolve, reject };
    };
}

// Interfaces
interface PdfExtractionResult {
    text: string;
    source: 'NATIVE' | 'OCR' | 'NONE';
    pagesProcessed: number;
    error?: string;
}

export async function processPdf(
    buffer: Buffer,
    options: { allowOcr: boolean; strategy?: 'AUTO' | 'OCR_ONLY'; maxPages?: number; onProgress?: (msg: string) => void } = { allowOcr: true }
): Promise<PdfExtractionResult> {

    const strategy = options.strategy || 'AUTO';

    // --- PHASE A: EXPLICIT NATIVE STRATEGY ---
    if (strategy === 'AUTO') {
        try {
            options.onProgress?.("Attempting native PDF text extraction...");
            const nativeText = await extractNativePdf(buffer, options.onProgress);
            const trimmedLen = nativeText.trim().length;

            console.log(`[PdfProcessor] Native extracted. Chars: ${trimmedLen}`);

            if (trimmedLen > 50) {
                return { text: nativeText, source: 'NATIVE', pagesProcessed: 1 };
            }

            // Explicit Failure - Delegate control back to Service for Plan B
            console.warn(`[PdfProcessor] Native insufficient (${trimmedLen}). Returning NONE to trigger Plan B.`);
            return { text: '', source: 'NONE', pagesProcessed: 1, error: 'Native text insufficient' };

        } catch (e: any) {
            console.warn("[PdfProcessor] Native extraction failed:", e);
            // Return Error to trigger Plan B
            options.onProgress?.(`Native extraction failed: ${e.message}`);
            return { text: '', source: 'NONE', pagesProcessed: 0, error: `Native failed: ${e.message}` };
        }
    }

    // --- PHASE B: EXPLICIT OCR STRATEGY ---
    if (strategy === 'OCR_ONLY') {
        if (!options.allowOcr) {
            return { text: '', source: 'NONE', pagesProcessed: 0, error: 'OCR Requested but disallowed' };
        }

        try {
            options.onProgress?.("Starting OCR processing (Plan B)...");
            console.log(`[PdfProcessor] Starting OCR. MaxPages: ${options.maxPages || 5}`);

            // 1. Convert to Images
            let images: string[] = [];
            try {
                images = await convertPdfToImages(buffer, options.maxPages || 5, options.onProgress);
                options.onProgress?.(`Converted PDF to ${images.length} images.`);
            } catch (imgErr: any) {
                throw new Error(`Image Conversion Failed: ${imgErr.message}`);
            }

            // 2. Run Tesseract
            options.onProgress?.("[INFO] Initialize Tesseract Engine (Local Mode)...");
            const { createWorker } = await import('tesseract.js');

            // Unzip manually to ensure access
            const source = path.join(process.cwd(), 'public', 'tessdata', 'spa.traineddata.gz');
            const dest = path.join(process.cwd(), 'spa.traineddata');

            if (fs.existsSync(source)) {
                if (!fs.existsSync(dest)) {
                    options.onProgress?.("[INFO] Unpacking Language Model...");
                    try {
                        const gz = fs.readFileSync(source);
                        const raw = zlib.gunzipSync(gz);
                        fs.writeFileSync(dest, raw);
                    } catch (e) {
                        console.warn("Unzip failed", e);
                    }
                }
            } else {
                console.warn("Source lang file missing at " + source);
            }

            options.onProgress?.(`[INFO] Loading OCR Language Model (spa)...`);

            // Use ROOT as langPath because file is at ./spa.traineddata
            const worker = await createWorker('spa', 1, {
                langPath: process.cwd(),
                gzip: false,
                cachePath: process.cwd()
            });
            options.onProgress?.("[INFO] Tesseract Ready.");

            let fullText = "";
            let validChars = 0;
            let pagesProcessed = 0;

            for (let i = 0; i < images.length; i++) {
                options.onProgress?.(`OCR Scanning page ${i + 1}/${images.length}...`);
                const { data: { text } } = await worker.recognize(images[i]);
                if (text.trim().length > 0) {
                    fullText += text + "\n";
                    validChars += text.trim().length;
                }
                pagesProcessed++;
            }
            await worker.terminate();

            if (validChars < 5) return { text: '', source: 'NONE', pagesProcessed, error: 'OCR result empty' };

            return { text: fullText.trim(), source: 'OCR', pagesProcessed };

        } catch (e: any) {
            console.error('[PdfProcessor] OCR Crash:', e);
            options.onProgress?.(`OCR failed: ${e.message}`);
            throw e; // Throw to let Global Handler catch it
        }
    }

    return { text: '', source: 'NONE', pagesProcessed: 0, error: 'Invalid Strategy' };
}

/**
 * Robust Native Extractor with Phase Management
 */
async function extractNativePdf(buffer: Buffer, onProgress?: (msg: string) => void): Promise<string> {

    // STRATEGY 1: PDF.js Legacy (Node Compatible)
    try {
        console.log("[Native] Trying Strategy 1: pdfjs-dist (Legacy)");
        const pdfjsLib = await import('pdfjs-dist/legacy/build/pdf.mjs');

        // Set worker path explicitly for Node environment to avoid configuration errors
        const workerPath = path.join(process.cwd(), 'node_modules', 'pdfjs-dist', 'legacy', 'build', 'pdf.worker.mjs');
        const workerExists = fs.existsSync(workerPath);
        console.log(`[Native] Worker Path: ${workerPath} (Exists: ${workerExists})`);

        if (!workerExists) {
            console.warn("[Native] Worker file missing! Strategy 1 will likely fail.");
            onProgress?.(`[DEBUG] Worker missing: ${workerPath}`);
            // Fallback: try to find it? Or let it fail.
        }

        pdfjsLib.GlobalWorkerOptions.workerSrc = pathToFileURL(workerPath).href;

        const doc = await pdfjsLib.getDocument({
            data: new Uint8Array(buffer),
            useSystemFonts: true,
            cMapUrl: 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.0.379/cmaps/',
            cMapPacked: true,
            standardFontDataUrl: 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.0.379/standard_fonts/',
        }).promise;

        let fullText = "";
        const numPages = Math.min(doc.numPages, 50);
        for (let i = 1; i <= numPages; i++) {
            const p = await doc.getPage(i);
            const c = await p.getTextContent();
            fullText += c.items.map((it: any) => it.str).join(' ') + '\n';
        }

        if (fullText.trim().length > 5) {
            console.log(`[Native] Strategy 1 Success (${fullText.length} chars).`);
            return fullText;
        }
        console.warn("[Native] Strategy 1 returned empty.");
    } catch (e: any) {
        console.warn("[Native] Strategy 1 failed:", e.message);
        onProgress?.(`[DEBUG] Strategy 1 (pdfjs-v5) failed: ${e.message}`);
    }

    // STRATEGY 2: pdf-parse (Legacy Fallback)
    try {
        console.log("[Native] Trying Strategy 2: pdf-parse");
        const req = (await import('module')).createRequire(import.meta.url);
        const pdf = req('pdf-parse');

        const data = await pdf(buffer);
        const text = data.text || "";

        if (text.trim().length > 5) {
            console.log(`[Native] Strategy 2 (pdf-parse) Success (${text.length} chars).`);
            return text;
        }
    } catch (e: any) {
        console.warn("[Native] Strategy 2 failed:", e.message);
        onProgress?.(`[DEBUG] Strategy 2 (pdf-parse) failed: ${e.message}`);
    }

    throw new Error("Native text extraction failed (All Strategies exhausted).");
}

async function convertPdfToImages(buffer: Buffer, maxPages: number, onProgress?: (msg: string) => void): Promise<string[]> {
    console.log("[PdfProcessor-Images] Preparing Puppeteer Environment...");
    onProgress?.("[INFO] Preparing OCR Environment...");

    // DEFAULT: CDN (High Availability Fallback)
    // Use v4+ compatible with recent builds. PDF.js v3+ is ESM by default on most CDNs now, but we use .mjs explicitly.
    let pdfJsUrl = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.0.379/pdf.min.mjs';
    let pdfWorkerUrl = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.0.379/pdf.worker.min.mjs';
    let injectionMode = 'CDN';

    // ATTEMPT LOCAL INJECTION (Offline/Speed)
    try {
        // Try to locate 'pdfjs-dist' in node_modules
        // We look for the 'build' folder which contains the ESM build
        const localDist = path.join(process.cwd(), 'node_modules', 'pdfjs-dist', 'build');
        const jsPath = path.join(localDist, 'pdf.min.mjs');
        const workerPath = path.join(localDist, 'pdf.worker.min.mjs');

        if (fs.existsSync(jsPath) && fs.existsSync(workerPath)) {
            console.log("[PdfProcessor-Images] Found local PDF.js. Reading binaries...");
            const jsContent = fs.readFileSync(jsPath).toString('base64');
            const workerContent = fs.readFileSync(workerPath).toString('base64');

            pdfJsUrl = `data:text/javascript;base64,${jsContent}`;
            pdfWorkerUrl = `data:text/javascript;base64,${workerContent}`;
            injectionMode = 'LOCAL';
            console.log("[PdfProcessor-Images] Using LOCAL Code Injection.");
        } else {
            console.warn(`[PdfProcessor-Images] Local files not found at ${localDist}. Using CDN.`);
        }
    } catch (e: any) {
        console.warn(`[PdfProcessor-Images] Failed to load local lib: ${e.message}. Using CDN.`);
    }

    let browser;
    try {
        onProgress?.(`[INFO] Launching Browser Engine (Injection: ${injectionMode})...`);
        const puppeteer = (await import('puppeteer')).default;
        browser = await puppeteer.launch({
            headless: 'new' as any,
            args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
            dumpio: true // Ensure browser logs are visible in stdout
        });
        const page = await browser.newPage();

        // Pass 'pdfJsUrl' and 'pdfWorkerUrl' to page context is tricky with simple string interpolation if too large?
        // Data URIs can be large (MBs). evaluate/setContent handles large strings OK usually.

        const blobUrl = `data:application/pdf;base64,${buffer.toString('base64')}`;

        // HTML with Module script
        const html = `
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="utf-8">
            </head>
            <body>
                 <script type="module">
                    // Import PDF.js from variable source (CDN or Data URI)
                    import * as pdfjsLib from '${pdfJsUrl}';
                    
                    // Expose to window for simple debugging/access
                    window.pdfjsLib = pdfjsLib;
                    
                    // Configure Worker
                    pdfjsLib.GlobalWorkerOptions.workerSrc = '${pdfWorkerUrl}';

                    window.renderPdf = async function(url) {
                        try {
                            const loadingTask = pdfjsLib.getDocument(url);
                            const pdf = await loadingTask.promise;
                            const numPages = Math.min(pdf.numPages, ${maxPages});
                            const images = [];
                            
                            for (let pageNum = 1; pageNum <= numPages; pageNum++) {
                                const page = await pdf.getPage(pageNum);
                                let scale = 2.0; // Good balance for OCR
                                const viewport = page.getViewport({ scale: scale });
                                
                                const canvas = document.createElement('canvas');
                                const context = canvas.getContext('2d');
                                canvas.height = viewport.height;
                                canvas.width = viewport.width;
                                
                                // Reduce noise?
                                context.filter = 'grayscale(1) contrast(1.2)';
                                
                                await page.render({ canvasContext: context, viewport: viewport }).promise;
                                images.push(canvas.toDataURL('image/jpeg', 0.8));
                            }
                            return images;
                        } catch (e) {
                            return { error: e.message, stack: e.stack };
                        }
                    }
                 </script>
            </body>
            </html>
        `;

        await page.setContent(html, { waitUntil: 'domcontentloaded' });

        console.log(`[PdfProcessor-Images] Rendering PDF in Browser (Mode: ${injectionMode})...`);
        onProgress?.("[INFO] Browser Ready. Rendering Pages...");

        const result = await page.evaluate(async (url) => {
            // @ts-expect-error browser evaluation initializes renderPdf dynamically
            if (!window.renderPdf) return { error: "renderPdf function not initialized (Script Load Failed)" };
            // @ts-expect-error browser evaluation initializes renderPdf dynamically
            return await window.renderPdf(url);
        }, blobUrl);

        if (result && (result as any).error) {
            throw new Error(`Browser Render Error: ${(result as any).error}`);
        }

        const images = result as string[];
        console.log(`[PdfProcessor-Images] Successfully rendered ${images.length} images.`);
        await browser.close();
        return images;

    } catch (e: any) {
        if (browser) await browser.close();
        console.error("[PdfProcessor-Images] Puppeteer Crash:", e);
        throw e;
    }
}
