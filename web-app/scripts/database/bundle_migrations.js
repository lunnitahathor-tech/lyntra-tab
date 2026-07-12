const fs = require('fs');
const path = require('path');

const migrationsDir = path.join(__dirname, 'supabase', 'migrations');
const modularDir = path.join(migrationsDir, 'brain_ia');

// Define the old schema file to remove
const oldSchemaFile = path.join(migrationsDir, '20260310_brain_ia_schema.sql');
if (fs.existsSync(oldSchemaFile)) {
    fs.unlinkSync(oldSchemaFile);
    console.log(`Deleted old monolithic schema: ${oldSchemaFile}`);
}

// Get all .sql files in modular folder
const files = fs.readdirSync(modularDir).filter(f => f.endsWith('.sql')).sort();

let combinedSql = '-- ==========================================\n';
combinedSql += '-- BRAIN IA ENTERPRISE SCHEMA (BUNDLED)\n';
combinedSql += '-- ==========================================\n\n';

for (const file of files) {
    const filePath = path.join(modularDir, file);
    const content = fs.readFileSync(filePath, 'utf8');
    combinedSql += `\n-- === FILE: ${file} ===\n\n`;
    combinedSql += content;
    combinedSql += '\n\n';
}

// Generate timestamp like 20260310191500
const now = new Date();
const timestamp = now.toISOString().replace(/[-:T]/g, '').slice(0, 14);
const newFileName = `${timestamp}_brain_ia_enterprise_schema.sql`;
const newFilePath = path.join(migrationsDir, newFileName);

fs.writeFileSync(newFilePath, combinedSql, 'utf8');
console.log(`Successfully bundled ${files.length} scripts into ${newFileName}`);
