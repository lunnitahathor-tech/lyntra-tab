
export async function convertPdfToImages(pdfUrl: string): Promise<string[]> {
    console.log("[PDF Conversion] Starting PDF to Image conversion...");
    let browser;
    try {
        const puppeteer = (await import('puppeteer')).default;
        browser = await puppeteer.launch({
            headless: 'new' as any,
            args: ['--no-sandbox', '--disable-setuid-sandbox'] // Required for some environments
        });
        const page = await browser.newPage();

        // Use a simple HTML wrapper that loads PDF.js from CDN and renders the PDF
        // This avoids local canvas dependencies on the server
        const pdfJsUrl = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
        const pdfWorkerUrl = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

        const html = `
        <!DOCTYPE html>
        <html>
        <head>
            <script src="${pdfJsUrl}"></script>
        </head>
        <body>
            <div id="logs"></div>
            <script>
                pdfjsLib.GlobalWorkerOptions.workerSrc = '${pdfWorkerUrl}';

                async function renderPdf(url) {
                    try {
                        const loadingTask = pdfjsLib.getDocument(url);
                        const pdf = await loadingTask.promise;
                        const numPages = Math.min(pdf.numPages, 30); // Safety limit
                        const images = [];

                        for (let pageNum = 1; pageNum <= numPages; pageNum++) {
                            const page = await pdf.getPage(pageNum);
                            
                            // 1. Dynamic Scale for Size Control
                            // standard PDF point is 1/72 inch.
                            // We target ~220 DPI for OCR balance (speed vs accuracy).
                            // 220 / 72 ~= 3.0
                            let scale = 3.0;
                            const unscaledViewport = page.getViewport({ scale: 1.0 });
                            const maxDim = Math.max(unscaledViewport.width, unscaledViewport.height);
                            
                            // Cap at 3500px to prevent huge memory usage/timeouts
                            if (maxDim * scale > 3500) {
                                scale = 3500 / maxDim;
                                console.log(\`[PDF Optimizer] Page \${pageNum}: Downscaling to \${scale.toFixed(2)} (Max dim \${maxDim})\`);
                            }

                            const viewport = page.getViewport({ scale: scale });

                            const canvas = document.createElement('canvas');
                            const context = canvas.getContext('2d');
                            canvas.height = viewport.height;
                            canvas.width = viewport.width;

                            // 2. Grayscale (if supported by browser/environment)
                            context.filter = 'grayscale(1)';
                            
                            await page.render({
                                canvasContext: context,
                                viewport: viewport
                            }).promise;

                            // 3. Compress: 0.7 JPEG quality is sufficient for OCR text
                            images.push(canvas.toDataURL('image/jpeg', 0.7));
                        }
                        return images;
                    } catch (e) {
                        return { error: e.message };
                    }
                }
            </script>
        </body>
        </html>
        `;

        await page.setContent(html);

        // Expose function is not strict needed if we just evaluate, but let's pass data via evaluate
        const result = await page.evaluate(async (url) => {
            // @ts-expect-error page context injects renderPdf on window
            return await window.renderPdf(url);
        }, pdfUrl);

        if (result && (result as any).error) {
            throw new Error("PDF Render Error: " + (result as any).error);
        }

        console.log(`[PDF Conversion] Successfully converted to ${(result as any[]).length} images.`);
        return result as string[];

    } catch (e: any) {
        console.error("PDF Conversion Failed:", e);
        return [];
    } finally {
        if (browser) await browser.close();
    }
}


// Polyfill for Promise.withResolvers (required by pdfjs-dist v5.x in Node.js)
if (typeof Promise.withResolvers === 'undefined') {
    // @ts-expect-error Promise.withResolvers polyfill for runtimes that lack it
    Promise.withResolvers = function () {
        let resolve: any, reject: any;
        const promise = new Promise((res, rej) => {
            resolve = res;
            reject = rej;
        });
        return { promise, resolve, reject };
    };
}

// -- PDF Text Extraction (Node.js Native) --
// Using pdfjs-dist directly for Node.js-compatible PDF text extraction
export async function extractPdfTextWithPdfjs(buffer: Buffer): Promise<string> {
    try {
        console.log('[PDF Text Extraction] Starting PDF text layer extraction...');

        // Dynamic import of pdfjs-dist (ES module compatible)
        const pdfjsLib = await import('pdfjs-dist/legacy/build/pdf.mjs');

        console.log('[PDF Text Extraction] Loading PDF document...');

        // Load the PDF document
        const loadingTask = pdfjsLib.getDocument({
            data: new Uint8Array(buffer),
            useSystemFonts: true,
            standardFontDataUrl: 'https://cdn.jsdelivr.net/npm/pdfjs-dist@5.4.449/standard_fonts/',
        });

        const pdfDocument = await loadingTask.promise;
        const numPages = Math.min(pdfDocument.numPages, 50); // Limit to 50 pages for performance

        console.log(`[PDF Text Extraction] PDF loaded. Total pages: ${pdfDocument.numPages}, Processing: ${numPages}`);

        let fullText = '';

        // Extract text from each page
        for (let pageNum = 1; pageNum <= numPages; pageNum++) {
            const page = await pdfDocument.getPage(pageNum);
            const textContent = await page.getTextContent();

            // Concatenate all text items
            const pageText = textContent.items
                .map((item: any) => item.str)
                .join(' ');

            fullText += pageText + '\n';
        }

        fullText = fullText.trim();
        const limitChars = 200000;

        // Truncate if too long
        if (fullText.length > limitChars) {
            console.log(`[PDF Text Extraction] Truncating text from ${fullText.length} to ${limitChars} chars`);
            fullText = fullText.substring(0, limitChars) + '... [Truncated]';
        }

        console.log(`[PDF Text Extraction] Extraction complete. Pages: ${numPages}, Final length: ${fullText.length} chars`);
        return fullText;

    } catch (e: any) {
        console.error('[PDF Text Extraction] Extraction failed:', {
            message: e.message,
            name: e.name,
            stack: e.stack
        });
        // Return empty string to trigger OCR fallback
        return '';
    }
}
