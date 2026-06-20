import mammoth from 'mammoth';
import * as XLSX from 'xlsx';

export async function extractTextFromBuffer(buffer: Buffer, type: string, name: string): Promise<string> {
    const lowerName = name.toLowerCase();

    try {
        if (type === 'application/pdf' || lowerName.endsWith('.pdf')) {
            // PDFs are handled by the extraction-service pipeline which uses OCR
            return '[PDF - Use extraction-service for PDF processing]';
        }
        else if (type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' || lowerName.endsWith('.docx')) {
            const result = await mammoth.extractRawText({ buffer });
            return result.value;
        }
        else if (
            type === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' ||
            type === 'application/vnd.ms-excel' ||
            lowerName.endsWith('.xlsx') ||
            lowerName.endsWith('.xls')
        ) {
            const workbook = XLSX.read(buffer, { type: 'buffer' });
            let text = '';
            workbook.SheetNames.forEach(sheetName => {
                const sheet = workbook.Sheets[sheetName];
                text += `Sheet: ${sheetName}\n`;
                text += XLSX.utils.sheet_to_csv(sheet);
                text += '\n\n';
            });
            return text;
        }
        else if (type.startsWith('text/') || lowerName.endsWith('.txt') || lowerName.endsWith('.md') || lowerName.endsWith('.csv')) {
            return buffer.toString('utf-8');
        }
        else {
            return `[Unsupported file type: ${type}]`;
        }
    } catch (error) {
        console.error('Error parsing file:', error);
        return `[Error parsing file ${name}: ${(error as Error).message}]`;
    }
}

export async function extractTextFromFile(file: File): Promise<string> {
    const buffer = Buffer.from(await file.arrayBuffer());
    return extractTextFromBuffer(buffer, file.type, file.name);
}
