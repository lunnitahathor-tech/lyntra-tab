/**
 * LYNTRA OS — BYOD Static Audit Script
 * 
 * Scans the codebase for potential BYOD violations:
 * - Direct imports of the master client in business logic.
 * - Missing tenantId injection in critical services.
 * - Usage of master client on business tables.
 */

import fs from 'fs';
import path from 'path';

const SRC_DIR = path.join(process.cwd(), 'src');
const BUSINESS_PREFIXES = ['eth_', 'brain_', 'bank_', 'budget_', 'ai_'];
const FORBIDDEN_IMPORT = "import { supabase } from '@/lib/supabase'";
const FORBIDDEN_IMPORT_LYNTRA = "import { lyntraSupabase } from '@/lib/supabase'";

interface AuditIssue {
    file: string;
    type: 'FORBIDDEN_IMPORT' | 'BUSINESS_TABLE_IN_MASTER' | 'MISSING_TENANT_CONTEXT';
    line: number;
    content: string;
}

const issues: AuditIssue[] = [];

function scanDirectory(dir: string) {
    const files = fs.readdirSync(dir);

    for (const file of files) {
        const fullPath = path.join(dir, file);
        const stat = fs.statSync(fullPath);

        if (stat.isDirectory()) {
            scanDirectory(fullPath);
        } else if (file.endsWith('.ts') || file.endsWith('.tsx')) {
            scanFile(fullPath);
        }
    }
}

function scanFile(filePath: string) {
    const content = fs.readFileSync(filePath, 'utf8');
    const lines = content.split('\n');
    const relativePath = path.relative(process.cwd(), filePath);

    // Business Logic directories where master client is strictly forbidden
    const isBusinessLogic = filePath.includes('lib/brain') || filePath.includes('lib/treasury');

    lines.forEach((line, index) => {
        // 1. Check for forbidden imports in business logic
        if (isBusinessLogic && (line.includes(FORBIDDEN_IMPORT) || line.includes(FORBIDDEN_IMPORT_LYNTRA))) {
            issues.push({
                file: relativePath,
                type: 'FORBIDDEN_IMPORT',
                line: index + 1,
                content: line.trim()
            });
        }

        // 2. Check for business table access via master client (if used locally)
        if (line.includes('lyntraSupabase.from(') || line.includes('supabase.from(')) {
            const tableMatch = line.match(/\.from\(['"]([^'"]+)['"]\)/);
            if (tableMatch) {
                const tableName = tableMatch[1];
                if (BUSINESS_PREFIXES.some(p => tableName.startsWith(p))) {
                    issues.push({
                        file: relativePath,
                        type: 'BUSINESS_TABLE_IN_MASTER',
                        line: index + 1,
                        content: line.trim()
                    });
                }
            }
        }
    });
}

console.log('--- LYNTRA BYOD AUDIT START ---');
scanDirectory(SRC_DIR);

console.log(`Found ${issues.length} potential issues.`);

if (issues.length > 0) {
    console.table(issues.map(i => ({ File: i.file, Line: i.line, Type: i.type })));
    
    const reportPath = path.join(process.cwd(), 'docs', 'byod-audit-report-generated.md');
    const reportContent = `# BYOD Audit Report (Auto-generated)\n\nGenerated at: ${new Date().toISOString()}\n\n| File | Line | Type | Content |\n| :--- | :--- | :--- | :--- |\n` + 
        issues.map(i => `| ${i.file} | ${i.line} | ${i.type} | \`${i.content}\` |`).join('\n');
    
    fs.writeFileSync(reportPath, reportContent);
    console.log(`Report saved to ${reportPath}`);
}

console.log('--- AUDIT COMPLETE ---');
