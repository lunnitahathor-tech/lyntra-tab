/**
 * LYNTRA OS — CSV/XLSX Export Engine
 * Generates clean, professional export files from any dataset.
 * Respects company context and RBAC at the API layer.
 */

export type ExportColumn = {
    key: string;
    label: string;
    format?: 'currency' | 'date' | 'number' | 'text';
};

export type ExportOptions = {
    filename: string;
    sheetName?: string;
    columns: ExportColumn[];
    data: Record<string, any>[];
    title?: string;
    subtitle?: string;
};

/**
 * Generate a CSV string from structured data.
 * This is the core export function that works server-side without external dependencies.
 */
export function generateCSV(options: ExportOptions): string {
    const { columns, data, title, subtitle } = options;

    const lines: string[] = [];

    // Header rows (metadata)
    if (title) lines.push(escapeCSV(title));
    if (subtitle) lines.push(escapeCSV(subtitle));
    lines.push(`Generado: ${new Date().toLocaleString('es-ES')}`);
    lines.push(''); // blank line separator

    // Column headers
    lines.push(columns.map(c => escapeCSV(c.label)).join(','));

    // Data rows
    for (const row of data) {
        const cells = columns.map(col => {
            const val = row[col.key];
            if (val === null || val === undefined) return '';

            switch (col.format) {
                case 'currency':
                    return typeof val === 'number' ? val.toFixed(2) : String(val);
                case 'date':
                    try { return new Date(val).toLocaleDateString('es-ES'); } catch { return String(val); }
                case 'number':
                    return typeof val === 'number' ? val.toString() : String(val);
                default:
                    return escapeCSV(String(val));
            }
        });
        lines.push(cells.join(','));
    }

    return lines.join('\n');
}

function escapeCSV(val: string): string {
    if (val.includes(',') || val.includes('"') || val.includes('\n')) {
        return `"${val.replace(/"/g, '""')}"`;
    }
    return val;
}

/**
 * Client-side helper to trigger CSV download from the browser.
 */
export function downloadCSV(csvContent: string, filename: string): void {
    const BOM = '\uFEFF'; // UTF-8 BOM for Excel compatibility
    const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `${filename}.csv`);
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}
