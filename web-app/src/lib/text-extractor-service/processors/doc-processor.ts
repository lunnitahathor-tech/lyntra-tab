
import mammoth from 'mammoth';
import * as XLSX from 'xlsx';

export async function processDocx(buffer: Buffer): Promise<string> {
    console.log(`[DocProcessor] Processing DOCX (${buffer.length} bytes)`);
    try {
        const result = await mammoth.extractRawText({ buffer });
        if (result.messages && result.messages.length > 0) {
            console.log("[DocProcessor] Mammoth messages:", result.messages);
        }
        return result.value.trim();
    } catch (e: any) {
        console.error("[DocProcessor] DOCX extraction failed:", e);
        throw e;
    }
}

export async function processExcel(buffer: Buffer): Promise<string> {
    console.log(`[DocProcessor] Processing Excel (${buffer.length} bytes)`);
    try {
        const workbook = XLSX.read(buffer, { type: 'buffer' });
        let text = '';
        workbook.SheetNames.forEach(sheetName => {
            const sheet = workbook.Sheets[sheetName];
            text += `--- Sheet: ${sheetName} ---\n`;
            text += XLSX.utils.sheet_to_csv(sheet) + '\n';
        });
        return text.trim();
    } catch (e: any) {
        console.error("[DocProcessor] Excel extraction failed:", e);
        throw e;
    }
}

export async function processHtml(buffer: Buffer): Promise<string> {
    console.log(`[DocProcessor] Processing HTML (${buffer.length} bytes)`);
    try {
        const html = buffer.toString('utf-8');
        // Simple script/style removal and tag stripping
        const noScript = html.replace(/<script\b[^>]*>([\s\S]*?)<\/script>/gim, "");
        const noStyle = noScript.replace(/<style\b[^>]*>([\s\S]*?)<\/style>/gim, "");
        const text = noStyle.replace(/<[^>]+>/g, " ");
        // Decode common entities roughly if needed, or just return text
        return text.replace(/\s+/g, ' ').trim();
    } catch (e: any) {
        console.error("[DocProcessor] HTML extraction failed:", e);
        throw e;
    }
}

export async function processPlainText(buffer: Buffer): Promise<string> {
    return buffer.toString('utf-8').trim();
}
