import { getPrismaAdmin } from "./src/lib/db";
import * as fs from "fs";

async function main() {
    const prisma = getPrismaAdmin();
    try {
        const tables: any[] = await prisma.$queryRawUnsafe(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      ORDER BY table_name;
    `);

        let output = "=== DATABASE INVENTORY ===\n\n";

        for (const t of tables) {
            const tableName = t.table_name;
            output += `TABLE: ${tableName}\n`;

            const columns: any[] = await prisma.$queryRawUnsafe(`
        SELECT column_name, data_type, is_nullable
        FROM information_schema.columns
        WHERE table_schema = 'public' AND table_name = '${tableName}'
        ORDER BY ordinal_position;
      `);

            for (const c of columns) {
                output += `  - ${c.column_name} (${c.data_type}) [${c.is_nullable === 'YES' ? 'NULL' : 'NOT NULL'}]\n`;
            }
            output += "\n";
        }

        fs.writeFileSync("schema_inventory.txt", output);
        console.log("Inventory saved to schema_inventory.txt");
    } catch (e) {
        console.error("Error generating schema:", e);
    } finally {
        await prisma.$disconnect();
    }
}

main();
